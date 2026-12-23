/* Connect the static app's account forms to the deployed TRADELINE API. */
(()=>{
  'use strict';
  const CFG=window.TL_CONFIG||{};
  const API=(CFG.apiUrl||CFG.chatApi||'').replace(/\/$/,'');
  if(!API)return;

  async function request(path,body,auth=false){
    const headers={'Content-Type':'application/json'};
    const token=sessionStorage.getItem('tl_server_token');
    if(auth&&token)headers.Authorization='Bearer '+token;
    const response=await fetch(API+path,{method:'POST',headers,body:JSON.stringify(body||{})});
    let payload={};
    try{payload=await response.json()}catch(_){ }
    if(!response.ok){const error=new Error(payload.error||'request_failed');error.code=payload.error;error.status=response.status;throw error}
    return payload;
  }

  function showError(message){const el=document.querySelector('#er');if(el)el.textContent=message;else if(typeof toast==='function')toast(message)}
  function syncAccount(account){
    if(!account)return;
    load();
    let user=S.users.find(item=>item.email===account.email);
    if(!user){user={id:'server-'+account.id,email:account.email,name:account.name||account.email,role:account.role||'client',pw:null,ok:true};S.users.push(user)}
    user.serverId=account.id;
    user.role=account.role||'client';
    user.name=account.name||user.name;
    user.username=account.username||user.username||account.name;
    user.company=account.company??'';
    user.website=account.website??'';
    user.context=account.context??'';
    user.aiUsed=Number(account.used||user.aiUsed||0);
    user.ok=true;
    save();
    signIn(user);
    const token=sessionStorage.getItem('tl_server_token');
    if(token)fetch(API+'/api/account',{headers:{Authorization:'Bearer '+token}}).then(r=>r.ok?r.json():null).then(data=>{
      if(!data)return;load();const current=S.users.find(item=>item.id===user.id);
      if(current){current.aiUsed=Number(data.used||0);current.company=data.company||current.company||'';current.website=data.website||current.website||'';current.context=data.context||current.context||'';save();if(me&&me.id===current.id)me=current}
    }).catch(()=>{});
  }

  window.auth=async function(){
    load();
    const email=V('em').toLowerCase();
    const username=V('nick').toLowerCase();
    const password=document.querySelector('#pw')?.value||'';
    if(mode==='up'&&!/^\S+@\S+\.\S+$/.test(email)){showError('Enter a valid email address.');return}
    if(mode==='up'&&!/^[a-z0-9._-]{3,30}$/.test(username)){showError('Choose a username with 3–30 letters, numbers, dots, underscores or hyphens.');return}
    if(mode!=='up'&&!/^\S+@\S+\.\S+$/.test(email)&&!/^[a-z0-9._-]{3,30}$/.test(email)){showError('Enter your email or username.');return}
    if(mode!=='up'&&password.length<8){showError('Enter your password (at least 8 characters).');return}
    try{
      let result;
      if(mode==='up'){
        result=await request('/api/auth/register',{email,username});
      }else{
        result=await request('/api/auth/login',{email,password});
      }
      if(result.token)sessionStorage.setItem('tl_server_token',result.token);
      sessionStorage.setItem('tl_server_email',email);
      syncAccount(result.account);
      if(mode==='up'&&result.username&&result.password){
        const safe=value=>String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
        const layer=document.createElement('div');layer.className='tl-credentials-overlay';
        layer.innerHTML=`<div class="tl-credentials-card"><div class="eb">Account created</div><h2>Your login details</h2><p class="mu sm">Save these details now. The generated password is shown only once.</p><div class="tl-credential"><span>Username</span><b>${safe(result.username)}</b><button type="button" class="g" data-copy-user>Copy</button></div><div class="tl-credential"><span>Password</span><b>${safe(result.password)}</b><button type="button" class="g" data-copy-pass>Copy</button></div><p class="sm mu">Keep the password in a password manager. You can use it to sign in next time.</p><button type="button" class="big" data-continue>Continue to company profile</button></div>`;
        document.body.appendChild(layer);
        layer.querySelector('[data-copy-user]').onclick=()=>navigator.clipboard?.writeText(result.username);
        layer.querySelector('[data-copy-pass]').onclick=()=>navigator.clipboard?.writeText(result.password);
        layer.querySelector('[data-continue]').onclick=()=>{layer.remove();go('account')};
      }
    }catch(error){
      if(error.code==='email_exists')showError('This email is already registered. Please sign in.');
      else if(error.code==='username_exists')showError('This username is already taken. Choose another one.');
      else if(error.code==='invalid_credentials')showError('The email/username or password is incorrect.');
      else if(error.code==='bad_request')showError(mode==='up'?'Check your email and username.':'Enter your email/username and password.');
      else if(error.status===503)showError('The account service is starting or temporarily unavailable. Please try again in a moment.');
      else showError('Could not create the account (HTTP '+(error.status||'network')+'). Please retry; your form has not been cleared.');
    }
  };

  window.saveProf=async function(){
    const username=V('ac_n'),company=V('ac_c'),website=V('ac_w'),context=V('ac_ctx');
    if(!/^[a-z0-9._-]{3,30}$/.test(username.toLowerCase())){toast('Username must contain 3–30 letters, numbers, dots, underscores or hyphens.');return}
    if(company.length>0&&website.length<3){toast('Add the company website or another public source, or leave the company name blank if you are an individual.');return}
    try{const result=await request('/api/account/profile',{username:username.toLowerCase(),company,website,context},true);syncAccount(result.account);toast('Profile saved');go('app')}
    catch(error){showError(error.code==='unauthorized'?'Please sign in again.':error.code==='username_exists'?'This username is already taken. Choose another one.':'Could not save your profile. Please try again.')}
  };
  window.out=async function(){
    try{await request('/api/auth/logout',{},true)}catch(_){ }
    sessionStorage.removeItem('tl_server_token');
    sessionStorage.removeItem('tl_server_email');
    document.querySelector('#mod').innerHTML='';
    me=null;
    ssDel('tlu');
    ceid=null;
    go('');
  };
  const existingToken=sessionStorage.getItem('tl_server_token');
  if(existingToken){
    fetch(API+'/api/account',{headers:{Authorization:'Bearer '+existingToken}})
      .then(response=>{if(!response.ok)throw new Error('session_expired');return response.json()})
      .then(account=>syncAccount(account))
      .catch(()=>{sessionStorage.removeItem('tl_server_token');sessionStorage.removeItem('tl_server_email');ssDel('tlu')});
  }
})();

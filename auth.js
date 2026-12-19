import {authConfig} from './auth-config.js?v=4';
const $=s=>document.querySelector(s),account=$('#account'),dialog=$('#login'),msg=$('#auth-message');
const t=(ar,en)=>document.documentElement.lang==='en'?en:ar;
let client=null,user=null,providers={},state='loading';
let initializing;
const enabled=provider=>state==='ready'&&!!client&&providers[provider]===true;
function setAccount(){
  account.dataset.ar=user?'حسابي':'دخول / تسجيل';
  account.dataset.en=user?'My account':'Sign in';
  account.textContent=t(account.dataset.ar,account.dataset.en);
  for(const provider of ['google','facebook']){
    $('#'+provider).hidden=!!user;
    $('#'+provider).disabled=!enabled(provider);
  }
  $('#signout').hidden=!user;
  msg.textContent=user?t('متصل بحسابك','Signed in')+(user.email?' · '+user.email:''):state==='loading'?t('جارٍ فحص خدمة تسجيل الدخول…','Checking sign-in service…'):state==='error'?t('تعذّر الاتصال بخدمة المصادقة. حاول مرة أخرى.','Authentication service unavailable. Try again.'):!enabled('google')&&!enabled('facebook')?t('تم ربط خدمة المصادقة. بانتظار تفعيل Google وFacebook.','Authentication connected. Google and Facebook providers are pending.'):(!enabled('google')||!enabled('facebook'))?t('إحدى طرق الدخول بانتظار التفعيل.','One provider is pending.'):'';
}
const callback='https://technologyminute.github.io/index.html';
async function initialize(){
 if(initializing)return initializing;
 initializing=(async()=>{
  state='loading';setAccount();
  try{
   const r=await fetch(authConfig.url+'/auth/v1/settings',{headers:{apikey:authConfig.publishableKey},cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(!r.ok)throw Error('Auth settings unavailable');
   const settings=await r.json();
   providers=settings.external||{};
   if(!client){
    const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.3');
    client=createClient(authConfig.url,authConfig.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;setAccount()});
    const {data,error}=await client.auth.getUser();
    if(!error)user=data?.user||null;
   }
   state='ready';
  }catch{state='error';providers={}}
  finally{initializing=null;setAccount()}
 })();
 return initializing;
}
account.onclick=()=>{setAccount();dialog.showModal();if(!user)initialize()};
async function signIn(provider){
 if(!enabled(provider))return;
 msg.textContent=t('جارٍ الاتصال بالمزود…','Connecting…');
 try{
  const {error}=await client.auth.signInWithOAuth({provider,options:{redirectTo:callback}});
  if(error)throw error;
 }catch{msg.textContent=t('تعذّر الاتصال. حاول مرة أخرى.','Could not connect. Try again.')}
}
$('#google').onclick=()=>signIn('google');$('#facebook').onclick=()=>signIn('facebook');
$('#signout').onclick=async()=>{if(!client)return;try{const {error}=await client.auth.signOut();if(error)throw error;user=null;setAccount()}catch{msg.textContent=t('تعذّر تسجيل الخروج','Could not sign out')}};
setAccount();initialize();

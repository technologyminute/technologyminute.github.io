import {authConfig} from './auth-config.js';
const $=s=>document.querySelector(s),account=$('#account'),dialog=$('#login'),msg=$('#auth-message');
const en=()=>document.documentElement.lang==='en',t=(a,b)=>en()?b:a;
let client=null,user=null;
const enabled=provider=>Boolean(client&&authConfig[provider]);
function setAccount(){
  account.dataset.ar=user?'حسابي':'دخول / تسجيل';
  account.dataset.en=user?'My account':'Sign in';
  account.textContent=t(account.dataset.ar,account.dataset.en);
  $('#google').hidden=Boolean(user);$('#facebook').hidden=Boolean(user);$('#signout').hidden=!user;
  $('#google').disabled=!enabled('google');$('#facebook').disabled=!enabled('facebook');
  msg.textContent=user?t('متصل بحسابك','Signed in')+ (user.email?' · '+user.email:''):!client?t('تسجيل الدخول قيد الإعداد.','Sign-in is being configured.'):(!enabled('google')||!enabled('facebook'))?t('بعض طرق الدخول غير مفعّلة بعد.','Some providers are not enabled yet.'):'';
}
account.onclick=()=>{setAccount();dialog.showModal()};
const callback=new URL(location.pathname.endsWith('/index.html')?'./index.html':'./',location.href);
callback.search='';callback.hash='';
async function signIn(provider){
 if(!enabled(provider))return;
 msg.textContent=t('جارٍ الاتصال بالمزود…','Connecting…');
 try{
  const {error}=await client.auth.signInWithOAuth({provider,options:{redirectTo:callback.href}});
  if(error)throw error;
 }catch{msg.textContent=t('تعذّر الاتصال. حاول مرة أخرى.','Could not connect. Try again.')}
}
$('#google').onclick=()=>signIn('google');$('#facebook').onclick=()=>signIn('facebook');
$('#signout').onclick=async()=>{try{const {error}=await client.auth.signOut();if(error)throw error;user=null;setAccount()}catch{msg.textContent=t('تعذّر تسجيل الخروج','Could not sign out')}};
setAccount();
if(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(authConfig.url)&&authConfig.publishableKey){
 try{
  const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.3');
  client=createClient(authConfig.url,authConfig.publishableKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;setAccount()});
  const {data}=await client.auth.getUser();user=data?.user||null;setAccount();
 }catch{msg.textContent=t('خدمة المصادقة غير متاحة مؤقتًا.','Authentication is temporarily unavailable.')}
}

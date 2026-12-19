import {getClient} from './community.js?v=7';
import {authConfig} from './auth-config.js?v=4';
const $=s=>document.querySelector(s),account=$('#account'),dialog=$('#login'),msg=$('#auth-message');
const t=(ar,en)=>document.documentElement.lang==='en'?en:ar;
let client=null,user=null,providers={},state='loading';
let initializing;
const signInRequest=new URLSearchParams(location.search);
const requestedArticle=signInRequest.get('article');
const validArticle=id=>typeof id==='string'&&/^[a-f0-9]{20}$/.test(id);
const returnKey='minute-auth-return-article';
function rememberReturn(){try{if(validArticle(requestedArticle))sessionStorage.setItem(returnKey,requestedArticle);else sessionStorage.removeItem(returnKey)}catch{}}
function returnToArticle(){if(!user)return;try{let id=sessionStorage.getItem(returnKey);sessionStorage.removeItem(returnKey);if(validArticle(id))location.replace('article.html?id='+id)}catch{}}
const enabled=provider=>state==='ready'&&!!client&&providers[provider]===true;
function setAccount(){
  account.removeAttribute('data-en');account.removeAttribute('data-ar');
  if(window.iconText)iconText(account,'user',user?t('حسابي','My account'):t('دخول','Sign in'));else account.textContent=t('دخول','Sign in');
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
    client=await getClient();
    client.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;setAccount();if(user)setTimeout(returnToArticle,0)});
    const {data,error}=await client.auth.getUser();
    if(!error)user=data?.user||null;
   }
   state='ready';returnToArticle();
  }catch{state='error';providers={}}
  finally{initializing=null;setAccount()}
 })();
 return initializing;
}
account.onclick=()=>{setAccount();dialog.showModal();if(!user)initialize()};
async function signIn(provider){
 if(!enabled(provider))return;
 rememberReturn();msg.textContent=t('جارٍ الاتصال بالمزود…','Connecting…');
 try{
  const {error}=await client.auth.signInWithOAuth({provider,options:{redirectTo:callback}});
  if(error)throw error;
 }catch{msg.textContent=t('تعذّر الاتصال. حاول مرة أخرى.','Could not connect. Try again.')}
}
$('#google').onclick=()=>signIn('google');$('#facebook').onclick=()=>signIn('facebook');
$('#signout').onclick=async()=>{if(!client)return;try{const {error}=await client.auth.signOut();if(error)throw error;user=null;setAccount()}catch{msg.textContent=t('تعذّر تسجيل الخروج','Could not sign out')}};
window.minuteAccount={refreshLabel:setAccount};setAccount();initialize();if(signInRequest.get('signin')==='1')dialog.showModal();


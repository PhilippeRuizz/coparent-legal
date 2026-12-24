'use strict';
(() => {
 const element=id=>document.getElementById(id);
 const url=new URL(location.href);
 const english=url.pathname.endsWith('/invite-en.html');
 const language=element('language');
 if(language){
  const translated=new URL(english?'invite.html':'invite-en.html',url);
  translated.search=url.search;
  translated.searchParams.set('lang',english?'fr':'en-US');
  language.href=translated.href;
  if(!english&&!url.searchParams.has('lang')&&navigator.languages?.[0]?.toLowerCase().startsWith('en')){
   location.replace(translated.href);return;
  }
 }
 const params=url.searchParams,values=[...params.getAll('token'),...params.getAll('code')];
 const token=values.length===1&&/^[0-9a-f]{32}$/i.test(values[0])?values[0].toLowerCase():null;
 if(!token){element('invalid').hidden=false;return;}
 element('invitation').hidden=false;
 element('code').textContent=token;
 element('open').href='coparent://invite?token='+encodeURIComponent(token);
 element('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(token);element('copy-status').textContent=english?'Code copied. Keep it handy to join after installing the app.':'Code copié. Conservez-le pour rejoindre le foyer après installation.';}
  catch{element('copy-status').textContent=english?'Copying is unavailable. Select and copy the code above.':'La copie automatique est indisponible. Sélectionnez le code ci-dessus puis copiez-le.';}
 });
 // Public configuration only. Never accept a store redirect from the invitation URL.
 function storeUrl(value,validate){
  if(typeof value!=='string'||!value)return null;
  try{const url=new URL(value);return validate(url,value)?url.href:null;}catch{return null;}
 }
 fetch('invite-config.json',{credentials:'omit',referrerPolicy:'no-referrer'})
  .then(response=>response.ok?response.json():null).then(config=>{
   if(!config)return;
   const apple=storeUrl((english&&config.appStoreUrlUs)||config.appStoreUrl,url=>url.protocol==='https:'&&url.hostname==='apps.apple.com'&&!url.port&&!url.username&&!url.password&&/\/id\d+(?:\/|$)/.test(url.pathname));
   if(apple){element('store').href=apple;element('store').hidden=false;element('store-pending').hidden=true;}
   const play=storeUrl(config.playStoreUrl,(url,value)=>/^https:\/\/play\.google\.com\//i.test(value)&&url.protocol==='https:'&&url.hostname==='play.google.com'&&!url.port&&!url.username&&!url.password&&!url.hash
    &&url.pathname==='/store/apps/details'&&[...url.searchParams.keys()].length===1&&url.searchParams.get('id')==='com.philipperuiz.coparent');
   if(play){element('play-store').href=play;element('play-store').hidden=false;element('play-store-pending').hidden=true;}
  }).catch(()=>{/* Code and app opening remain usable without the optional store link. */});
})();

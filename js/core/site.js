(()=>{'use strict';
const header=document.querySelector('.site-header');
const navigation=[
 ['Home','./','home'],
 ['Novels','./novels.html','novels'],
 ['Reader','./reader.html','reader'],
 ['Characters','./characters.html','characters'],
 ['Worlds','./worlds.html','worlds'],
 ['My Library','./my-library.html','my-library'],
 ['Release calendar','./calendar.html','calendar'],
 ['Publishing Studio','./publish.html','publish'],
 ['About','./about.html','about']
];
if(header){
 let nav=header.querySelector('.primary-nav');
 if(!nav){nav=document.createElement('nav');header.append(nav);}
 nav.id='primary-nav';
 nav.className='primary-nav';
 nav.removeAttribute('data-page-nav');
 nav.setAttribute('aria-label','Main navigation');
 const file=(location.pathname.split('/').pop()||'index.html').toLowerCase();
 const activeKey=file==='index.html'?'home':
  file==='series.html'?'novels':
  file==='character.html'?'characters':
  file==='world.html'?'worlds':
  file.replace('.html','');
 nav.replaceChildren(...navigation.map(([label,href,key])=>{
  const link=document.createElement('a');
  link.href=href;
  link.textContent=label;
  if(key===activeKey){link.classList.add('active');link.setAttribute('aria-current','page');}
  return link;
 }));
 // Keep the shared navigation easy to operate like the original selectable navigation:
 // Left/Right moves between site sections; Home/End moves to the first/last section.
 nav.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const links=[...nav.querySelectorAll('a')];
  const current=links.indexOf(document.activeElement);
  if(current<0)return;
  event.preventDefault();
  let next=current;
  if(event.key==='ArrowLeft')next=(current-1+links.length)%links.length;
  if(event.key==='ArrowRight')next=(current+1)%links.length;
  if(event.key==='Home')next=0;
  if(event.key==='End')next=links.length-1;
  links[next]?.focus();
 });
 let toggle=header.querySelector('.menu-toggle');
 if(!toggle){toggle=document.createElement('button');toggle.className='menu-toggle';toggle.type='button';toggle.textContent='☰  Menu';header.insertBefore(toggle,nav);}
 toggle.setAttribute('aria-expanded','false');
 toggle.setAttribute('aria-controls',nav.id);
 toggle.setAttribute('aria-label','Open navigation menu');
 toggle.textContent='☰  Menu';
 const closeMenu=()=>{
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Open navigation menu');
  toggle.textContent='Menu';
 };
 toggle.addEventListener('click',()=>{
  const open=nav.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');
  toggle.textContent=open?'✕  Close':'☰  Menu';
 });
 nav.addEventListener('click',event=>{
  if(event.target.closest('a'))closeMenu();
 });
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('is-open')){
   closeMenu();
   toggle.focus();
  }
 });
 document.addEventListener('click',event=>{
  if(nav.classList.contains('is-open')&&!header.contains(event.target))closeMenu();
 });
 window.addEventListener('resize',()=>{
  if(window.matchMedia('(min-width: 1281px)').matches)closeMenu();
 });
 let cta=header.querySelector('.header-cta');
 if(!cta){cta=document.createElement('a');cta.className='header-cta';header.append(cta);}
 cta.href='./novels.html';
 cta.innerHTML='Start reading <span aria-hidden="true">↗</span>';
 if(!header.querySelector('.install-button')){
  const install=document.createElement('button');install.className='install-button';install.type='button';install.textContent='Install app';install.setAttribute('aria-label','Install NovelVerse app');header.append(install);
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  install.hidden=standalone();
  window.addEventListener('appinstalled',()=>{install.hidden=true;});
  // Do not cancel beforeinstallprompt: let the browser show its native install UI.
  // The in-page button provides platform-specific instructions without creating a stale prompt event.
  install.addEventListener('click',()=>{
   if(standalone()){install.hidden=true;return;}
   const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
   let help=header.querySelector('.install-help');
   if(!help){help=document.createElement('p');help.className='install-help';help.setAttribute('role','status');header.append(help);}
   help.textContent=ios?'To install on iPhone or iPad: tap Share, then choose “Add to Home Screen”.':'To install NovelVerse, open your browser menu and choose “Install app” or “Add to Home screen”.';
  });
 }
 if(!header.querySelector('.offline-download-button')){
  const offline=document.createElement('button');
  offline.className='install-button offline-download-button';
  offline.type='button';
  offline.textContent='Save novels offline';
  offline.setAttribute('aria-label','Download all published novels for offline reading');
  offline.title='Download all published chapters to this device for offline reading';
  header.append(offline);
  if(!('serviceWorker' in navigator)){
   offline.hidden=true;
  }else{
   navigator.serviceWorker.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type==='OFFLINE_CACHE_PROGRESS'){
     offline.textContent='Saving offline '+data.processed+'/'+data.total;
     offline.title=data.saved+' chapters saved; '+data.failed+' unavailable so far.';
    }
    if(data.type==='OFFLINE_CACHE_COMPLETE'){
     offline.disabled=false;
     offline.textContent=data.failed?'Retry missing ('+data.failed+')':'Offline ready ✓';
     offline.title=data.saved+' of '+data.total+' chapters are saved on this device.'+(data.failed?' '+data.failed+' could not be downloaded; click to retry.':'');
    }
   });
   offline.addEventListener('click',async()=>{
    offline.disabled=true;
    offline.textContent='Preparing download…';
    try{
     const registration=await navigator.serviceWorker.ready;
     const worker=navigator.serviceWorker.controller||registration.active;
     if(!worker)throw new Error('Offline service is not ready yet. Refresh and try again.');
     worker.postMessage({type:'CACHE_ALL_CHAPTERS'});
    }catch(error){
     offline.disabled=false;
     offline.textContent='Try offline download again';
     offline.title=error.message||'Unable to start offline download.';
    }
   });
  }
 }

}

/* Safe same-origin page transitions without the experimental View Transitions API. */
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target||link.hasAttribute('download'))return;
  const destination=new URL(link.href,location.href);
  if(destination.origin!==location.origin||(destination.pathname===location.pathname&&destination.search===location.search))return;
  event.preventDefault();
  document.documentElement.classList.add('nv-leaving');
  window.setTimeout(()=>location.assign(destination.href),150);
 },true);
}
/* Register the shared service worker from every real site page. */
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(error=>console.warn('NovelVerse offline support unavailable:',error)));
}
/* Keep the committed landing-page video; fall back to CSS artwork if playback fails. */
const heroVideo=document.querySelector('.hero-book-video');
if(heroVideo){
 heroVideo.addEventListener('error',()=>{heroVideo.hidden=true;},{once:true});
 const play=heroVideo.play();
 if(play&&typeof play.catch==='function')play.catch(()=>{heroVideo.hidden=true;});
}

const y=document.getElementById('year');if(y)y.textContent=String(new Date().getFullYear());
})();
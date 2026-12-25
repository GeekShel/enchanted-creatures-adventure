// The installed game: keeps every file on the device for playing offline, installs from the menu, and takes new versions quietly.
export const VERSION='1.0.0';
// only on its own website: a test page inside another app can't be installed
const site=/\.github\.io$/.test(location.hostname)||location.search.includes('app=1');
const mode=m=>!!globalThis.matchMedia?.(`(display-mode: ${m})`).matches;
// opened from its icon: the phone already gives it the whole screen
export const installedFull=mode('fullscreen')&&!document.fullscreenElement,installed=installedFull||mode('standalone')||navigator.standalone===true,onSite=site;
let ask=null;
export function setup(button,idle){
  const show=()=>{button.hidden=installed||!ask};show();
  // Chrome's own install bar at the bottom of the screen stays away: the button in the menu does it
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;show()});addEventListener('appinstalled',()=>{ask=null;show()});
  button.onclick=async()=>{const a=ask;ask=null;show();try{await a?.prompt()}catch{}};
  if(!site||!navigator.serviceWorker)return;
  const sw=navigator.serviceWorker;let swap=false;sw.addEventListener('controllerchange',()=>{if(swap)location.reload()});
  // a new version that is ready goes in right away while the title screen is up, and never in the middle of a game
  const ready=r=>{if(r.waiting&&sw.controller&&idle()){swap=true;r.waiting.postMessage('go')}};
  // the first time, the game itself loads before the rest is fetched for offline
  setTimeout(()=>sw.register('sw.js',{updateViaCache:'none'}).then(r=>{ready(r);r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')ready(r)})});sw.ready.then(q=>q.active?.postMessage('mend'))}).catch(()=>{}),sw.controller?0:5000)}

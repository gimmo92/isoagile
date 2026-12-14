/* ---- PWA: service worker + installazione ---- */
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(e=>console.warn("SW non registrato:",e)));
}
let __installEvt=null;
window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault(); __installEvt=e;
  const b=document.getElementById("installBtn"); if(b) b.style.display="inline-block";
});
function installApp(){
  if(!__installEvt) return;
  __installEvt.prompt();
  __installEvt.userChoice.finally(()=>{__installEvt=null;document.getElementById("installBtn").style.display="none";});
}
window.addEventListener("appinstalled",()=>{const b=document.getElementById("installBtn"); if(b) b.style.display="none";});

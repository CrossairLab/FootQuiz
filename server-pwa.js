if("serviceWorker" in navigator && window.isSecureContext){
  navigator.serviceWorker.register("/server-sw.js").catch(()=>{});
}

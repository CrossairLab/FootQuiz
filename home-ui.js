const dailyDate=()=>new Date().toISOString().slice(0,10);
function updateHome(){
  const status=document.getElementById("dailyStatus");
  if(status)status.textContent=FootProfile.snapshot().awards.includes("daily-"+dailyDate())?"Premio di oggi già ottenuto":"Premio ottenibile una volta al giorno · UTC";
}
document.getElementById("dailyStart").addEventListener("click",()=>{mode="daily";startLocal()});
document.querySelectorAll(".site-nav a, .site-footer a").forEach(link=>link.addEventListener("click",event=>{
  const target=document.querySelector(link.getAttribute("href"));
  if(!target)return;
  event.preventDefault();
  if(document.getElementById("home").hidden)leave();
  target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});
  history.replaceState(null,"",link.getAttribute("href"));
}));
const infoDialog=document.getElementById("infoDialog");
document.getElementById("infoOpen").onclick=()=>infoDialog.showModal();
document.getElementById("infoClose").onclick=()=>infoDialog.close();
window.addEventListener("footquiz:profile",updateHome);
window.addEventListener("footquiz:account",updateHome);
updateHome();
const symbols={
 ai:'<path d="M12 2l2.4 6.7L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.3z"/>',
 ai3:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20v-2a6 6 0 0 1 12 0v2M15 15a5 5 0 0 1 7 5"/>',
 duel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
 trio:'<path d="M3 19h18M5 16v-5l4 2 3-7 3 7 4-2v5z"/><circle cx="12" cy="3" r="1"/>',
 teamAI:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/><path d="M8 12l3 3 5-6"/>',
 teamOnline:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/><circle cx="12" cy="10" r="3"/><path d="M8 17l4-3 4 3"/>'
};
document.querySelectorAll(".mode").forEach(card=>{
  const icon=card.querySelector(".mode-icon"),path=symbols[card.dataset.mode];
  if(path){icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>'}
});

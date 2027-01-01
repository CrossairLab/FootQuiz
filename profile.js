const FootProfile=(()=>{
  const storageKey="footquiz.profile.v1";
  const titles=[[0,"Esordiente"],[300,"Stella del Futuro"],[700,"Talento Emergente"],[1200,"Promessa del Calcio"],[2000,"Titolare"],[3000,"Fuoriclasse"],[4500,"Leggenda del Campo"],[6000,"Fuoriclasse Internazionale"],[8000,"Re del Calcio"],[10000,"Campione del Mondo"]];
  const items=[
    {id:"ball",type:"avatar",label:"Pallone",icon:"⚽",cost:0},
    {id:"boot",type:"avatar",label:"Scarpa d’oro",icon:"👟",cost:200},
    {id:"glove",type:"avatar",label:"Portiere",icon:"🧤",cost:300},
    {id:"fire",type:"avatar",label:"Fuoco",icon:"🔥",cost:500},
    {id:"trophy",type:"avatar",label:"Trofeo",icon:"🏆",cost:800},
    {id:"star",type:"avatar",label:"Stella",icon:"⭐",cost:1000},
    {id:"gold",type:"theme",label:"Oro arena",icon:"◈",cost:0},
    {id:"mint",type:"theme",label:"Verde campo",icon:"◈",cost:300},
    {id:"violet",type:"theme",label:"Viola notte",icon:"◈",cost:500},
    {id:"red",type:"theme",label:"Rosso derby",icon:"◈",cost:800}
  ];
  const initial=()=>({name:"Giocatore",bio:"",team:"",favorite:"",photo:"",balance:0,earned:0,wins:0,owned:["ball","gold"],avatar:"ball",theme:"gold",title:null,awards:[]});
  let p=initial();
  try{const saved=JSON.parse(localStorage.getItem(storageKey)||"null");if(saved&&typeof saved==="object")p={...p,...saved}}catch{}
  const el=id=>document.getElementById(id);
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(p))}catch{}if(typeof window!=="undefined")window.dispatchEvent(new Event("footquiz:profile"))}
  function best(){return titles.filter(t=>p.earned>=t[0]).at(-1)}
  function title(){return titles.find(t=>t[1]===p.title&&p.earned>=t[0])?.[1]||best()[1]}
  function item(id){return items.find(x=>x.id===id)||items[0]}
  function update(){
    paintAvatar(el("headerAvatar"),p.photo,item(p.avatar).icon);el("headerName").textContent=p.name;
    el("headerTitle").textContent=title();el("headerCoins").textContent=p.balance;
    document.body.dataset.theme=p.theme;
  }
  function paintAvatar(target,photo,icon){
    target.replaceChildren();
    if(photo){let img=document.createElement("img");img.src=photo;img.alt="Foto profilo";target.append(img)}
    else target.textContent=icon;
  }
  function resizePhoto(file){
    return new Promise((resolve,reject)=>{
      if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)||file.size>8*1024*1024){reject(Error("Scegli una foto JPG, PNG, WebP o GIF fino a 8 MB."));return}
      let url=URL.createObjectURL(file),img=new Image();
      img.onload=()=>{try{let canvas=document.createElement("canvas");canvas.width=192;canvas.height=192;
        let side=Math.min(img.naturalWidth,img.naturalHeight);
        if(!side)throw Error("Immagine non valida.");
        canvas.getContext("2d").drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,192,192);
        resolve(canvas.toDataURL("image/jpeg",.78));
      }catch(e){reject(e)}finally{URL.revokeObjectURL(url)}};
      img.onerror=()=>{URL.revokeObjectURL(url);reject(Error("Impossibile leggere la foto."))};img.src=url;
    });
  }  function node(tag,text,cls){let n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
  function button(text,action,cls="secondary"){let b=node("button",text,cls);b.type="button";b.onclick=action;return b}
  let tab="profile";
  function notice(text){el("profileNotice").textContent=text}
  function open(which){tab=which;notice("");render();if(!el("profileDialog").open)el("profileDialog").showModal()}
  function render(){
    el("dialogTitle").textContent=tab==="profile"?"Il tuo profilo":"Shop dei gettoni";
    el("profileTab").classList.toggle("chosen",tab==="profile");el("shopTab").classList.toggle("chosen",tab==="shop");
    let box=el("profileContent");box.replaceChildren();
    if(tab==="profile"){
      let card=node("div",undefined,"profile-summary");let portrait=node("span",undefined,"large-avatar");paintAvatar(portrait,p.photo,item(p.avatar).icon);card.append(portrait);
      let info=node("div");info.append(node("strong",p.name),node("small",title()),node("small",p.balance+" gettoni disponibili · "+p.wins+" vittorie"));card.append(info);box.append(card);if(p.bio||p.team||p.favorite){let about=node("div",undefined,"profile-about");if(p.bio)about.append(node("p",p.bio));if(p.team)about.append(node("small","Squadra del cuore · "+p.team));if(p.favorite)about.append(node("small","Giocatore preferito · "+p.favorite));box.append(about)}
      let pendingPhoto=p.photo||"",photoVersion=0,loading=false;
      let photoLabel=node("label","Foto profilo");photoLabel.htmlFor="photoFile";
      let file=node("input");file.type="file";file.id="photoFile";file.accept="image/jpeg,image/png,image/webp,image/gif";
      let preview=node("span",undefined,"large-avatar");paintAvatar(preview,pendingPhoto,item(p.avatar).icon);
      file.onchange=async()=>{
        if(!file.files[0])return;let version=++photoVersion;loading=true;
        try{let photo=await resizePhoto(file.files[0]);if(version!==photoVersion)return;pendingPhoto=photo;paintAvatar(preview,photo,item(p.avatar).icon);notice("Foto pronta. Salva il profilo per applicarla.")}
        catch(e){notice(e.message)}finally{if(version===photoVersion)loading=false}
      };
      box.append(photoLabel,preview,file,button("Rimuovi foto",()=>{photoVersion++;loading=false;pendingPhoto="";file.value="";paintAvatar(preview,"",item(p.avatar).icon);notice("Foto rimossa dalla bozza.")}));
      box.append(node("small","La foto viene mostrata anche ai partecipanti delle stanze online.","muted-note"));
      function field(label,id,value,max,multi=false){
        let l=node("label",label);l.htmlFor=id;let input=node(multi?"textarea":"input");input.id=id;input.maxLength=max;input.value=value||"";box.append(l,input);return input;
      }
      let nameInput=field("Nome giocatore","editName",p.name,24);
      let teamInput=field("Squadra del cuore","editTeam",p.team,60);
      let favField=field("Giocatore preferito","editFavorite",p.favorite,60);
      let bioInput=field("Bio","editBio",p.bio,240,true);
      box.append(button("Salva profilo",()=>{
        if(loading){notice("Attendi il caricamento della foto.");return}
        let name=nameInput.value.trim();if(!name){notice("Inserisci un nome.");return}
        p.name=name;p.team=teamInput.value.trim();p.favorite=favField.value.trim();p.bio=bioInput.value.trim();p.photo=pendingPhoto;
        save();update();render();notice("Profilo aggiornato.");
      },"primary"));      box.append(node("h3","Titolo sotto il nome"));
      let progress=node("p",p.earned+" gettoni guadagnati in totale");box.append(progress);
      let select=node("select");select.setAttribute("aria-label","Titolo");let auto=node("option","Automatico · "+best()[1]);auto.value="";select.append(auto);
      titles.filter(t=>p.earned>=t[0]).forEach(t=>{let opt=node("option",t[1]);opt.value=t[1];select.append(opt)});select.value=p.title||"";
      select.onchange=()=>{p.title=select.value||null;save();update();notice("Titolo aggiornato.")};box.append(select);
      box.append(node("h3","Progressione"));let list=node("div",undefined,"title-list");
      titles.forEach(t=>list.append(node("div",(p.earned>=t[0]?"✓ ":"◌ ")+t[1]+" · "+t[0]+" ●",p.earned>=t[0]?"unlocked":"locked")));box.append(list);
    }else{
      box.append(node("p","Saldo disponibile · "+p.balance+" gettoni"));
      ["avatar","theme"].forEach(type=>{
        box.append(node("h3",type==="avatar"?"Avatar":"Temi arena"));let grid=node("div",undefined,"shop-grid");
        items.filter(x=>x.type===type).forEach(x=>{
          let card=node("div",undefined,"shop-item");let icon=node("span",x.icon,"shop-icon");if(type==="theme")icon.dataset.color=x.id;
          card.append(icon,node("strong",x.label));
          let owned=p.owned.includes(x.id),equipped=p[type]===x.id&&!(type==="avatar"&&p.photo);
          let b=button(equipped?"Equipaggiato":owned?"Equipaggia":x.cost+" ● · Compra",()=>{
            if(!owned){if(p.balance<x.cost){notice("Gettoni insufficienti.");return}p.balance-=x.cost;p.owned.push(x.id)}
            p[type]=x.id;if(type==="avatar")p.photo="";save();update();render();notice("Personalizzazione aggiornata.");
          },equipped?"secondary":"primary");b.disabled=equipped;card.append(b);grid.append(card);
        });box.append(grid);
      });
    }
  }
  el("profileOpen").onclick=()=>open("profile");el("shopOpen").onclick=()=>open("shop");
  el("profileTab").onclick=()=>{tab="profile";notice("");render()};el("shopTab").onclick=()=>{tab="shop";notice("");render()};
  el("closeProfile").onclick=()=>el("profileDialog").close();
  let toastTimer;
  function award(id){
    if(!id||p.awards.includes(id))return;
    p.awards.push(id);p.awards=p.awards.slice(-1000);p.balance+=100;p.earned+=100;p.wins++;
    save();update();let toast=el("rewardToast");toast.textContent="🏆 Vittoria! +100 gettoni · "+title();toast.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,4500);
  }
  function recordPlay(id,kind,score,won){
    if(!id)return;
    p.stats=p.stats||{played:0,badgeCorrect:0,perfectBadges:0,ids:[]};
    if(p.stats.ids.includes(id))return;
    p.stats.ids.push(id);p.stats.ids=p.stats.ids.slice(-1000);p.stats.played++;
    if(kind==="teamAI"||kind==="teamOnline"||kind==="daily"){
      p.stats.badgeCorrect+=score;if(score===(kind==="daily"?5:10)&&kind!=="daily")p.stats.perfectBadges++;
    }
    save();update();
  }
  function dailyReward(date){
    let key="daily-"+date;if(p.awards.includes(key))return false;
    p.awards.push(key);p.awards=p.awards.slice(-1000);p.balance+=50;p.earned+=50;save();update();return true;
  }
  function predictionReward(id){
    let key="prediction-"+id;if(p.awards.includes(key))return false;
    p.awards.push(key);p.awards=p.awards.slice(-1000);p.balance+=20;p.earned+=20;save();update();return true;
  }
  function spendCoins(amount){if(!Number.isSafeInteger(amount)||amount<1||p.balance<amount)return false;p.balance-=amount;save();update();return true}
  function wagerReward(id,amount){let key="wager-"+id;if(!id||p.awards.includes(key)||!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(p.balance+amount)||!Number.isSafeInteger(p.earned+amount))return false;p.awards.push(key);p.awards=p.awards.slice(-1000);p.balance+=amount;p.earned+=amount;save();update();return true}
  function snapshot(){return JSON.parse(JSON.stringify(p))}
  function restore(data){p={...initial(),...(data||{})};save();update()}  update();return {award,recordPlay,dailyReward,predictionReward,spendCoins,wagerReward,snapshot,restore,get name(){return p.name},get balance(){return p.balance},get title(){return title()},get icon(){return item(p.avatar).icon},get photo(){return p.photo||""}};
})();








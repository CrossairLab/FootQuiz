const FootCareerMystery=(()=>{
 const node=typeof module!=="undefined"&&module.exports;
 const archive=node?require("./player-archive.js"):FootPlayerArchive;
 const careers=node?require("./careers.js"):FootCareers;
 const portraits=node?require("./portraits-data.js"):FootPortraitData;
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const portraitMap=new Map(portraits.map(p=>[norm(p.name),p]));
 const imageMap=new Map(portraits.map(p=>[norm(p.name),p.image]));
 const familiar=new Set(["Lionel Messi","Cristiano Ronaldo","Kylian Mbappé","Erling Haaland","Jude Bellingham","Vinícius Júnior","Mohamed Salah","Harry Kane","Robert Lewandowski","Kevin De Bruyne","Neymar","Luka Modrić","Karim Benzema","Antoine Griezmann","Jamal Musiala","Phil Foden","Bukayo Saka","Achraf Hakimi","Andrea Pirlo","Andrés Iniesta","Ángel Di María","Eden Hazard","Edinson Cavani","Francesco Totti","Gareth Bale","Gerard Piqué","Gianluigi Buffon","Gonzalo Higuaín","Julián Álvarez","Lamine Yamal","Lautaro Martínez","Paul Pogba","Paulo Dybala","Raheem Sterling","Sergio Agüero","Sergio Ramos","Toni Kroos","Wayne Rooney","Xavi","Zlatan Ibrahimović","Ronaldo Nazário","Ronaldinho","Thierry Henry","Zinedine Zidane","David Beckham","Didier Drogba"].map(norm));
 let poolCache=null;const eligibleCache=new Map();
 const levelPool=level=>level==="easy"?poolCache.filter(p=>familiar.has(norm(p.name))&&imageMap.has(norm(p.name))):level==="normal"?poolCache.filter(p=>imageMap.has(norm(p.name))):poolCache;
 function pool(level="normal"){
  if(poolCache)return levelPool(level);
  const out=[],seen=new Set();
  for(const p of archive.players){
   const record=careers.findPlayer(p.name),clubs=[...new Set([...(p.playedClubs||[]),...(record?.clubs||[])])];
   const clues=[];
   if(p.nation)clues.push({kind:"nation",text:"La sua nazionale è "+p.nation+"."});
   if(p.birth)clues.push({kind:"birth",text:"È nato nel "+p.birth+"."});
   for(const c of clubs)clues.push({kind:"club",text:"Ha giocato per "+c+"."});
   for(const m of p.moves||[])if(m[0]&&m[1]&&m[2]&&norm(m[1])!==norm(m[2]))clues.push({kind:"move",text:"Nel "+m[0]+" è passato da "+m[1]+" a "+m[2]+"."});
   if(clubs.length>2)clues.push({kind:"career",text:"Nella sua carriera ha giocato in almeno "+clubs.length+" club diversi."});
   const key=norm(p.name);if(seen.has(key)||clues.length<3)continue;seen.add(key);
   const portrait=portraitMap.get(key),image=imageMap.get(key)||"player-silhouette.svg";
   out.push({name:p.name,nation:p.nation||"",birth:p.birth||"",clubs,moves:p.moves||[],image,imageArtist:portrait?.artist||"",imageLicense:portrait?.license||"",imageLicenseUrl:portrait?.licenseUrl||"",imageSource:portrait?.source||"",clues});
  }
  poolCache=out;return levelPool(level);
 }
 const rank={easy:{nation:0,club:1,birth:2,career:3,move:4},normal:{birth:0,move:1,club:2,nation:3,career:4},hard:{move:0,birth:1,career:2,club:3,nation:4}};
 const count={easy:3,normal:4,hard:5},base={easy:4,normal:6,hard:8};
 function roundFor(p,level="normal"){
  const order=rank[level]||rank.normal,clues=[...p.clues].sort((a,b)=>(order[a.kind]??9)-(order[b.kind]??9));
  const unique=[],seen=new Set();for(const clue of clues){const k=norm(clue.text);if(!seen.has(k)){unique.push(clue);seen.add(k)}}
  return {name:p.name,image:p.image,imageArtist:p.imageArtist,imageLicense:p.imageLicense,imageLicenseUrl:p.imageLicenseUrl,imageSource:p.imageSource,nation:p.nation,birth:p.birth,clubs:p.clubs,moves:p.moves,clues:unique.slice(0,count[level]||4),level,base:base[level]||6};
 }
 function generate(total=5,level="normal",random=Math.random){
  if(!eligibleCache.has(level))eligibleCache.set(level,pool(level).filter(p=>roundFor(p,level).clues.length===(count[level]||4)));
  const choices=[...eligibleCache.get(level)];
  for(let i=choices.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
  const selected=[],seen=new Set();for(const p of choices){const k=norm(p.name);if(seen.has(k))continue;selected.push(roundFor(p,level));seen.add(k);if(selected.length>=total)break}
  return selected;
 }
 function grade(round,answer,errors=0){const correct=norm(answer)===norm(round.name);return {correct,points:correct?Math.max(1,round.base-errors):0,answer:round.name,errors}}
 return {pool,generate,roundFor,grade,norm,counts:count,bases:base};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootCareerMystery;

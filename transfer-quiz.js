const FootTransferQuiz=(()=>{
 const data=typeof module!=="undefined"&&module.exports?require("./transfers-data.js"):FootTransferData;
 const buckets=new Map(),byName=new Map();
 let ready=false;
 function init(){
  if(ready)return;ready=true;
  const groups=new Map(),frequency=new Map();
  for(const [name,birth,edges] of data.players){
   byName.set(name,edges);
   for(const [year,from,to,sourceTheme,targetTheme] of edges){
    const key=year+"|"+data.clubs[from]+"|"+data.clubs[to];
    let group=groups.get(key);
    if(!group){group={year,from,to,names:[],themes:new Set()};groups.set(key,group)}
    group.names.push(name);
    if(sourceTheme)group.themes.add(sourceTheme);if(targetTheme)group.themes.add(targetTheme);
    frequency.set(from,(frequency.get(from)||0)+1);frequency.set(to,(frequency.get(to)||0)+1);
   }
  }
  const ranked=[...frequency].sort((a,b)=>b[1]-a[1]),rank=new Map(ranked.map(([id],i)=>[id,i]));
  for(const g of groups.values()){
   const n=Math.max(rank.get(g.from)??9999,rank.get(g.to)??9999);
   const level=n<100?"easy":n<500?"normal":"hard";
   for(const theme of ["all",...g.themes]){
    const key=theme+"|"+level;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(g);
   }
  }
 }
 function select(theme,level,count,random=Math.random){
  init();
  const levels=[level,...["easy","normal","hard"].filter(x=>x!==level)];
  const out=[],seen=new Set();
  for(const l of levels){
   const pool=buckets.get(theme+"|"+l)||[];
   let attempts=0;
   while(out.length<count&&pool.length&&attempts++<count*20){
    const g=pool[Math.floor(random()*pool.length)],from=data.clubs[g.from],to=data.clubs[g.to];
    let q,a,answerKind;
    if(random()<.5){
     q="Nomina un calciatore con un trasferimento registrato da "+from+" a "+to+" nel "+g.year+".";
     a=g.names.map((n,i)=>[n,Math.min(5,1+i)]);answerKind="player";
    }else{
     const name=g.names[Math.floor(random()*g.names.length)];
     const targets=[...new Set((byName.get(name)||[]).filter(([y,f])=>y===g.year&&data.clubs[f]===from).map(e=>data.clubs[e[2]]))];
     q="Qual è il club di destinazione del trasferimento di "+name+" da "+from+" nel "+g.year+"?";
     a=targets.map((n,i)=>[n,Math.min(5,1+i)]);answerKind="club";
    }
    if(!a.length||seen.has(q))continue;
    seen.add(q);out.push({q,a,level:l,type:"transfer",answerKind});
   }
   if(out.length>=count)break;
  }
  return out;
 }
 return {select,data};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootTransferQuiz;

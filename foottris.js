const FootTris=(()=>{
 const node=typeof module!=="undefined"&&module.exports,D=node?require("./foottris-data.js"):FootTrisData;
 const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const shuffle=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const cache=new Map();
 function intersection(a,b){const key=[a,b].sort().join("|");if(!cache.has(key)){const x=D.byCriterion.get(a),y=D.byCriterion.get(b);cache.set(key,!x||!y||a===b?[]:x.players.filter(id=>D.byName.get(id).tags.has(b)))}return cache.get(key)}
 function matches(rows,cols,min){
  const sets=rows.flatMap(r=>cols.map(c=>intersection(r,c)));
  if(sets.some(s=>s.length<min))return false;
  const assigned=new Map();
  function assign(i,seen){for(const id of sets[i]){if(seen.has(id))continue;seen.add(id);if(!assigned.has(id)||assign(assigned.get(id),seen)){assigned.set(id,i);return true}}return false}
  return sets.every((_,i)=>assign(i,new Set()));
 }
 function create(level="normal",random=Math.random){
  const min=level==="easy"?3:level==="hard"?1:2,target=level==="easy"?14:level==="hard"?3:7;
  const axes=["c","n"].map(t=>D.criteria.filter(c=>c.type===t&&c.players.length>=min*2+1));
  for(let tries=0;tries<2500;tries++){
   const axis=axes[Math.floor(random()*2)],rows=shuffle(axis,random).slice(0,3).map(c=>c.id);
   const options=D.criteria.filter(c=>!rows.includes(c.id)&&c.type!==(axis===axes[0]?"c":"n")&&rows.every(r=>intersection(r,c.id).length>=min));
   if(options.length<3)continue;
   const ranked=shuffle(options,random).map(c=>({id:c.id,weight:Math.abs(rows.reduce((n,r)=>n+intersection(r,c.id).length,0)/3-target)+random()*target})).sort((a,b)=>a.weight-b.weight);
   for(let j=0;j<Math.min(12,ranked.length);j++){
    const cols=shuffle(ranked.slice(0,Math.min(9,ranked.length)),random).slice(0,3).map(c=>c.id);
    if(matches(rows,cols,min))return {rows,cols,cells:Array(9).fill(null),turn:"X",winner:null,last:null};
   }
  }
  throw Error("Impossibile creare la griglia. Riprova.");
 }
 function available(s,i){if(i<0||i>8||s.cells[i])return [];const used=new Set(s.cells.filter(Boolean).map(c=>c.player).filter(Boolean));return intersection(s.rows[Math.floor(i/3)],s.cols[i%3]).filter(id=>!used.has(id))}
 function winner(cells){for(const l of lines){const a=cells[l[0]]?.mark;if(a&&a!=="#"&&l.every(i=>cells[i]?.mark===a))return a}return cells.every(Boolean)?"draw":null}
 function move(s,i,name){
  if(s.winner||!Number.isInteger(i)||i<0||i>8||s.cells[i])return {valid:false,changed:false};
  const p=D.find(name),ok=!!p&&available(s,i).includes(p.id),turn=s.turn;
  if(ok){s.cells[i]={mark:turn,player:p.id,name:p.name};for(let k=0;k<9;k++)if(!s.cells[k]&&!available(s,k).length)s.cells[k]={mark:"#"}}
  s.last={mark:turn,valid:ok,cell:i,name:ok?p.name:null};s.winner=winner(s.cells);
  if(!s.winner)s.turn=turn==="X"?"O":"X";
  return {valid:ok,changed:true};
 }
 function pass(s){if(s.winner)return;s.last={mark:s.turn,valid:false,cell:null,name:null};s.turn=s.turn==="X"?"O":"X"}
 function choices(s){return Array.from({length:9},(_,i)=>({i,ids:available(s,i)})).filter(x=>x.ids.length)}
 function bot(s,level="normal",random=Math.random){
  const opts=choices(s);if(!opts.length)return null;
  let best=opts;
  if(level==="normal"&&random()<.7){
   const win=opts.filter(o=>{let c=[...s.cells];c[o.i]={mark:s.turn};return winner(c)===s.turn});
   const other=s.turn==="X"?"O":"X",block=opts.filter(o=>{let c=[...s.cells];c[o.i]={mark:other};return winner(c)===other});
   if(win.length)best=win;else if(block.length)best=block;
  }
  if(level==="hard"){
   const me=s.turn,other=me==="X"?"O":"X";
   function minimax(c,turn,depth){const w=winner(c);if(w)return w===me?10-depth:w===other?depth-10:0;
    let vals=[];for(let i=0;i<9;i++)if(!c[i]){let n=[...c];n[i]={mark:turn};vals.push(minimax(n,turn===me?other:me,depth+1))}
    return vals.length?(turn===me?Math.max(...vals):Math.min(...vals)):0;
   }
   const scores=opts.map(o=>{let c=[...s.cells];c[o.i]={mark:me};return minimax(c,other,1)}),max=Math.max(...scores);best=opts.filter((_,i)=>scores[i]===max);
  }
  const pick=best[Math.floor(random()*best.length)],id=pick.ids[Math.floor(random()*pick.ids.length)];
  return {cell:pick.i,name:D.byName.get(id).name};
 }
 function label(id){const c=D.byCriterion.get(id);if(!c)return "";return (c.type==="c"?"Club · ":c.type==="n"?"Nazionale · ":"Trofeo · ")+c.label}
 function suggest(q,limit=8){
  const n=D.norm(q);if(!n)return [];
  const exact=[],prefix=[],near=[];
  const distance=(a,b,max)=>{if(Math.abs(a.length-b.length)>max)return max+1;let prev=Array.from({length:b.length+1},(_,i)=>i);
   for(let i=1;i<=a.length;i++){let row=[i],min=i;for(let j=1;j<=b.length;j++){let v=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));row.push(v);min=Math.min(min,v)}if(min>max)return max+1;prev=row}return prev[b.length]};
  for(const p of D.people){if(p.id===n){exact.push(p.name);continue}if(p.id.includes(n)||n.includes(p.id)){prefix.push(p.name);continue}
   if(n.length>=4&&distance(p.id,n,n.length<7?1:2)<= (n.length<7?1:2))near.push(p.name)}
  return [...exact,...prefix,...near].slice(0,limit)
 }
 return {create,move,pass,bot,available,label,suggest,lines};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootTris;

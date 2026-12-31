const fs=require("node:fs");
const input=process.argv[2]||".build/football_transfers_data.csv";
// CSV reader supporting quoted fields, embedded commas and escaped quotes.
function* csv(text){
 let row=[],field="",quoted=false;
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){field+='"';i++}else quoted=false}else field+=ch}
  else if(ch==='"')quoted=true;
  else if(ch===","){row.push(field);field=""}
  else if(ch==="\n"){row.push(field.replace(/\r$/,""));yield row;row=[];field=""}
  else field+=ch;
 }
 if(field||row.length){row.push(field);yield row}
}
const rows=csv(fs.readFileSync(input,"utf8").replace(/^\uFEFF/,"")),header=rows.next().value;
const col=Object.fromEntries(header.map((s,i)=>[s,i]));
const clubs=[],clubIds=new Map(),players=new Map();
const clean=s=>String(s||"").trim().replace(/\s+/g," ");
const themeIds={"IT1":"serieA","ES1":"liga","GB1":"premier","L1":"bundes","FR1":"ligue1","SC1":"scotland"};
function club(id,name){
 if(!id||!name)return -1;
 if(!clubIds.has(id)){clubIds.set(id,clubs.length);clubs.push(clean(name))}
 return clubIds.get(id);
}
for(const row of rows){
 const get=k=>clean(row[col[k]]);
 const id=get("player_id"),name=get("player_name"),year=Number(get("year"));
 const from=club(get("source_club_id"),get("source_club")),to=club(get("target_club_id"),get("target_club"));
 if(!id||!name||year<2005||year>2024||from<0||to<0||from===to)continue;
 if(!players.has(id))players.set(id,{name,birth:get("date_of_birth"),id,edges:new Map()});
 const edge=[year,from,to,themeIds[get("source_league_id")]||"",themeIds[get("target_league_id")]||""];
 players.get(id).edges.set(year+"_"+from+"_"+to,edge);
}
const counts=new Map();
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
for(const p of players.values())counts.set(norm(p.name),(counts.get(norm(p.name))||0)+1);
const labels=new Set();
function label(p){let n=counts.get(norm(p.name))>1?p.name+" ("+(p.birth||p.id)+")":p.name;if(labels.has(norm(n)))n=p.name+" ("+p.id+")";labels.add(norm(n));return n}
const result={source:"Tiago Cumetti, Football Transfers Dataset (2005–2024), Zenodo, CC BY 4.0, https://doi.org/10.5281/zenodo.17921143",clubs,
 players:[...players.values()].map(p=>[label(p),p.birth.slice(0,4),Array.from(p.edges.values())])};
fs.writeFileSync("transfers-data.js","// Derived from the CC BY 4.0 dataset credited in TRANSFERS-ATTRIBUTION.md.\nconst FootTransferData="+JSON.stringify(result)+";\nif(typeof module!==\"undefined\"&&module.exports)module.exports=FootTransferData;\n");
console.log(result.players.length+" giocatori, "+clubs.length+" club, "+result.players.reduce((n,p)=>n+p[2].length,0)+" trasferimenti");

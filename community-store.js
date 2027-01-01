const {DatabaseSync}=require("node:sqlite");
const path=require("node:path"),fs=require("node:fs");
const file=process.env.FOOTQUIZ_DB||path.join(__dirname,"data","footquiz.sqlite");
fs.mkdirSync(path.dirname(file),{recursive:true});
const db=new DatabaseSync(file);
db.exec(`
CREATE TABLE IF NOT EXISTS community_matches (
  match_id TEXT NOT NULL, account_id INTEGER NOT NULL, score INTEGER NOT NULL,
  won INTEGER NOT NULL, played_at INTEGER NOT NULL, PRIMARY KEY(match_id,account_id)
);
CREATE TABLE IF NOT EXISTS community_visibility (account_id INTEGER PRIMARY KEY, public INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS community_friends (
  account_id INTEGER NOT NULL, friend_id INTEGER NOT NULL, PRIMARY KEY(account_id,friend_id)
);
`);
function record(r){
  const ids=new Set(r.players.map(p=>p.accountId).filter(Boolean));
  if(ids.size!==r.players.length||ids.size<2)return;
  const max=Math.max(...r.players.map(p=>p.score)),leaders=r.players.filter(p=>p.score===max);
  const insert=db.prepare("INSERT OR IGNORE INTO community_matches VALUES(?,?,?,?,?)");
  for(const p of r.players)insert.run(r.matchId,p.accountId,p.score,Number(max>0&&leaders.length===1&&p.score===max),Date.now());
}
function weekStart(now=Date.now()){
  const d=new Date(now);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.getTime();
}
function rating(id){
  if(!id)return 0;
  return db.prepare("SELECT COALESCE(SUM(won),0)*100+COUNT(*)*10 AS rating FROM community_matches WHERE account_id=?").get(id).rating;
}
function leaderboard(id,scope){
  const since=scope==="week"?weekStart():0;
  const friendsOnly=scope==="friends";
  if(friendsOnly&&!id)throw Error("Accedi per vedere la classifica tra amici.");
  return db.prepare(`SELECT a.username,a.profile,COUNT(m.match_id) AS played,COALESCE(SUM(m.won),0) AS wins,
    COALESCE(SUM(m.score),0) AS points
    FROM accounts a JOIN community_matches m ON a.id=m.account_id
    JOIN community_visibility v ON v.account_id=a.id AND v.public=1
    WHERE m.played_at>=? ${friendsOnly?"AND (a.id=? OR a.id IN (SELECT friend_id FROM community_friends WHERE account_id=?))":""}
    GROUP BY a.id ORDER BY wins DESC,points DESC,played ASC,a.username COLLATE NOCASE LIMIT 100`)
    .all(...(friendsOnly?[since,id,id]:[since])).map((r,i)=>{let team="";try{team=JSON.parse(r.profile||"{}").team||""}catch{}return {username:r.username,team,played:r.played,wins:r.wins,points:r.points,position:i+1}});
}
function friends(id){return db.prepare("SELECT a.username FROM community_friends f JOIN accounts a ON a.id=f.friend_id WHERE f.account_id=? ORDER BY a.username").all(id).map(r=>r.username)}
function follow(id,name,remove=false){
  const a=db.prepare("SELECT id FROM accounts WHERE username=?").get(String(name||"").trim());
  if(!a||a.id===id)throw Error("Utente non trovato o nome uguale al tuo.");
  if(remove)db.prepare("DELETE FROM community_friends WHERE account_id=? AND friend_id=?").run(id,a.id);
  else db.prepare("INSERT OR IGNORE INTO community_friends VALUES(?,?)").run(id,a.id);
  return friends(id);
}
function visibility(id,value){
  if(!id)return false;
  if(typeof value==="boolean")db.prepare("INSERT INTO community_visibility VALUES(?,?) ON CONFLICT(account_id) DO UPDATE SET public=excluded.public").run(id,Number(value));
  return !!db.prepare("SELECT public FROM community_visibility WHERE account_id=?").get(id)?.public;
}
module.exports={record,leaderboard,rankingRating:rating,friends,follow,weekStart,visibility};

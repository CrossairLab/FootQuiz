const assert=require("node:assert/strict");
const C=require("./careers"),S=require("./quiz-settings"),Q=require("./questions"),catalog=require("./catalog");
assert(C.findPlayer("Ronaldo Nazário").clubs.includes("Barcellona"));
assert(C.findPlayer("Federico Chiesa").clubs.includes("Fiorentina"));
assert(C.findClub("Barcelona").players.includes("Ronaldo Nazário"));
assert(C.findClub("Fiorentina").players.includes("Federico Chiesa"));
for(const [club,player] of [["Barcellona","Ronaldo Nazário"],["Fiorentina","Federico Chiesa"]]){
 const q=S.bank().find(q=>q.q==="Nomina un calciatore che ha giocato nel club "+club+".");
 assert(q&&q.a.some(([n])=>n===player));
 assert(catalog.options(q).includes(player));
 const inverse=S.bank().find(q=>q.q==="Nomina un club in cui ha giocato "+player+".");
 assert(inverse&&inverse.a.some(([n])=>n===club));
}
for(const theme of Object.keys(S.themes))for(const q of S.bank(theme)){
 for(const [name] of q.a)assert(catalog.options(q).some(n=>catalog.same(n,name)),q.q+" "+name);
}
console.log("Carriere, risposte inverse e catalogo delle nuove domande verificati.");

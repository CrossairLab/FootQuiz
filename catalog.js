const FootCatalog=(()=>{
  const qs=typeof module!=="undefined"&&module.exports?require("./questions.js"):questions;
  function kind(q){return /^Nomina un calciatore/i.test(q.q)?"player":/^Nomina una nazionale/i.test(q.q)?"nation":"club"}
  const groups={player:new Set(),club:new Set(),nation:new Set()};
  qs.forEach(q=>q.a.forEach(a=>groups[kind(q)].add(a[0])));
  const extras={
    player:["Neymar","Erling Haaland","Robert Lewandowski","Harry Kane","Mohamed Salah","Vinícius Júnior","Jude Bellingham","Kevin De Bruyne","Zlatan Ibrahimović","Francesco Totti","Andrea Pirlo","Gianluigi Donnarumma","Alessandro Del Piero","Ronaldinho","Diego Maradona","Pelé","Lamine Yamal","N’Golo Kanté","Eden Hazard","Luis Suárez","Antoine Griezmann","Mohamed Salah","Paolo Maldini","Kaká","David Beckham","Wayne Rooney","Didier Drogba","Samuel Eto’o","Zlatan Ibrahimović","Federico Chiesa","Nicolò Barella","Achraf Hakimi","Virgil van Dijk","Son Heung-min","Javier Zanetti","Gabriel Batistuta","Pavel Nedvěd","Gianfranco Zola","Filippo Inzaghi"],
    club:["Arsenal","Tottenham","Newcastle United","Aston Villa","Everton","Bayer Leverkusen","Borussia Dortmund","Paris Saint-Germain","Monaco","Galatasaray","Fenerbahçe","Benfica","Sporting Lisbona","Porto","Ajax","PSV Eindhoven","Napoli","Roma","Atalanta","Leeds United","West Ham","Fiorentina","Parma","Lazio","Cagliari","Bologna","Hellas Verona","Sampdoria","Venezia","Palermo"],
    nation:["Italia","Brasile","Argentina","Francia","Germania","Spagna","Inghilterra","Portogallo","Paesi Bassi","Belgio","Croazia","Marocco","Giappone","Corea del Sud","Stati Uniti","Messico","Svizzera","Svezia","Norvegia","Danimarca","Uruguay","Colombia","Senegal","Nigeria","Grecia","Austria","Polonia","Turchia","Australia","Canada"]
  };
  extras.club.push("Como","Udinese","Genoa","Empoli","Sassuolo","Chievo Verona","Crotone","Carpi","Benevento","Frosinone","Parma","Livorno","Reggina","Lecce","Brescia","Atalanta","Villarreal","Eintracht Francoforte","Zenit San Pietroburgo","CSKA Mosca","Shakhtar Donetsk","Valencia","Nottingham Forest","Amburgo","Kaiserslautern","Stoccarda","Wolfsburg","Werder Brema","Dynamo Kyiv","Dinamo Tbilisi","Magdeburgo","Mechelen","Aberdeen","Real Zaragoza","Olympique Lione","Olympique Marsiglia","Lille","Roma","Bari","Salernitana","Pisa","Catanzaro","Avellino","Perugia","Pescara","Vicenza","Cremonese","Spezia");
  extras.player.push("Franz Beckenbauer","Gianni Rivera","Kevin Keegan","Bobby Charlton","Eusébio","Omar Sívori","Flórián Albert","Allan Simonsen","Franco Baresi","Mauro Tassotti","Daniele Massaro","Zvonimir Boban","Frank Rijkaard","Leonardo Bonucci","Federico Chiesa","Nicolò Barella","Marco Verratti","Antonio Di Natale","Alberto Gilardino","Vincenzo Iaquinta","Fabio Grosso","Gennaro Gattuso","Filippo Inzaghi","Alessandro Nesta","Christian Vieri","Francesco Totti","Gabriel Batistuta","Hernán Crespo","Sergio Agüero","Ángel Di María","Karim Benzema","Thierry Henry","Patrick Vieira","Zlatan Ibrahimović","Marco Reus","Miroslav Klose","Thomas Müller","Gerd Müller","Carlos Alberto","Jairzinho","Vavá","Helmut Rahn","Ferenc Puskás","Max Morlock","Juan Schiaffino","Alcides Ghiggia","Dino Zoff","Giuseppe Meazza","Gianni Riva","Gigi Riva","Sandro Mazzola","Roberto Boninsegna","Luigi Riva","Gianfranco Zola","Francesco Graziani","Giancarlo Antognoni","Salvatore Schillaci","Didier Deschamps","Lilian Thuram","Fabio Cannavaro","Neymar Jr","Lionel Messi");
  extras.nation.push("Costa Rica","Tunisia","Ghana","Serbia","Camerun","Ecuador","Messico","Arabia Saudita","Iran","Qatar","Sudafrica","Grecia","Islanda","Bosnia ed Erzegovina","Slovenia","Slovacchia","Repubblica Ceca","Romania","Ungheria","Ucraina","Galles","Scozia","Irlanda","Finlandia","Svezia","Norvegia","Nigeria","Costa d’Avorio","Algeria","Egitto","Perù","Cile","Paraguay","Australia","Nuova Zelanda","Panama","Giamaica","Honduras");  Object.keys(extras).forEach(k=>extras[k].forEach(n=>groups[k].add(n)));
  const settings=typeof module!=="undefined"&&module.exports?require("./quiz-settings.js"):typeof FootQuizSettings!=="undefined"?FootQuizSettings:null;
  const careers=typeof module!=="undefined"&&module.exports?require("./careers.js"):typeof FootCareers!=="undefined"?FootCareers:null;
  if(careers){for(const p of careers.players.values())groups.player.add(p.name);for(const c of careers.clubs.values())groups.club.add(c.name)}
  if(settings)settings.bank().forEach(q=>q.a.forEach(([n])=>groups[kind(q)].add(n)));
  ["Gonzalo Higuaín","Rangers","Celtic","Aberdeen","Hearts","Hibernian","Dundee","Dundee United","Kilmarnock","Motherwell","St Mirren","St Johnstone","Ross County","Partick Thistle","Falkirk"].forEach(n=>groups[n==="Gonzalo Higuaín"?"player":"club"].add(n));
  const normalize=name=>String(name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const same=(a,b)=>normalize(a)===normalize(b);
  const transfer=typeof module!=="undefined"&&module.exports?require("./transfers-data.js"):typeof FootTransferData!=="undefined"?FootTransferData:null;
  const transferNames=transfer?{player:transfer.players.map(p=>p[0]),club:transfer.clubs}:null;
  const normalized=new Map();
  function candidates(q,query){
    const names=options(q);
    if(q.type!=="transfer"||!transferNames)return names;
    const search=normalize(query);if(!search)return [];
    const key=q.answerKind;
    if(!normalized.has(key))normalized.set(key,names.map(n=>[n,normalize(n),n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").split(/[^a-z0-9]+/).filter(Boolean)]));
    const exact=[],prefix=[],near=[],grams=[];
    for(const [name,n,words] of normalized.get(key)){
      if(n===search){exact.push(name);continue}
      if(n.includes(search)||words.some(w=>w.startsWith(search))){prefix.push(name);continue}
      if(search.length>=3&&words.some(w=>w.includes(search.slice(0,3))||w.includes(search.slice(-3))))near.push(name);
      else if(search.length>=3&&words.some(w=>w[0]===search[0]&&Math.abs(w.length-search.length)<4))grams.push(name);
    }
    return [...exact,...prefix,...near,...grams].slice(0,120);
  }
  function options(q){if(q.type==="transfer"&&transferNames)return transferNames[q.answerKind]||[];let seen=new Set();return [...groups[kind(q)]].filter(n=>{let key=normalize(n);if(seen.has(key))return false;seen.add(key);return true})}
  const all=new Set(Object.values(groups).flatMap(s=>[...s]));
  return {options,candidates,same,has:name=>all.has(name)};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootCatalog;




const FootQuizSettings=(()=>{
 const themes={
  all:{label:"Tutti i campionati"},
  serieA:{label:"Serie A",country:"italy"},
  liga:{label:"La Liga",country:"spain"},
  premier:{label:"Premier League",country:"england"},
  bundes:{label:"Bundesliga",country:"germany"},
  ligue1:{label:"Ligue 1",country:"france"},
  scotland:{label:"Calcio scozzese",country:"scotland"}
 };
 // Historical club appearances. Names are ordered approximately from well-known to less familiar.
 const rosters={
 serieA:[
  ["Juventus","Cristiano Ronaldo","Gonzalo Higuaín","Paulo Dybala","Alessandro Del Piero","Pavel Nedvěd","David Trezeguet"],
  ["Inter","Ronaldo Nazário","Javier Zanetti","Samuel Eto’o","Diego Milito","Dejan Stanković","Iván Córdoba"],
  ["Milan","Paolo Maldini","Andriy Shevchenko","Kaká","Gonzalo Higuaín","Dejan Savićević","Massimo Ambrosini"],
  ["Napoli","Diego Maradona","Gonzalo Higuaín","Edinson Cavani","Dries Mertens","Ezequiel Lavezzi","Marek Hamšík"],
  ["Roma","Francesco Totti","Gabriel Batistuta","Daniele De Rossi","Edin Džeko","Miralem Pjanić","Vincent Candela"],
  ["Fiorentina","Gabriel Batistuta","Roberto Baggio","Luca Toni","Manuel Rui Costa","Stevan Jovetić","Adrian Mutu"]],
 liga:[
  ["Real Madrid","Cristiano Ronaldo","Zinedine Zidane","Ronaldo Nazário","Gonzalo Higuaín","Raúl","Fernando Hierro"],
  ["Barcellona","Lionel Messi","Ronaldinho","Xavi","Andrés Iniesta","Samuel Eto’o","Rivaldo"],
  ["Atlético Madrid","Fernando Torres","Antoine Griezmann","Sergio Agüero","Diego Forlán","Radamel Falcao","Diego Godín"],
  ["Siviglia","Sergio Ramos","Dani Alves","Ivan Rakitić","Frédéric Kanouté","Jesús Navas","Luis Fabiano"],
  ["Valencia","David Villa","David Silva","Pablo Aimar","Mario Kempes","Gaizka Mendieta","Juan Mata"],
  ["Villarreal","Juan Román Riquelme","Diego Forlán","Giuseppe Rossi","Santi Cazorla","Marcos Senna","Gerard Moreno"]],
 premier:[
  ["Arsenal","Thierry Henry","Patrick Vieira","Dennis Bergkamp","Cesc Fàbregas","Robert Pirès","Freddie Ljungberg"],
  ["Liverpool","Steven Gerrard","Mohamed Salah","Luis Suárez","Fernando Torres","Xabi Alonso","Jamie Carragher"],
  ["Chelsea","Didier Drogba","Frank Lampard","John Terry","Gonzalo Higuaín","Eden Hazard","Petr Čech"],
  ["Manchester United","Wayne Rooney","Cristiano Ronaldo","David Beckham","Paul Scholes","Eric Cantona","Ruud van Nistelrooy"],
  ["Manchester City","Sergio Agüero","Kevin De Bruyne","Erling Haaland","David Silva","Yaya Touré","Vincent Kompany"],
  ["Tottenham","Harry Kane","Son Heung-min","Gareth Bale","Luka Modrić","Christian Eriksen","Ledley King"]],
 bundes:[
  ["Bayern Monaco","Franz Beckenbauer","Gerd Müller","Robert Lewandowski","Thomas Müller","Arjen Robben","Franck Ribéry"],
  ["Borussia Dortmund","Marco Reus","Erling Haaland","Robert Lewandowski","Mats Hummels","Shinji Kagawa","Nuri Şahin"],
  ["Bayer Leverkusen","Michael Ballack","Javier Hernández","Kai Havertz","Lúcio","Dimitar Berbatov","Zé Roberto"],
  ["Schalke 04","Raúl","Manuel Neuer","Klaas-Jan Huntelaar","Julian Draxler","Jefferson Farfán","Benedikt Höwedes"],
  ["Amburgo","Kevin Keegan","Uwe Seeler","Rafael van der Vaart","Son Heung-min","Nigel de Jong","Horst Hrubesch"],
  ["Stoccarda","Mario Gómez","Jürgen Klinsmann","Sami Khedira","Guido Buchwald","Alexander Hleb","Serhou Guirassy"]],
 ligue1:[
  ["Paris Saint-Germain","Kylian Mbappé","Lionel Messi","Neymar","Zlatan Ibrahimović","Edinson Cavani","Marco Verratti"],
  ["Marsiglia","Didier Drogba","Franck Ribéry","Jean-Pierre Papin","Éric Cantona","Basile Boli","Fabien Barthez"],
  ["Lione","Karim Benzema","Juninho Pernambucano","Alexandre Lacazette","Hatem Ben Arfa","Michael Essien","Mahamadou Diarra"],
  ["Monaco","Thierry Henry","Kylian Mbappé","Radamel Falcao","David Trezeguet","Emmanuel Adebayor","Ludovic Giuly"],
  ["Lille","Eden Hazard","Gervinho","Divock Origi","Yohan Cabaye","Mike Maignan","Victor Osimhen"],
  ["Bordeaux","Zinedine Zidane","Bixente Lizarazu","Christophe Dugarry","Marouane Chamakh","Johan Micoud","Yoann Gourcuff"]],
 scotland:[
  ["Rangers","Ally McCoist","Brian Laudrup","Paul Gascoigne","Giovanni van Bronckhorst","Barry Ferguson","Allan McGregor"],
  ["Celtic","Henrik Larsson","Kenny Dalglish","Jimmy Johnstone","Scott Brown","Shunsuke Nakamura","Georgios Samaras"],
  ["Aberdeen","Jim Leighton","Alex McLeish","Willie Miller","Eoin Jess","Duncan Shearer","Lee Miller"],
  ["Hearts","John Robertson","Rudi Skácel","Craig Gordon","Steven Pressley","Paul Hartley","Andy Webster"],
  ["Hibernian","Pat Stanton","Pat McGinlay","John McGinn","Kris Commons","Leigh Griffiths","Derek Riordan"],
  ["Dundee United","Duncan Ferguson","Maurice Malpas","Paul Sturrock","David Narey","Hamish McAlpine","Billy McKinlay"]]
 };
 const levels=["easy","normal","hard"],rounds=[3,5,7,10];
 const shuffle=(a,random=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function normalize(s={}){return {level:levels.includes(s.level)?s.level:"normal",theme:Object.hasOwn(themes,s.theme)?s.theme:"all",rounds:rounds.includes(Number(s.rounds))?Number(s.rounds):5}}
 function bank(theme="all"){
  const keys=theme==="all"?Object.keys(rosters):[theme].filter(k=>rosters[k]);
  let out=[];
  for(const key of keys){
   const list=rosters[key],label=themes[key].label,players=new Map();
   list.forEach(([club,...names],i)=>{
    out.push({q:"Nomina un calciatore che ha giocato in questa squadra: "+club+".",level:levels[i%3],a:names.map((n,j)=>[n,Math.min(5,j+1)])});
    names.forEach((name,j)=>{
     if(!players.has(name))players.set(name,{level:levels[Math.floor(j/2)],clubs:[]});
     players.get(name).clubs.push(club);
    });
   });
   for(const [name,p] of players){
    out.push({q:"Nomina un club del tema "+label+" in cui ha giocato "+name+".",level:p.level,a:p.clubs.map((c,i)=>[c,Math.min(5,i+1)])});
   }
  }
  return out;
 }
 function selectQuestions(original,settings,random=Math.random){
  const s=normalize(settings);
  const related={serieA:/Serie A|campionato italiano|Juventus|Milan|Inter|Roma|Napoli/i,liga:/Real Madrid|Barcellona|Liga spagnola/i,premier:/Premier League|Chelsea|Liverpool|Arsenal/i,bundes:/Bundesliga|Bayern Monaco/i,ligue1:/Ligue 1|Paris Saint-Germain|Marsiglia/i,scotland:/Rangers|Celtic|scozzese/i};
  const source=s.theme==="all"?[...original,...bank()]:[...original.filter(q=>related[s.theme]?.test(q.q)),...bank(s.theme)];
  const unique=[...new Map(source.map(q=>[q.q,q])).values()];
  const preferred=shuffle(unique.filter(q=>q.level===s.level),random);
  return [...preferred,...shuffle(unique.filter(q=>q.level!==s.level),random)].slice(0,s.rounds);
 }
 return {themes,levels,rounds,normalize,bank,selectQuestions};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootQuizSettings;


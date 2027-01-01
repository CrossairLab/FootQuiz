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
 const extraThemeClubs={
  serieA:["Bologna","Brescia","Atalanta","Parma","Lazio","Genoa","Sampdoria","Palermo","Como","Fiorentina","Udinese","Cagliari","Bari","Hellas Verona","Empoli","Torino","Inter","Milan","Juventus","Roma","Napoli"],
  liga:["Maiorca","Real Zaragoza","Real Sociedad","Villarreal","Valencia","Siviglia","Real Madrid","Barcellona","Atlético Madrid","Espanyol","Celta Vigo","Las Palmas","Eibar"],
  premier:["Tottenham","Arsenal","Liverpool","Chelsea","Manchester United","Manchester City","Leicester City","Everton","West Ham","Newcastle United","Aston Villa","Southampton","Norwich City","West Bromwich Albion","Crystal Palace","Nottingham Forest"],
  bundes:["Bayern Monaco","Borussia Dortmund","Bayer Leverkusen","Schalke 04","Werder Brema","Amburgo","Stoccarda","Borussia Mönchengladbach","Wolfsburg","Colonia","Kaiserslautern"],
  ligue1:["Paris Saint-Germain","Marsiglia","Olympique Marsiglia","Lione","Monaco","Lille","Bordeaux","Nantes","Montpellier","Auxerre","Metz","Nice","Nizza"],
  scotland:["Rangers","Celtic","Aberdeen","Hearts","Hibernian","Dundee United","Dundee","Kilmarnock","Motherwell","St Mirren","St Johnstone","Ross County","Partick Thistle","Falkirk"]
 };
 const careerData=()=>typeof module!=="undefined"&&module.exports?require("./careers.js"):typeof FootCareers!=="undefined"?FootCareers:null;
 function themeClubs(key){
  const c=careerData(),names=[...(rosters[key]||[]).map(r=>r[0]),...(extraThemeClubs[key]||[])];
  return new Set(names.map(n=>c?.findClub(n)?.name||n).map(n=>c?.norm(n)||n));
 }
 function bank(theme="all"){
  const c=careerData();if(!c)return [];
  const allowed=theme==="all"?null:themeClubs(theme),inTheme=n=>!allowed||allowed.has(c.norm(n));
  const points=(n,i)=>Math.min(5,1+Math.floor(i/2));
  const beginnerClubs=new Set(["Juventus","Inter","Milan","Napoli","Roma","Lazio","Atalanta","Fiorentina","Bologna","Parma","Real Madrid","Barcellona","Atlético Madrid","Siviglia","Valencia","Villarreal","Arsenal","Liverpool","Chelsea","Manchester United","Manchester City","Tottenham","Bayern Monaco","Borussia Dortmund","Bayer Leverkusen","Paris Saint-Germain","Marsiglia","Lione","Monaco","Lille","Rangers","Celtic"].map(c.norm));
  let out=[];
  for(const club of c.clubs.values()){
   if(!inTheme(club.name))continue;
   const a=club.players.map((n,i)=>[n,points(n,i)]);
   if(a.length>=2)out.push({q:"Nomina un calciatore che ha giocato nel club "+club.name+".",level:beginnerClubs.has(c.norm(club.name))?"easy":"normal",a});
  }
  // Use familiar, verified club rosters to fill the beginner pool for each league.
  for(const [clubName,...names] of (rosters[theme]||[])){
   const club=c.findClub(clubName);if(!club)continue;
   const actual=names.filter(name=>{const player=c.findPlayer(name);return player&&player.clubs.some(n=>c.norm(n)===c.norm(club.name))});
   if(actual.length>=2){const a=actual.map((n,i)=>[n,points(n,i)]);out.push({q:"Nomina un calciatore che ha giocato nel club "+club.name+".",level:"easy",a},{q:"Quale calciatore ha vestito la maglia del club "+club.name+"?",level:"easy",a});}
  }
  for(const player of c.players.values()){
   const clubs=player.clubs.filter(inTheme);
   if(clubs.length<2)continue;
   out.push({q:theme==="all"?"Nomina un club in cui ha giocato "+player.name+".":"Nomina un club del tema "+themes[theme].label+" in cui ha giocato "+player.name+".",level:clubs.length>=4?"normal":"hard",a:clubs.map((n,i)=>[n,points(n,i)])});
  }
  const pairs=new Map();
  for(const player of c.players.values()){
   const clubs=player.clubs.filter(inTheme).sort((a,b)=>a.localeCompare(b));
   for(let i=0;i<clubs.length;i++)for(let j=i+1;j<clubs.length;j++){
    const key=clubs[i]+"|"+clubs[j];if(!pairs.has(key))pairs.set(key,[]);pairs.get(key).push(player.name);
   }
  }
  for(const [pair,names] of pairs){
   if(names.length<2)continue;
   const [a,b]=pair.split("|");
   out.push({q:"Nomina un calciatore che ha giocato sia per "+a+" sia per "+b+".",level:"hard",a:names.map((n,i)=>[n,points(n,i)])});
  }
  return out;
 }
 function enrich(q){
  const c=careerData();if(!c)return q;
  const match=q.q.match(/^Nomina un calciatore che ha giocato (?:nel|nella|nello|in) (.+)\.$/i);
  if(!match)return q;
  const club=c.findClub(match[1]);if(!club)return q;
  const a=[...q.a],seen=new Set(a.map(([n])=>c.norm(n)));
  club.players.forEach((n,i)=>{if(!seen.has(c.norm(n))){a.push([n,Math.min(5,1+Math.floor(i/2))]);seen.add(c.norm(n))}});
  return {...q,a};
 }
 function selectQuestions(original,settings,random=Math.random){
  const s=normalize(settings);
  const related={serieA:/Serie A|campionato italiano|Juventus|Milan|Inter|Roma|Napoli/i,liga:/Real Madrid|Barcellona|Liga spagnola/i,premier:/Premier League|Chelsea|Liverpool|Arsenal/i,bundes:/Bundesliga|Bayern Monaco/i,ligue1:/Ligue 1|Paris Saint-Germain|Marsiglia/i,scotland:/Rangers|Celtic|scozzese/i};
  const classify=q=>{if(["easy","normal","hard"].includes(q.level))return q;const historic=/prima del 2000|prima del 1990|prima del 1989|prima del 1980|tra il 1956 e il 1989|dal 1930 al 1970/i.test(q.q);return {...q,level:historic?"hard":"normal"}};
  const source=s.theme==="all"?[...original.map(classify).map(enrich),...bank()]:[...original.filter(q=>related[s.theme]?.test(q.q)).map(classify).map(enrich),...bank(s.theme)];
  const unique=[...new Map(source.map(q=>[q.q,q])).values()];
  const preferred=shuffle(unique.filter(q=>q.level===s.level),random);
  const base=preferred;
  const transfers=typeof module!=="undefined"&&module.exports?require("./transfer-quiz.js"):typeof FootTransferQuiz!=="undefined"?FootTransferQuiz:null;
  if(!transfers)return base.slice(0,s.rounds);
  const added=s.level==="easy"?[]:transfers.select(s.theme,s.level,Math.floor(s.rounds/2),random);
  return shuffle([...base.slice(0,s.rounds-added.length),...added],random);
 }
 return {themes,levels,rounds,normalize,bank,selectQuestions,enrich};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootQuizSettings;


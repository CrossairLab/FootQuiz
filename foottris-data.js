const FootTrisData=(()=>{
 const node=typeof module!=="undefined"&&module.exports;
 const careers=node?require("./careers.js"):FootCareers,finals=node?require("./finals-data.js"):FootFinalsData;
 const archive=node?require("./player-archive.js"):typeof FootPlayerArchive!=="undefined"?FootPlayerArchive:null;
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const aliases={"Ronaldo":"Ronaldo Nazário","Ronaldo Luís Nazário de Lima":"Ronaldo Nazário","CR7":"Cristiano Ronaldo","Mbappé":"Kylian Mbappé","Chiesa":"Federico Chiesa","Higuaín":"Gonzalo Higuaín","Barcelona":"Barcellona","Bayern Munich":"Bayern Monaco","Manchester City FC":"Manchester City"};
 const clubAliases={"Barcelona":"Barcellona","Bayern München":"Bayern Monaco","Bayern Munich":"Bayern Monaco","PSG":"Paris Saint-Germain","Olympique Marseille":"Marsiglia","Olympique Marsiglia":"Marsiglia","Olympique Lione":"Lione","Internazionale":"Inter","Real Madrid CF":"Real Madrid","Man City":"Manchester City","Man United":"Manchester United"};
 const nationAliases={"Germania Ovest":"Germania","Germania Est":"Germania","URSS":"Russia","Cecoslovacchia":"Repubblica Ceca"};
 const trophies={wc:"Mondiale",eu:"Europeo",cl:"Champions League"};
 const winners={
  Mondiale:{1966:"Inghilterra",1970:"Brasile",1974:"Germania Ovest",1978:"Argentina",1982:"Italia",1986:"Argentina",1990:"Germania Ovest",1994:"Brasile",1998:"Francia",2002:"Brasile",2006:"Italia",2010:"Spagna",2014:"Germania",2018:"Francia",2022:"Argentina"},
  Europeo:{1980:"Germania Ovest",1984:"Francia",1988:"Paesi Bassi",1992:"Danimarca",1996:"Germania",2000:"Francia",2004:"Grecia",2008:"Spagna",2012:"Spagna",2016:"Portogallo",2020:"Italia",2024:"Spagna"},
  "Champions League":{1993:"Marsiglia",1994:"Milan",1995:"Ajax",1996:"Juventus",1997:"Borussia Dortmund",1998:"Real Madrid",1999:"Manchester United",2000:"Real Madrid",2001:"Bayern Monaco",2002:"Real Madrid",2003:"Juventus",2004:"Porto",2005:"Milan",2006:"Barcellona",2007:"Milan",2008:"Manchester United",2009:"Barcellona",2010:"Inter",2011:"Barcellona",2012:"Chelsea",2013:"Bayern Monaco",2014:"Real Madrid",2015:"Barcellona",2016:"Real Madrid",2017:"Real Madrid",2018:"Real Madrid",2019:"Liverpool",2021:"Chelsea",2022:"Real Madrid",2023:"Manchester City",2024:"Real Madrid"}
 };
 const manual=`
Lionel Messi|Argentina|Barcellona,Paris Saint-Germain,Inter Miami|wc,cl
Cristiano Ronaldo|Portogallo|Sporting Lisbona,Manchester United,Real Madrid,Juventus,Al Nassr|eu,cl
Gonzalo Higuaín|Argentina|River Plate,Real Madrid,Napoli,Juventus,Milan,Chelsea,Inter Miami|
Ronaldo Nazário|Brasile|Cruzeiro,PSV Eindhoven,Barcellona,Inter,Real Madrid,Milan,Corinthians|wc
Federico Chiesa|Italia|Fiorentina,Juventus,Liverpool|eu
Neymar|Brasile|Santos,Barcellona,Paris Saint-Germain,Al Hilal|cl
Zlatan Ibrahimović|Svezia|Ajax,Juventus,Inter,Barcellona,Milan,Paris Saint-Germain,Manchester United|
Thierry Henry|Francia|Monaco,Juventus,Arsenal,Barcellona,New York Red Bulls|wc,eu,cl
Samuel Eto’o|Camerun|Real Madrid,Maiorca,Barcellona,Inter,Chelsea,Everton,Sampdoria|cl
Andrea Pirlo|Italia|Brescia,Inter,Reggina,Milan,Juventus,New York City|wc,cl
Paolo Maldini|Italia|Milan|cl
Francesco Totti|Italia|Roma|wc
Gianluigi Buffon|Italia|Parma,Juventus,Paris Saint-Germain|wc
Fabio Cannavaro|Italia|Napoli,Parma,Inter,Juventus,Real Madrid|wc
Alessandro Nesta|Italia|Lazio,Milan,Montréal Impact|wc,cl
Gennaro Gattuso|Italia|Perugia,Rangers,Salernitana,Milan,Sion|wc,cl
Clarence Seedorf|Paesi Bassi|Ajax,Sampdoria,Real Madrid,Inter,Milan,Botafogo|cl
Andriy Shevchenko|Ucraina|Dynamo Kyiv,Milan,Chelsea|cl
Kaká|Brasile|São Paulo,Milan,Real Madrid,Orlando City|wc,cl
Ronaldinho|Brasile|Grêmio,Paris Saint-Germain,Barcellona,Milan,Flamengo|wc,cl
Rivaldo|Brasile|Corinthians,Palmeiras,Deportivo La Coruña,Barcellona,Milan,Cruzeiro|wc,cl
Luis Suárez|Uruguay|Nacional,Groningen,Ajax,Liverpool,Barcellona,Atlético Madrid,Grêmio,Inter Miami|cl
David Villa|Spagna|Sporting Gijón,Real Zaragoza,Valencia,Barcellona,Atlético Madrid,New York City|wc,eu,cl
Fernando Torres|Spagna|Atlético Madrid,Liverpool,Chelsea,Milan|wc,eu,cl
Sergio Agüero|Argentina|Independiente,Atlético Madrid,Manchester City,Barcellona|
Karim Benzema|Francia|Lione,Real Madrid,Al Ittihad|cl
Antoine Griezmann|Francia|Real Sociedad,Atlético Madrid,Barcellona|
Ángel Di María|Argentina|Rosario Central,Benfica,Real Madrid,Manchester United,Paris Saint-Germain,Juventus|wc,cl
Luka Modrić|Croazia|Dinamo Zagabria,Tottenham,Real Madrid|cl
David Beckham|Inghilterra|Manchester United,Real Madrid,LA Galaxy,Milan,Paris Saint-Germain|cl
Mohamed Salah|Egitto|Basilea,Chelsea,Fiorentina,Roma,Liverpool|cl
Erling Haaland|Norvegia|Molde,Salisburgo,Borussia Dortmund,Manchester City|cl
Robert Lewandowski|Polonia|Lech Poznań,Borussia Dortmund,Bayern Monaco,Barcellona|cl
Kevin De Bruyne|Belgio|Genk,Chelsea,Werder Brema,Wolfsburg,Manchester City|cl
Sadio Mané|Senegal|Metz,Salisburgo,Southampton,Liverpool,Bayern Monaco,Al Nassr|cl
Virgil van Dijk|Paesi Bassi|Groningen,Celtic,Southampton,Liverpool|cl
Sergio Ramos|Spagna|Siviglia,Real Madrid,Paris Saint-Germain,Monterrey|wc,eu,cl
Gerard Piqué|Spagna|Manchester United,Real Zaragoza,Barcellona|wc,eu,cl
Carles Puyol|Spagna|Barcellona|wc,eu,cl
Xavi|Spagna|Barcellona,Al Sadd|wc,eu,cl
Andrés Iniesta|Spagna|Barcellona,Vissel Kobe|wc,eu,cl
Sergio Busquets|Spagna|Barcellona,Inter Miami|wc,eu,cl
Jude Bellingham|Inghilterra|Birmingham City,Borussia Dortmund,Real Madrid|cl
Vinícius Júnior|Brasile|Flamengo,Real Madrid|cl
Rodrygo|Brasile|Santos,Real Madrid|cl
Lamine Yamal|Spagna|Barcellona|eu
Pedri|Spagna|Las Palmas,Barcellona|eu
Dani Carvajal|Spagna|Real Madrid,Bayer Leverkusen|eu,cl
Toni Kroos|Germania|Bayern Monaco,Bayer Leverkusen,Real Madrid|wc,cl
Thomas Müller|Germania|Bayern Monaco,Vancouver Whitecaps|wc,cl
Wayne Rooney|Inghilterra|Everton,Manchester United,DC United,Derby County|cl
Harry Kane|Inghilterra|Tottenham,Bayern Monaco|
Javier Zanetti|Argentina|Banfield,Inter|cl
Didier Drogba|Costa d’Avorio|Marsiglia,Chelsea,Galatasaray|cl
Patrick Vieira|Francia|Milan,Arsenal,Juventus,Inter,Manchester City|wc,eu
Patrick Kluivert|Paesi Bassi|Ajax,Milan,Barcellona,Newcastle United|cl
Arjen Robben|Paesi Bassi|PSV Eindhoven,Chelsea,Real Madrid,Bayern Monaco|cl
Franck Ribéry|Francia|Marsiglia,Bayern Monaco,Fiorentina,Salernitana|cl
Lilian Thuram|Francia|Monaco,Parma,Juventus,Barcellona|wc,eu
Patrick Vieira|Francia|Milan,Arsenal,Juventus,Inter,Manchester City|wc,eu
Zinedine Zidane|Francia|Juventus,Real Madrid|wc,eu,cl
David Trezeguet|Francia|Monaco,Juventus,Hércules,River Plate|wc,eu
Thierry Henry|Francia|Monaco,Juventus,Arsenal,Barcellona,New York Red Bulls|wc,eu,cl
Roberto Carlos|Brasile|Inter,Real Madrid,Fenerbahçe,Corinthians|wc,cl
Cafu|Brasile|Roma,Milan|wc,cl
Romário|Brasile|PSV Eindhoven,Barcellona,Valencia|wc
Roberto Baggio|Italia|Juventus,Milan,Inter,Bologna
Alessandro Del Piero|Italia|Juventus,Sydney FC|wc,cl
Giorgio Chiellini|Italia|Livorno,Juventus,LAFC|eu
Leonardo Bonucci|Italia|Bari,Juventus,Milan,Union Berlin|eu
Gianluca Vialli|Italia|Cremonese,Sampdoria,Juventus,Chelsea|cl
Filippo Inzaghi|Italia|Juventus,Milan|wc,cl
Alessandro Costacurta|Italia|Milan|cl
Marco van Basten|Paesi Bassi|Ajax,Milan|eu,cl
Ruud Gullit|Paesi Bassi|Milan,Sampdoria,Chelsea|eu,cl
Dennis Bergkamp|Paesi Bassi|Ajax,Inter,Arsenal|eu
Clarence Seedorf|Paesi Bassi|Ajax,Real Madrid,Inter,Milan|cl
Edwin van der Sar|Paesi Bassi|Ajax,Juventus,Fulham,Manchester United|eu,cl
Xabi Alonso|Spagna|Liverpool,Real Madrid,Bayern Monaco|wc,eu,cl
Fernando Hierro|Spagna|Real Madrid,Bolton Wanderers|wc,eu,cl
Iker Casillas|Spagna|Real Madrid,Porto|wc,eu,cl
Raúl|Spagna|Real Madrid,Schalke 04|cl
Fernando Morientes|Spagna|Real Madrid,Liverpool,Monaco|cl
David Silva|Spagna|Valencia,Manchester City,Real Sociedad|wc,eu
Juan Mata|Spagna|Chelsea,Manchester United|wc,eu,cl
Wayne Rooney|Inghilterra|Everton,Manchester United,DC United,Derby County|cl
Steven Gerrard|Inghilterra|Liverpool,LA Galaxy|cl
Frank Lampard|Inghilterra|Chelsea,Manchester City,New York City|cl
John Terry|Inghilterra|Chelsea|cl
Ashley Cole|Inghilterra|Arsenal,Chelsea,Roma|cl
Rio Ferdinand|Inghilterra|Leeds United,Manchester United|cl
Paul Scholes|Inghilterra|Manchester United|cl
Ryan Giggs|Galles|Manchester United|cl
Roy Keane|Irlanda|Manchester United,Celtic|cl
Didier Drogba|Costa d’Avorio|Chelsea,Galatasaray|cl
Yaya Touré|Costa d’Avorio|Barcellona,Manchester City|cl
Samuel Eto’o|Camerun|Barcellona,Inter,Chelsea|cl
Jay-Jay Okocha|Nigeria|Paris Saint-Germain,Bolton Wanderers
George Weah|Liberia|Paris Saint-Germain,Milan,Chelsea
Michael Essien|Ghana|Chelsea,Real Madrid,Milan
Hristo Stoichkov|Bulgaria|Barcellona,Parma
Andriy Shevchenko|Ucraina|Milan,Chelsea,Dynamo Kyiv|cl
Pavel Nedvěd|Repubblica Ceca|Juventus,Lazio
Gheorghe Hagi|Romania|Real Madrid,Barcellona,Galatasaray
Gabriel Batistuta|Argentina|Fiorentina,Roma,Inter
Juan Román Riquelme|Argentina|Barcellona,Villarreal,Boca Juniors
Carlos Tevez|Argentina|Manchester United,Manchester City,Juventus,Boca Juniors|cl
Javier Mascherano|Argentina|Liverpool,Barcellona|cl
Diego Forlán|Uruguay|Manchester United,Atlético Madrid,Inter
Luis Figo|Portogallo|Barcellona,Real Madrid,Inter|cl
Deco|Portogallo|Porto,Barcellona,Chelsea|cl
Pepe|Portogallo|Porto,Real Madrid|eu,cl
Eusébio|Portogallo|Benfica|cl
Rui Costa|Portogallo|Fiorentina,Milan,Benfica|cl
Lothar Matthäus|Germania|Bayern Monaco,Inter|wc,eu
Jürgen Klinsmann|Germania|Inter,Monaco,Bayern Monaco|wc,eu
Miroslav Klose|Germania|Lazio,Bayern Monaco|wc
Philipp Lahm|Germania|Bayern Monaco|wc,cl
Bastian Schweinsteiger|Germania|Bayern Monaco,Manchester United|wc,cl
Oliver Kahn|Germania|Bayern Monaco|cl
Rivaldo|Brasile|Barcellona,Milan,Olympiacos|wc,cl
Ronaldo Nazário|Brasile|Barcellona,Inter,Real Madrid,Milan|wc
Kaká|Brasile|Milan,Real Madrid|wc,cl
Lúcio|Brasile|Bayern Monaco,Inter,Juventus|wc,cl
Júlio César|Brasile|Inter,Queens Park Rangers|cl
Dani Alves|Brasile|Barcellona,Juventus,Paris Saint-Germain|wc,cl
Marcelo|Brasile|Real Madrid,Olympiacos|cl
Oscar|Brasile|Chelsea,Shanghai Port
Radamel Falcao|Colombia|Atlético Madrid,Monaco,Manchester United,Chelsea
James Rodríguez|Colombia|Monaco,Real Madrid,Bayern Monaco
Son Heung-min|Corea del Sud|Tottenham,Bayer Leverkusen
Park Ji-sung|Corea del Sud|Manchester United,PSV Eindhoven|cl
Shinji Kagawa|Giappone|Borussia Dortmund,Manchester United
Didier Zokora|Costa d’Avorio|Tottenham,Sevilla
Sergio Agüero|Argentina|Atlético Madrid,Manchester City,Barcellona
David Villa|Spagna|Valencia,Barcellona,Atlético Madrid|wc,eu,cl
Carles Puyol|Spagna|Barcellona|wc,eu,cl
Andrés Iniesta|Spagna|Barcellona,Vissel Kobe|wc,eu,cl
Hernán Crespo|Argentina|Parma,Inter,Chelsea,Milan
Gonzalo Higuaín|Argentina|Real Madrid,Napoli,Juventus,Chelsea
Franck Ribéry|Francia|Bayern Monaco,Fiorentina,Salernitana|cl
Arjen Robben|Paesi Bassi|Chelsea,Real Madrid,Bayern Monaco|cl
Samuel Eto’o|Camerun|Maiorca,Barcellona,Inter|cl
Ruud van Nistelrooy|Paesi Bassi|Manchester United,Real Madrid,Bayern Monaco
Pelé|Brasile|Santos,New York Cosmos
Garrincha|Brasile|Botafogo
Zico|Brasile|Udinese,Flamengo
Sócrates|Brasile|Fiorentina,Corinthians
Falcão|Brasile|Roma,Internacional
Careca|Brasile|Napoli,Inter,Valencia
Tostão|Brasile|Cruzeiro
Jairzinho|Brasile|Botafogo,Olympique Marsiglia
Rivelino|Brasile|Fluminense,Corinthians
Didi|Brasile|Real Madrid,Botafogo
Diego Maradona|Argentina|Barcellona,Napoli,Sevilla,Boca Juniors
Mario Kempes|Argentina|Valencia,Hércules
Michel Platini|Francia|Juventus,Nancy
Just Fontaine|Francia|Reims
Jean-Pierre Papin|Francia|Milan,Bayern Monaco
Michel Laudrup|Danimarca|Barcellona,Real Madrid,Juventus,Ajax
Bobby Charlton|Inghilterra|Manchester United
Bobby Moore|Inghilterra|West Ham United
Ferenc Puskás|Ungheria|Real Madrid
Lev Yashin|Russia|Dynamo Mosca
Dino Zoff|Italia|Napoli,Juventus
Gerd Müller|Germania|Bayern Monaco
Franz Beckenbauer|Germania|Bayern Monaco,New York Cosmos
Uwe Seeler|Germania|Amburgo
Matthias Sammer|Germania|Borussia Dortmund,Inter
Karl-Heinz Rummenigge|Germania|Bayern Monaco,Inter
Johan Cruijff|Paesi Bassi|Ajax,Barcellona
Eric Cantona|Francia|Manchester United,Leeds United
Gianfranco Zola|Italia|Napoli,Parma,Chelsea,Cagliari
Mark Hughes|Galles|Manchester United,Barcellona,Bayern Monaco,Chelsea
Ian Rush|Galles|Liverpool,Juventus,Leeds United
Alan Shearer|Inghilterra|Blackburn Rovers,Newcastle United
Marek Hamšík|Slovacchia|Napoli,Trabzonspor
Edgar Davids|Paesi Bassi|Ajax,Juventus,Milan,Inter,Barcellona
Jaap Stam|Paesi Bassi|Manchester United,Lazio,Milan,Ajax
Roy Makaay|Paesi Bassi|Deportivo La Coruña,Bayern Monaco
Nwankwo Kanu|Nigeria|Ajax,Inter,Arsenal
Hidetoshi Nakata|Giappone|Perugia,Roma,Parma,Fiorentina
Landon Donovan|Stati Uniti|LA Galaxy,Everton,Bayern Monaco
Tim Howard|Stati Uniti|Manchester United,Everton
`.trim().split("\n");
 const people=new Map(),criteria=new Map();
 function person(name){name=aliases[name]||name;let id=norm(name);if(!people.has(id))people.set(id,{id,name,tags:new Set()});return people.get(id)}
 function tag(p,type,label){if(!label)return;label=type==="c"?(clubAliases[label]||label):type==="n"?(nationAliases[label]||label):label;let id=type+":"+norm(label);if(type==="t")id="t:"+label;
  if(!criteria.has(id))criteria.set(id,{id,type,label:type==="t"?trophies[label]:label});
  p.tags.add(id);
 }
 for(const p of careers.players.values()){const a=person(p.name);p.clubs.forEach(c=>tag(a,"c",c))}
 if(archive){for(const p of archive.players)if(p.nation){const a=person(p.name);tag(a,"n",p.nation)}for(const p of archive.squads)if(p.nation){const a=person(p.name);tag(a,"n",p.nation)}}
 for(const line of manual){const [name,nation,clubs,ts]=line.split("|"),p=person(name);tag(p,"n",nation);clubs.split(",").forEach(c=>tag(p,"c",c));if(ts)ts.split(",").forEach(t=>tag(p,"t",t))}
 for(const f of finals)for(let side=0;side<2;side++){
  const team=f.teams[side],type=f.competition==="Champions League"?"c":"n",t=f.competition==="Mondiale"?"wc":f.competition==="Europeo"?"eu":"cl";
  for(const name of f.lineups[side]){const p=person(name);tag(p,type,team);if(winners[f.competition]?.[f.year]===team)tag(p,"t",t)}
 }
 const all=[...people.values()],list=[...criteria.values()].map(c=>({...c,players:all.filter(p=>p.tags.has(c.id)).map(p=>p.id)})).filter(c=>c.players.length>=3);
 const byCriterion=new Map(list.map(c=>[c.id,c]));
 const byName=new Map(all.map(p=>[p.id,p]));
 const aliasMap=new Map(Object.entries(aliases).map(([a,b])=>[norm(a),norm(b)]));
 function find(name){const id=norm(name);return byName.get(aliasMap.get(id)||id)}
 return {norm,people:all,criteria:list,byCriterion,byName,find};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootTrisData;

const FootTrisData=(()=>{
 const node=typeof module!=="undefined"&&module.exports;
 const careers=node?require("./careers.js"):FootCareers,finals=node?require("./finals-data.js"):FootFinalsData;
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
`.trim().split("\n");
 const people=new Map(),criteria=new Map();
 function person(name){name=aliases[name]||name;let id=norm(name);if(!people.has(id))people.set(id,{id,name,tags:new Set()});return people.get(id)}
 function tag(p,type,label){if(!label)return;label=type==="c"?(clubAliases[label]||label):type==="n"?(nationAliases[label]||label):label;let id=type+":"+norm(label);if(type==="t")id="t:"+label;
  if(!criteria.has(id))criteria.set(id,{id,type,label:type==="t"?trophies[label]:label});
  p.tags.add(id);
 }
 for(const p of careers.players.values()){const a=person(p.name);p.clubs.forEach(c=>tag(a,"c",c))}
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

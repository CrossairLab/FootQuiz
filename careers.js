const FootCareers=(()=>{
// Senior first-team appearances. Youth teams and transfers without appearances are excluded.
const rows=`
Ronaldo Nazário|Cruzeiro|PSV Eindhoven|Barcellona|Inter|Real Madrid|Milan|Corinthians
Federico Chiesa|Fiorentina|Juventus|Liverpool
Gonzalo Higuaín|River Plate|Real Madrid|Napoli|Juventus|Milan|Chelsea|Inter Miami
Cristiano Ronaldo|Sporting Lisbona|Manchester United|Real Madrid|Juventus|Al Nassr
Lionel Messi|Barcellona|Paris Saint-Germain|Inter Miami
Diego Maradona|Argentinos Juniors|Boca Juniors|Barcellona|Napoli|Siviglia|Newell’s Old Boys
Roberto Baggio|Vicenza|Fiorentina|Juventus|Milan|Bologna|Inter|Brescia
Gabriel Batistuta|Newell’s Old Boys|River Plate|Boca Juniors|Fiorentina|Roma|Inter|Al-Arabi
Zinedine Zidane|Cannes|Bordeaux|Juventus|Real Madrid
Thierry Henry|Monaco|Juventus|Arsenal|Barcellona|New York Red Bulls
Samuel Eto’o|Real Madrid|Maiorca|Barcellona|Inter|Anzhi|Chelsea|Everton|Sampdoria|Antalyaspor|Konyaspor|Qatar SC
Zlatan Ibrahimović|Malmö|Ajax|Juventus|Inter|Barcellona|Milan|Paris Saint-Germain|Manchester United|Los Angeles Galaxy
Andrea Pirlo|Brescia|Inter|Reggina|Milan|Juventus|New York City
Filippo Inzaghi|Piacenza|Albinoleffe|Verona|Parma|Atalanta|Juventus|Milan
Alessandro Del Piero|Padova|Juventus|Sydney FC|Delhi Dynamos
Paolo Maldini|Milan
Francesco Totti|Roma
Gianluigi Buffon|Parma|Juventus|Paris Saint-Germain
Fabio Cannavaro|Napoli|Parma|Inter|Juventus|Real Madrid|Al-Ahli
Alessandro Nesta|Lazio|Milan|Montréal Impact|Chennaiyin
Franco Baresi|Milan
Gennaro Gattuso|Perugia|Rangers|Salernitana|Milan|Sion
Clarence Seedorf|Ajax|Sampdoria|Real Madrid|Inter|Milan|Botafogo
Andriy Shevchenko|Dynamo Kyiv|Milan|Chelsea
Kaká|São Paulo|Milan|Real Madrid|Orlando City
Marco van Basten|Ajax|Milan
Ruud Gullit|Haarlem|Feyenoord|PSV Eindhoven|Milan|Sampdoria|Chelsea
Frank Rijkaard|Ajax|Real Zaragoza|Milan
Johan Cruyff|Ajax|Barcellona|Los Angeles Aztecs|Washington Diplomats|Feyenoord
Ronaldinho|Grêmio|Paris Saint-Germain|Barcellona|Milan|Flamengo|Atlético Mineiro|Querétaro|Fluminense
Rivaldo|Santa Cruz|Mogi Mirim|Corinthians|Palmeiras|Deportivo La Coruña|Barcellona|Milan|Cruzeiro|Olympiacos|AEK Atene|Bunyodkor
Neymar|Santos|Barcellona|Paris Saint-Germain|Al Hilal
Luis Suárez|Nacional|Groningen|Ajax|Liverpool|Barcellona|Atlético Madrid|Grêmio|Inter Miami
David Villa|Sporting Gijón|Real Zaragoza|Valencia|Barcellona|Atlético Madrid|New York City|Vissel Kobe
Fernando Torres|Atlético Madrid|Liverpool|Chelsea|Milan|Sagan Tosu
Sergio Agüero|Independiente|Atlético Madrid|Manchester City|Barcellona
Karim Benzema|Lione|Real Madrid|Al Ittihad
Antoine Griezmann|Real Sociedad|Atlético Madrid|Barcellona
Ángel Di María|Rosario Central|Benfica|Real Madrid|Manchester United|Paris Saint-Germain|Juventus
Paulo Dybala|Instituto|Palermo|Juventus|Roma
Edinson Cavani|Danubio|Palermo|Napoli|Paris Saint-Germain|Manchester United|Valencia|Boca Juniors
Edin Džeko|Željezničar|Teplice|Wolfsburg|Manchester City|Roma|Inter|Fenerbahçe
Luka Modrić|Dinamo Zagabria|Zrinjski Mostar|Inter Zaprešić|Tottenham|Real Madrid
Javier Zanetti|Talleres|Banfield|Inter
Diego Milito|Racing Club|Genoa|Real Zaragoza|Inter
Adriano|Flamengo|Inter|Fiorentina|Parma|São Paulo|Roma|Corinthians|Athletico Paranaense
Alexandre Pato|Internacional|Milan|Corinthians|São Paulo|Chelsea|Villarreal|Tianjin Tianhai|Orlando City
Hernán Crespo|River Plate|Parma|Lazio|Inter|Chelsea|Milan|Genoa
Juan Sebastián Verón|Estudiantes|Boca Juniors|Sampdoria|Parma|Lazio|Manchester United|Chelsea|Inter
Patrick Vieira|Cannes|Milan|Arsenal|Juventus|Inter|Manchester City
Lilian Thuram|Monaco|Parma|Juventus|Barcellona
David Beckham|Manchester United|Preston North End|Real Madrid|LA Galaxy|Milan|Paris Saint-Germain
Wayne Rooney|Everton|Manchester United|DC United|Derby County
Harry Kane|Tottenham|Leyton Orient|Millwall|Norwich City|Leicester City|Bayern Monaco
Mohamed Salah|El Mokawloon|Basilea|Chelsea|Fiorentina|Roma|Liverpool
Erling Haaland|Bryne|Molde|Salisburgo|Borussia Dortmund|Manchester City
Robert Lewandowski|Lech Poznań|Borussia Dortmund|Bayern Monaco|Barcellona
Kevin De Bruyne|Genk|Chelsea|Werder Brema|Wolfsburg|Manchester City
Romelu Lukaku|Anderlecht|Chelsea|West Bromwich Albion|Everton|Manchester United|Inter|Roma|Napoli
Sadio Mané|Metz|Salisburgo|Southampton|Liverpool|Bayern Monaco|Al Nassr
Luis Díaz|Junior|Porto|Liverpool|Bayern Monaco
Virgil van Dijk|Groningen|Celtic|Southampton|Liverpool
Alisson Becker|Internacional|Roma|Liverpool
Son Heung-min|Amburgo|Bayer Leverkusen|Tottenham|Los Angeles FC
Sergio Ramos|Siviglia|Real Madrid|Paris Saint-Germain|Monterrey
Gerard Piqué|Manchester United|Real Zaragoza|Barcellona
Carles Puyol|Barcellona
Xavi|Barcellona|Al Sadd
Andrés Iniesta|Barcellona|Vissel Kobe|Emirates Club
Sergio Busquets|Barcellona|Inter Miami
Cesc Fàbregas|Arsenal|Barcellona|Chelsea|Monaco|Como
Alexis Sánchez|Cobreloa|Colo-Colo|River Plate|Udinese|Barcellona|Arsenal|Manchester United|Inter|Olympique Marsiglia
Arturo Vidal|Colo-Colo|Bayer Leverkusen|Juventus|Bayern Monaco|Barcellona|Inter|Flamengo
Sergio Busquets|Barcellona|Inter Miami
David Silva|Valencia|Eibar|Celta Vigo|Manchester City|Real Sociedad
Sergio Agüero|Independiente|Atlético Madrid|Manchester City|Barcellona
Radamel Falcao|River Plate|Porto|Atlético Madrid|Monaco|Manchester United|Chelsea|Galatasaray|Rayo Vallecano|Millonarios
Diego Forlán|Independiente|Manchester United|Villarreal|Atlético Madrid|Inter|Internacional|Cerezo Osaka|Peñarol
Juan Román Riquelme|Argentinos Juniors|Boca Juniors|Barcellona|Villarreal
Javier Mascherano|River Plate|Corinthians|West Ham|Liverpool|Barcellona|Hebei China Fortune|Estudiantes
Javier Saviola|River Plate|Barcellona|Monaco|Siviglia|Real Madrid|Benfica|Málaga|Olympiacos
Pablo Aimar|River Plate|Valencia|Real Zaragoza|Benfica|Johor Darul Ta’zim
Gheorghe Hagi|Sportul Studențesc|Steaua Bucarest|Real Madrid|Brescia|Barcellona|Galatasaray
Henrik Larsson|Helsingborg|Feyenoord|Celtic|Barcellona|Manchester United
Paul Gascoigne|Newcastle United|Tottenham|Lazio|Rangers|Middlesbrough|Everton|Burnley
Brian Laudrup|Bayern Monaco|Fiorentina|Milan|Rangers|Chelsea|Copenaghen|Ajax
Michael Laudrup|Lazio|Juventus|Barcellona|Real Madrid|Ajax
Gheorghe Popescu|Steaua Bucarest|PSV Eindhoven|Tottenham|Barcellona|Galatasaray|Lecce
Didier Drogba|Le Mans|Guingamp|Olympique Marsiglia|Chelsea|Shanghai Shenhua|Galatasaray|Montréal Impact|Phoenix Rising
George Weah|Monaco|Paris Saint-Germain|Milan|Chelsea|Manchester City|Olympique Marsiglia|Al Jazira
Patrick Kluivert|Ajax|Milan|Barcellona|Newcastle United|Valencia|PSV Eindhoven|Lille
Ruud van Nistelrooy|Den Bosch|Heerenveen|PSV Eindhoven|Manchester United|Real Madrid|Amburgo|Málaga
Arjen Robben|Groningen|PSV Eindhoven|Chelsea|Real Madrid|Bayern Monaco
Franck Ribéry|Boulogne|Alès|Brest|Metz|Galatasaray|Olympique Marsiglia|Bayern Monaco|Fiorentina|Salernitana
Franck Ribéry|Boulogne|Alès|Brest|Metz|Galatasaray|Olympique Marsiglia|Bayern Monaco|Fiorentina|Salernitana
Thomas Müller|Bayern Monaco|Vancouver Whitecaps
Miroslav Klose|Kaiserslautern|Werder Brema|Bayern Monaco|Lazio
Lothar Matthäus|Borussia Mönchengladbach|Bayern Monaco|Inter|New York MetroStars
Jürgen Klinsmann|Stuttgarter Kickers|Stoccarda|Inter|Monaco|Tottenham|Bayern Monaco|Sampdoria
Oliver Bierhoff|Bayer Uerdingen|Amburgo|Salisburgo|Ascoli|Udinese|Milan|Monaco|Chievo Verona
Mario Gómez|Stoccarda|Bayern Monaco|Fiorentina|Beşiktaş|Wolfsburg
Luca Toni|Modena|Empoli|Fiorentina|Bayern Monaco|Roma|Genoa|Juventus|Hellas Verona|Palermo|Brescia|Palermo|Vicenza|Treviso|Lodigiani|Fiorenzuola|Rondinella
Francesco Graziani|Arezzo|Torino|Fiorentina|Roma|Udinese
Giuseppe Meazza|Inter|Milan|Juventus|Varese
Gianni Rivera|Alessandria|Milan
Gigi Riva|Legnano|Cagliari
Paolo Rossi|Juventus|Como|Vicenza|Perugia|Milan|Hellas Verona
Roberto Mancini|Bologna|Sampdoria|Lazio|Leicester City
Gianfranco Zola|Nuorese|Sassari Torres|Napoli|Parma|Chelsea|Cagliari
Antonio Cassano|Bari|Roma|Real Madrid|Sampdoria|Milan|Inter|Parma|Hellas Verona
Mario Balotelli|Inter|Manchester City|Milan|Liverpool|Nizza|Marsiglia|Brescia|Monza|Adana Demirspor|Sion|Genoa
Ciro Immobile|Juventus|Siena|Grosseto|Pescara|Genoa|Torino|Borussia Dortmund|Siviglia|Lazio|Beşiktaş
Lorenzo Insigne|Napoli|Cavese|Foggia|Pescara|Toronto FC
Marco Verratti|Pescara|Paris Saint-Germain|Al-Arabi
Nicolò Barella|Cagliari|Como|Inter
Leonardo Bonucci|Viterbese|Pisa|Treviso|Bari|Juventus|Milan|Union Berlino|Fenerbahçe
Giorgio Chiellini|Livorno|Fiorentina|Juventus|Los Angeles FC
Gianluigi Donnarumma|Milan|Paris Saint-Germain|Manchester City
Federico Dimarco|Inter|Ascoli|Empoli|Sion|Parma|Hellas Verona
Francesco Acerbi|Pavia|Reggina|Genoa|Chievo Verona|Milan|Sassuolo|Lazio|Inter
Henrikh Mkhitaryan|Pyunik|Metalurh Donetsk|Shakhtar Donetsk|Borussia Dortmund|Manchester United|Arsenal|Roma|Inter
Romelu Lukaku|Anderlecht|Chelsea|West Bromwich Albion|Everton|Manchester United|Inter|Roma|Napoli
Olivier Giroud|Grenoble|Istres|Tours|Montpellier|Arsenal|Chelsea|Milan|Los Angeles FC
Kylian Mbappé|Monaco|Paris Saint-Germain|Real Madrid
Erling Braut Haaland|Bryne|Molde|Salisburgo|Borussia Dortmund|Manchester City
Jude Bellingham|Birmingham City|Borussia Dortmund|Real Madrid
Lamine Yamal|Barcellona
Pedri|Las Palmas|Barcellona
Bukayo Saka|Arsenal
Phil Foden|Manchester City
Cole Palmer|Manchester City|Chelsea
Jorginho|Hellas Verona|Sambonifacese|Napoli|Chelsea|Arsenal|Flamengo
Thiago Alcântara|Barcellona|Bayern Monaco|Liverpool
Philippe Coutinho|Vasco da Gama|Inter|Espanyol|Liverpool|Barcellona|Bayern Monaco|Aston Villa|Al-Duhail
James Rodríguez|Envigado|Banfield|Porto|Monaco|Real Madrid|Bayern Monaco|Everton|Al-Rayyan|Olympiacos|São Paulo|Rayo Vallecano
Mesut Özil|Schalke 04|Werder Brema|Real Madrid|Arsenal|Fenerbahçe|Başakşehir
Toni Kroos|Bayern Monaco|Bayer Leverkusen|Real Madrid
Bastian Schweinsteiger|Bayern Monaco|Manchester United|Chicago Fire
Marco Reus|Borussia Dortmund|Rot Weiss Ahlen|Borussia Mönchengladbach|LA Galaxy
Manuel Neuer|Schalke 04|Bayern Monaco
Didier Deschamps|Nantes|Olympique Marsiglia|Bordeaux|Juventus|Chelsea|Valencia
Paul Pogba|Manchester United|Juventus
N’Golo Kanté|Boulogne|Caen|Leicester City|Chelsea|Al Ittihad
Riyad Mahrez|Quimper|Le Havre|Leicester City|Manchester City|Al Ahli
Henrik Larsson|Högaborg|Helsingborg|Feyenoord|Celtic|Barcellona|Manchester United
Gareth Bale|Southampton|Tottenham|Real Madrid|Los Angeles FC
Mesut Özil|Schalke 04|Werder Brema|Real Madrid|Arsenal|Fenerbahçe|Başakşehir
Raúl|Real Madrid|Schalke 04|Al Sadd|New York Cosmos
Iker Casillas|Real Madrid|Porto
Fernando Hierro|Valladolid|Real Madrid|Al-Rayyan|Bolton
Paul Scholes|Manchester United
Eric Cantona|Auxerre|Martigues|Marsiglia|Bordeaux|Montpellier|Nîmes|Leeds United|Manchester United
Dennis Bergkamp|Ajax|Inter|Arsenal
Kenny Dalglish|Celtic|Liverpool
Ally McCoist|St Johnstone|Sunderland|Rangers|Kilmarnock
Giovanni van Bronckhorst|Feyenoord|Rangers|Arsenal|Barcellona
Shunsuke Nakamura|Yokohama F. Marinos|Reggina|Celtic|Espanyol|Júbilo Iwata|Yokohama FC
Henrik Larsson|Helsingborg|Feyenoord|Celtic|Barcellona|Manchester United
Scott McTominay|Manchester United|Napoli

Ally McCoist|St Johnstone|Sunderland|Rangers|Kilmarnock
Kenny Dalglish|Celtic|Liverpool
Jimmy Johnstone|Celtic|San Jose Earthquakes|Sheffield United
Scott Brown|Hibernian|Celtic|Aberdeen
Shunsuke Nakamura|Yokohama F. Marinos|Reggina|Celtic|Espanyol|Júbilo Iwata|Yokohama FC
Georgios Samaras|Heerenveen|Manchester City|Celtic|West Bromwich Albion|Al-Hilal
Barry Ferguson|Rangers|Blackburn Rovers|Birmingham City|Blackpool
Allan McGregor|Rangers|Hull City|Beşiktaş|Cardiff City
Craig Gordon|Hearts|Sunderland|Celtic
John McGinn|St Mirren|Hibernian|Aston Villa
Kris Commons|Stoke City|Nottingham Forest|Derby County|Celtic|Hibernian
Leigh Griffiths|Livingston|Dundee|Wolverhampton|Hibernian|Celtic|Falkirk
Derek Riordan|Hibernian|Celtic|St Johnstone
Rudi Skácel|Slavia Praga|Marsiglia|Panathinaikos|Hearts|Southampton|Larissa|Dundee United
Steven Pressley|Rangers|Coventry City|Hearts|Celtic|Randers
Paul Hartley|Millwall|Hearts|Celtic|Bristol City|Aberdeen
Andy Webster|Arbroath|Hearts|Wigan|Rangers|Dundee United|Aberdeen
Duncan Ferguson|Dundee United|Rangers|Everton|Newcastle United
Gordon Strachan|Aberdeen|Manchester United|Leeds United|Coventry City
Alex McLeish|Aberdeen|Motherwell
Willie Miller|Aberdeen
Eoin Jess|Aberdeen|Coventry City|Bradford City|Nottingham Forest
Duncan Shearer|Chelsea|Swindon Town|Blackburn Rovers|Aberdeen|Inverness Caledonian Thistle
Lee Miller|Falkirk|Bristol City|Dundee United|Hearts|Aberdeen|Carlisle United
Paul Sturrock|Dundee United|St Johnstone
David Narey|Dundee United|Raith Rovers
Billy McKinlay|Dundee United|Blackburn Rovers|Bradford City|Fulham
Henrik Larsson|Helsingborg|Feyenoord|Celtic|Barcellona|Manchester United
Scott McTominay|Manchester United|Napoli
Roy Aitken|Celtic|Newcastle United|St Mirren|Aberdeen
Chris Sutton|Norwich City|Blackburn Rovers|Chelsea|Celtic|Birmingham City|Aston Villa
John Hartson|Luton Town|Arsenal|West Ham|Wimbledon|Coventry City|Celtic|West Bromwich Albion
Craig Bellamy|Norwich City|Coventry City|Newcastle United|Celtic|Blackburn Rovers|Liverpool|Manchester City|Cardiff City
Artur Boruc|Legia Varsavia|Celtic|Fiorentina|Southampton|Bournemouth
Victor Wanyama|Beerschot|Celtic|Southampton|Tottenham|Montréal Impact
Moussa Dembélé|Fulham|Celtic|Lione|Atlético Madrid|Al-Ettifaq
Odsonne Édouard|Celtic|Crystal Palace|Leicester City
Kris Boyd|Kilmarnock|Rangers|Middlesbrough|Nottingham Forest|Eskişehirspor|Portland Timbers
Nikica Jelavić|Hajduk Spalato|Rapid Vienna|Rangers|Everton|Hull City|West Ham|Rangers|Lokomotiva Zagabria
Pedro Mendes|Porto|Tottenham|Portsmouth|Rangers|Sporting Lisbona
David Weir|Falkirk|Hearts|Everton|Rangers
Giovanni van Bronckhorst|Feyenoord|Rangers|Arsenal|Barcellona
Brian Laudrup|Bayern Monaco|Fiorentina|Milan|Rangers|Chelsea|Copenaghen|Ajax
Paul Gascoigne|Newcastle United|Tottenham|Lazio|Rangers|Middlesbrough|Everton|Burnley
Dado Pršo|Monaco|Rangers
Jörg Albertz|Amburgo|Rangers|Shanghai Shenhua
Barry Robson|Inverness Caledonian Thistle|Dundee United|Celtic|Middlesbrough|Aberdeen
James Forrest|Celtic
Callum McGregor|Celtic|Notts County
Kieran Tierney|Celtic|Arsenal|Real Sociedad
`.trim().split("\n");
const clubAliases={"Ronaldo":"Ronaldo Nazário","Barcelona":"Barcellona","Internazionale":"Inter","Bayern Munich":"Bayern Monaco","Olympique Marsiglia":"Marsiglia","Olympique Lione":"Lione","Atlético Madrid":"Atlético Madrid","PSG":"Paris Saint-Germain","Dynamo Kyiv":"Dynamo Kyiv"};
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const players=new Map(),clubs=new Map();
for(const row of rows){const [name,...raw]=row.split("|");const key=norm(name);if(players.has(key))continue;const unique=[...new Set(raw.map(c=>clubAliases[c]||c))];players.set(key,{name,clubs:unique});for(const club of unique){let k=norm(club);if(!clubs.has(k))clubs.set(k,{name:club,players:[]});clubs.get(k).players.push(name)}}
const archive=typeof module!=="undefined"&&module.exports?require("./player-archive.js"):typeof FootPlayerArchive!=="undefined"?FootPlayerArchive:null;
if(archive){for(const p of archive.players){const key=norm(p.name),existing=players.get(key),list=existing?existing.clubs:[],seen=new Set(list.map(norm));for(const c of p.playedClubs||[])if(!seen.has(norm(c))){list.push(c);seen.add(norm(c))}const record=existing||{name:p.name,clubs:list};players.set(key,record);for(const club of p.playedClubs||[]){const k=norm(club);if(!clubs.has(k))clubs.set(k,{name:club,players:[]});const names=clubs.get(k).players;if(!names.some(n=>norm(n)===key))names.push(record.name)}}for(const p of archive.squads){const key=norm(p.name);if(!players.has(key))players.set(key,{name:p.name,clubs:[]})}}
function findPlayer(name){return players.get(norm(name))}
function findClub(name){return clubs.get(norm(clubAliases[name]||name))}
const extraAliases={"Ronaldo Nazário":["Ronaldo","R9","Ronaldo il Fenomeno","Ronaldo Luís Nazário de Lima"],"Federico Chiesa":["Chiesa"],"Gonzalo Higuaín":["Higuain"],"Raúl":["Raul"],"Cristiano Ronaldo":["CR7"],"Kylian Mbappé":["Mbappe"]};
return {players,clubs,findPlayer,findClub,norm,extraAliases};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootCareers;

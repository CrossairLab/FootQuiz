const FootPeaks=(()=>{
 const values={"Lionel Messi":[180,"28003"],"Cristiano Ronaldo":[120,"8198"],"Kylian Mbappé":[200,"342229"],"Erling Haaland":[200,"418560"],"Jude Bellingham":[180,"581678"],"Mohamed Salah":[150,"173896"],"Harry Kane":[150,"132098"],"Robert Lewandowski":[90,"38253"],"Kevin De Bruyne":[150,"88755"],"Neymar":[180,"68290"],"Karim Benzema":[60,"18922"],"Antoine Griezmann":[150,"125781"]};
 const snapshot=typeof module!=="undefined"&&module.exports?require("./market-snapshot.js"):FootMarketSnapshot;
 return snapshot.filter(p=>values[p.name]).map(p=>({...p,value:values[p.name][0]*1000000,year:null,peakSource:"https://www.transfermarkt.com/-/marktwertverlauf/spieler/"+values[p.name][1]}));
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootPeaks;

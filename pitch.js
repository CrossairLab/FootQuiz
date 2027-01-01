const FootPitch=(()=>{
 // Indici dei difensori e degli attaccanti nell'ordine degli undici titolari.
 const roles={
 wc1998:["1235|89","1345|29"],wc2002:["123|9a","1235|7a"],wc2006:["1234|6a","1234|9a"],
 wc2010:["1234|9a","1234|9a"],wc2014:["1236|9a","1234|9a"],wc2018:["1234|7a","1234|9a"],
 wc2022:["1234|89a","1234|89a"],euro24:["1234|79a","1234|7a"],euro20:["1234|89a","12345|9a"],
 euro16:["1234|9a","1234|9a"],ucl24:["1234|9a","1234|89a"],ucl23:["1234|9a","1234|9a"],
 ucl22:["1234|89a","1234|9a"],ucl21:["1234|9a","1234|9a"],ucl19:["1234|89a","1234|9a"]
 };
 function rows(id,side){
  const [ds,fs]=(roles[id]?.[side]||"1234|9a").split("|");
  const decode=s=>[...s].map(x=>parseInt(x,16)).filter(x=>x>0&&x<11);
  const d=decode(ds),f=decode(fs).filter(i=>!d.includes(i));
  const m=Array.from({length:10},(_,i)=>i+1).filter(i=>!d.includes(i)&&!f.includes(i));
  return [[0],d,m,f].filter(x=>x.length);
 }
 return {rows};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootPitch;

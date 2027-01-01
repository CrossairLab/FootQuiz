const FootHang=(()=>{
 const clean=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
 const compact=s=>clean(s).replace(/[^A-Z0-9]/g,"");
 function create(names){return names.map(name=>({name,letters:[],errors:0,status:"open"}))}
 function guess(states,index,kind,value){
  const s=states[index];if(!s||s.status!=="open")return;
  if(kind==="skip"){s.status="lost";return}
  if(kind==="name"){if(compact(value)&&compact(value)===compact(s.name)){s.status="won";return}s.errors++}
  else if(kind==="letter"){
   const c=clean(value);if(!/^[A-Z]$/.test(c)||s.letters.includes(c))return;
   s.letters.push(c);if(!clean(s.name).includes(c))s.errors++;
   if([...compact(s.name)].every(x=>s.letters.includes(x))){s.status="won";return}
  }else return;
  if(s.errors>=6)s.status="lost";
 }
 function view(states){return states.map(s=>({letters:[...s.letters],errors:s.errors,status:s.status,
  pattern:[...clean(s.name)].map(c=>/[A-Z0-9]/.test(c)&&!s.letters.includes(c)&&s.status!=="won"?"_":c).join(""),
  name:s.status==="won"?s.name:null}));}
 function answers(states){return states.map(s=>s.status==="won"?s.name:"")}
 function done(states){return states.every(s=>s.status!=="open")}
 return {create,guess,view,answers,done};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=FootHang;

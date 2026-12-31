const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
let cleared=0;const els=new Map();
function make(){return {hidden:false,style:{},children:[],classList:{toggle(){}},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},addEventListener(){},setAttribute(){}}}
function get(id){if(!els.has(id))els.set(id,make());return els.get(id)}
const ctx=vm.createContext({document:{getElementById:get,querySelector:get,querySelectorAll:()=>[],createElement:make,createTextNode:s=>s,addEventListener(){}},window:{scrollTo(){}},localStorage:{getItem(){return null}},FootProfile:{name:"Test",title:"Esordiente",icon:"⚽",photo:"",award(){}},setInterval:()=>1,clearInterval:()=>cleared++,crypto:{randomUUID:()=>"test"}});
for(const f of ["quiz-settings.js","quiz-ui.js","questions.js","catalog.js","app.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
vm.runInContext('difficulty="hard";mode="ai";startLocal()',ctx);
assert.equal(vm.runInContext('local.qs.every(q=>q.level==="hard")',ctx),true);
assert.equal(vm.runInContext('phase',ctx),"play");
let before=cleared;
vm.runInContext('sendAnswer(current.a[0][0])',ctx);
assert.equal(vm.runInContext('phase',ctx),"reveal");assert(cleared>before);
assert.equal(vm.runInContext('local.players[0].score===current.a[0][1]',ctx),true);
console.log("Difficoltà e arresto del timer verificati.");

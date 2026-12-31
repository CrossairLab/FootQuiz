const assert=require("node:assert/strict"),{spawn}=require("node:child_process"),fs=require("node:fs"),path=require("node:path");
const db=path.join(__dirname,"data","test-account-"+process.pid+".sqlite");
let child;
async function start(){
  child=spawn(process.execPath,["server.js"],{env:{...process.env,PORT:"39148",FOOTQUIZ_DB:db}});
  await new Promise((resolve,reject)=>{child.stdout.once("data",resolve);child.once("error",reject);child.once("exit",c=>reject(Error("Server stopped: "+c)))});
}
async function stop(){if(!child||child.exitCode!==null)return;await new Promise(r=>{child.once("exit",r);child.kill()})}
async function call(route,body,cookie){
  let r=await fetch("http://127.0.0.1:39148/api/account/"+route,{method:body?"POST":"GET",headers:{...(body?{"Content-Type":"application/json"}:{}),...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});
  return {status:r.status,cookie:r.headers.get("set-cookie")?.split(";")[0],data:await r.json()};
}
(async()=>{
  try{
    await start();
    let profile={name:"Test",balance:100,earned:100,wins:1,awards:[]};
    let a=await call("register",{username:"test_player",password:"test-password",profile,predictions:{}});
    assert.equal(a.status,200);assert(a.cookie);
    let b=await call("save",{profile:{...profile,balance:200,earned:200},predictions:{},revision:0},a.cookie);
    assert.equal(b.status,200);
    await stop();await start();
    let c=await call("login",{username:"test_player",password:"test-password"});
    assert.equal(c.data.account.profile.balance,200);
    assert.equal((await call("me",null,c.cookie)).data.account.username,"test_player");
    assert.equal((await call("logout",{},c.cookie)).status,200);
    console.log("Account e gettoni persistono dopo il riavvio.");
  }finally{await stop();for(const f of [db,db+"-wal",db+"-shm"])if(fs.existsSync(f))fs.unlinkSync(f)}
})().catch(e=>{console.error(e);process.exitCode=1});

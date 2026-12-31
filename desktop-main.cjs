const {app,BrowserWindow,dialog}=require("electron");
const {spawn}=require("node:child_process");
const net=require("node:net"),http=require("node:http"),path=require("node:path");
app.setName("FootQuiz");
let server=null,window=null,quitting=false;
function freePort(){return new Promise((resolve,reject)=>{
  const s=net.createServer();s.once("error",reject);s.listen(0,"127.0.0.1",()=>{const p=s.address().port;s.close(()=>resolve(p))});
})}
function ready(port){return new Promise(resolve=>{
  let tries=0;function check(){
    const req=http.get("http://127.0.0.1:"+port+"/api/status",res=>{res.resume();resolve(res.statusCode===200)});
    req.setTimeout(800,()=>req.destroy());
    req.on("error",()=>{if(++tries>=80)resolve(false);else setTimeout(check,250)});
  }check();
})}
async function launch(){
  const remote=process.argv.find(a=>a.startsWith("--server="))?.slice(9);
  let address=remote;
  if(remote){
    const u=new URL(remote);if(!["http:","https:"].includes(u.protocol))throw Error("Indirizzo server non valido.");
  }else{
    const port=await freePort();
    const node=app.isPackaged?path.join(process.resourcesPath,"node.exe"):"node";
    server=spawn(node,[path.join(__dirname,"server.js")],{
      env:{...process.env,PORT:String(port),HOST:"127.0.0.1",FOOTQUIZ_DB:path.join(app.getPath("userData"),"footquiz.sqlite")},
      windowsHide:true,stdio:["ignore","pipe","pipe"]
    });
    let logs="";server.stdout.on("data",d=>logs+=d);server.stderr.on("data",d=>logs+=d);
    server.on("error",e=>{logs+=e.message});
    if(!(await ready(port))){throw Error("Il server locale non si è avviato. "+logs.slice(-800))}
    address="http://127.0.0.1:"+port;
    server.on("exit",()=>{if(!quitting){dialog.showErrorBox("FootQuiz","Il server locale si è arrestato.");app.quit()}});
  }
  window=new BrowserWindow({width:1280,height:850,minWidth:360,minHeight:520,title:"FootQuiz"});
  window.setMenu(null);await window.loadURL(address);
}
app.whenReady().then(launch).catch(e=>{dialog.showErrorBox("Avvio FootQuiz",e.message);app.quit()});
app.on("window-all-closed",()=>app.quit());
app.on("before-quit",()=>{quitting=true;if(server&&!server.killed)server.kill()});

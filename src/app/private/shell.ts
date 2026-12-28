// No app assets or credentials are served with the unlock page.
export function page(nonce: string, host: string) {
  return String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Private access</title>
<style>
*{box-sizing:border-box} [hidden]{display:none!important}
body{margin:0;color:#f4f5fa;background:#0b0e13;font:15px/1.5 system-ui,sans-serif}
main{min-height:100dvh;display:grid;place-items:center;padding:22px}
section{width:min(100%,360px);padding:32px;background:#13171e;border:1px solid #292f39;border-radius:18px}
h1{font-size:22px;margin:12px 0 4px;letter-spacing:-.6px} p{margin:0 0 24px;color:#aab4c2}
button{background:#eef1f7;color:#121720;font:inherit;font-weight:600;border:0;padding:11px 18px;border-radius:9px;cursor:pointer}
section button{width:100%}button:disabled{opacity:.6}button:focus-visible{outline:3px solid #ffac45;outline-offset:3px}
#unlock:not([hidden])~#open,#forget{background:none;color:#bdc7d5;margin-top:6px}
#forget{font-size:13px}body:has(aside:not([hidden])){height:100dvh;display:flex;flex-direction:column}
aside{display:flex;align-items:center;gap:8px;padding:5px 3%;min-height:48px;border-bottom:1px solid #252b34;flex-wrap:wrap}
aside,small{font-size:13px;color:#aab4c2}aside button{background:#222937;color:white;padding:9px 12px}
#state{margin-right:auto}#help{width:100%;padding-bottom:5px}#enroll{color:#ffbd6a}
iframe{display:block;width:100%;flex:1;min-height:0;border:0}
</style></head><body>
<main><section>
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffac45" stroke-width="1.8"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v3"/></svg>
<h1>Private access</h1>
<p id="hint" role="status">Choose your key file to sign in. On iPhone, use Choose File to browse Files.</p>
<input type="file" hidden id="file">
<button id="unlock" hidden>Sign in with passkey</button>
<button id="open">Choose access key</button>
<button id="forget" hidden>Forget this browser</button>
</section></main>
<aside hidden><small id="state" role="status"></small><button id="enroll" hidden>Set up passkey</button><button id="lock">Lock</button><small id="help" role="status" hidden></small></aside>
<iframe hidden sandbox="allow-scripts" title="Private workspace"></iframe>
<script nonce="${nonce}">
"use strict";
const $=s=>document.querySelector(s), frame=$("iframe"), file=$("#file");
const enc=new TextEncoder(), dec=new TextDecoder(), subtle=crypto.subtle;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const now=()=>Math.floor(Date.now()/1000);
const nonce=document.currentScript.nonce;
let peer, role, setup, registration;
const vault="private.mobile.v1";
function clearSetup(){
  setup?.fill(0);
  setup=registration=null;
  $("#enroll").hidden=true;
}
let keys, port, sid, started, lastSeen, lastResponse, latest, pending, view="", stopped=false;
let selecting=true, fallback="", shown="", statusText="Private session";
const checked=new Set();
// The first response may be an archive. Try each available view once,
// without replacing a manual selection or treating a missing update as live.
function selectSnapshot(s){
  if(!s?.study||!Array.isArray(s.studies))return true;
  if(view&&s.study!==view)return false;
  const data=s.data;
  const closed=["finished","caught_up","stopped","incomplete"].includes(data?.status);
  const fresh=!closed&&["running","waiting","unchanged"].includes(data?.status)
    && Math.abs(now()-data.heartbeat)<12;
  statusText=!data?"Connected · Data unavailable":closed?"Finished · Final results":
    !fresh?"Connected · Delayed data":"Private session";
  if(selecting&&!fresh){
    checked.add(s.study);
    if(data&&!fallback)fallback=s.study;
    const next=s.studies.find(name=>!checked.has(name));
    if(next){
      view=next;
      statusText="Checking for a live view…";
      if(shown)return false;
    }else{
      selecting=false;
      view=fallback||s.studies[0];
      if(view!==s.study){
        statusText=fallback?"Loading last results…":"Connected · Data unavailable";
        return false;
      }
    }
  }else{
    selecting=false;
    view=s.study;
  }
  shown=s.study;
  return true;
}
function lock(){
  stopped=true;
  keys=null;clearSetup();
  port?.close();
  frame.remove();
  location.replace("/private");
}
$("#lock").onclick=lock;
addEventListener("pagehide",()=>{stopped=true;keys=null;clearSetup();frame.remove();port?.close()});
addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
function saved(){
  try {return JSON.parse(localStorage.getItem(vault))}catch{return null}
}
if(saved()){
  $("#unlock").hidden=$("#forget").hidden=false;
  $("#hint").textContent="Use your passkey to unlock this browser.";
}
$("#forget").onclick=()=>{
  if(confirm("Remove the encrypted key from this browser? You will need your file to set it up again.")){
    localStorage.removeItem(vault);location.reload();
  }
};
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const rp=location.hostname;
const aad=id=>enc.encode("private.mobile.v1:"+rp+":"+id);
function wrapKey(secret){
  if(!secret)throw Error("Passkey encryption unavailable");
  return subtle.importKey("raw",secret,"AES-GCM",false,["decrypt","encrypt"]);
}
async function usePasskey(item){
  const auth=await navigator.credentials.get({publicKey:{
    challenge:random(32),rpId:rp,userVerification:"required",timeout:60000,
    allowCredentials:[{type:"public-key",id:bytes(item.id)}],
    extensions:{prf:{eval:{first:bytes(item.salt)}}}
  }});
  if(!auth||b64(auth.rawId)!==item.id)throw Error();
  return wrapKey(auth.getClientExtensionResults().prf?.results?.first);
}
$("#enroll").onclick=async()=>{
  if(!setup||!port||stopped)return;
  const btn=$("#enroll"),help=$("#help");
  btn.disabled=true;help.hidden=false;
  help.textContent="Approve your passkey to protect the key in this browser.";
  try{
    let wrapping;
    if(!registration){
      const salt=random(32);
      const cred=await navigator.credentials.create({publicKey:{
        challenge:random(32),rp:{id:rp,name:"Sharvini"},
        user:{id:random(32),name:"Private access",displayName:"Private access"},
        pubKeyCredParams:[{type:"public-key",alg:-7}],
        authenticatorSelection:{authenticatorAttachment:"platform",residentKey:"required",userVerification:"required"},
        extensions:{prf:{eval:{first:salt}}},attestation:"none",timeout:60000
      }});
      const prf=cred.getClientExtensionResults().prf;
      if(!prf?.enabled&&!prf?.results?.first)throw Error();
      registration={id:b64(cred.rawId),salt:b64(salt)};
      if(!prf.results?.first){
        btn.textContent="Finish setup";
        help.textContent="Tap Finish setup to confirm your passkey.";
        return;
      }
      wrapping=await wrapKey(prf.results.first);
    }else{
      wrapping=await usePasskey(registration);
    }
    if(!setup||stopped)return;
    const iv=random(12);
    const box=await subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(registration.id)},wrapping,setup);
    if(!setup||stopped)return;
    localStorage.setItem(vault,JSON.stringify({...registration,iv:b64(iv),box:b64(box)}));
    clearSetup();
    help.textContent="Passkey ready. Lock and sign in again to check it before removing the file from your phone.";
  }catch{
    help.textContent="Setup didn’t finish. Use a passkey provider that supports encryption or sign in with the file.";
  }finally{btn.disabled=false}
};
function busy(value){
  for(const id of ["#open","#unlock","#forget"])$(id).disabled=value;
}
function failed(message){
  keys=null;clearSetup();busy(false);$("#hint").textContent=message;
}
$("#unlock").onclick=async()=>{
  busy(true);
  try{
    const item=saved();
    const wrapping=await usePasskey(item);
    const raw=await subtle.decrypt({name:"AES-GCM",iv:bytes(item.iv),additionalData:aad(item.id)},wrapping,bytes(item.box));
    await login(new Uint8Array(raw),false);
  }catch{
    failed("Couldn’t unlock this browser. Try again or choose your access key.");
  }
};
$("#open").onclick=()=>file.click();
file.onchange=async()=>{
  const f=file.files[0]; file.value="";
  if(!f)return;
  busy(true);
  try{
    if(f.size>1024)throw Error();
    await login(new Uint8Array(await f.arrayBuffer()),true);
  }catch{
    failed("Can’t open this key. Check the file and use an up-to-date browser.");
  }
};
async function login(raw,fromFile){
  try{
    const k=JSON.parse(dec.decode(raw));
    if(k.server!=="${host}")throw Error();
    role=k.role==="m"?"m":"c";
    peer=await subtle.importKey("spki",bytes(k.server),"Ed25519",false,["verify"]);
    keys={
      sign:await subtle.importKey("pkcs8",bytes(k.sign),"Ed25519",false,["sign"]),
      tx:await subtle.importKey("raw",bytes(k.send),"AES-GCM",false,["encrypt"]),
      rx:await subtle.importKey("raw",bytes(k.receive),"AES-GCM",false,["decrypt"])
    };
    if(fromFile&&role==="m"&&window.PublicKeyCredential&&navigator.credentials?.create)setup=raw.slice();
    sid=crypto.randomUUID();
    started=lastSeen=now(); lastResponse=0; latest=0;
    $("#hint").textContent="Verifying access… This can take up to 30 seconds.";
    void poll();
  }finally{raw.fill(0)}
}
async function seal(request){
  const header="s1."+role+"."+now()+".";
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const body=await subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(header)},keys.tx,enc.encode(JSON.stringify(request)));
  const message=header+b64(iv)+b64(body);
  return message+"."+b64(await subtle.sign("Ed25519",keys.sign,enc.encode(message)));
}
async function receive(wire){
  const [v,sender,time,body,sig,extra]=wire.split(".");
  if(v!=="s1"||sender!==(role==="m"?"p":"h")||extra!==undefined||!(Math.abs(now()-Number(time))<25))return;
  const header="s1."+sender+"."+time+".";
  if(!await subtle.verify("Ed25519",peer,bytes(sig),enc.encode(header+body)))return;
  const data=bytes(body);
  const compressed=await subtle.decrypt({name:"AES-GCM",iv:data.slice(0,12),additionalData:enc.encode(header)},keys.rx,data.slice(12));
  const json=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
  if(stopped||json.sid!==sid||!(json.serial>latest))return;
  latest=json.serial;
  lastResponse=Number(time);
  if(!port&&json.ui){
    const channel=new MessageChannel();
    port=channel.port1;
    port.onmessage=({data})=>{
      if(data.kind==="activity")lastSeen=now();
      if(data.kind==="view"&&typeof data.view==="string"){
        selecting=false;
        view=data.view;
        statusText="Loading view…";
      }
      if(data.kind==="lock")lock();
      if(data.kind==="request"&&!pending&&now()-lastResponse<9){
        const action=(actions||[]).find(a=>a.id===data.id);
        if(action&&confirm(action.confirm)){
          pending={id:crypto.randomUUID(),op:action.id,token:action.token,ts:now()};
          lastSeen=now();
          port.postMessage({progress:"Waiting for confirmation…"});
        }
      }
    };
    frame.onload=()=>{frame.onload=null;frame.contentWindow.postMessage("connect","*",[channel.port2])};
    frame.srcdoc=json.ui.replaceAll("__PAGE_NONCE__",nonce);
    $("main").remove(); frame.hidden=false; $("aside").hidden=false;
    $("#enroll").hidden=!setup;
    setTimeout(clearSetup,180000);
  }
  actions=json.actions;
  if(pending&&json.ack?.id===pending.id){
    pending=null;
    port?.postMessage({progress:json.ack.message,done:true});
  }
  if(port&&json.data&&selectSnapshot(json.data.snapshot)){
    port.postMessage({payload:json.data,age:Math.max(0,Date.now()/1000-json.data.when)});
  }
}
let actions;
async function poll(){
  if(stopped||!keys)return;
  if(now()-lastSeen>900||now()-started>3600)return lock();
  if(pending&&now()-pending.ts>15){
    pending=null;
    port?.postMessage({progress:"No confirmation. Check current status.",done:true});
  }
  if(!document.hidden||!port||pending){
    try{
      const message=await seal({sid,view,open:!port,request:pending||null});
      const res=await fetch("/private",{method:"POST",body:message,headers:{"Content-Type":"application/octet-stream"},
        credentials:"omit",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(6000)});
      if(res.status===200)await receive(await res.text());
      if(!port&&res.status===404)throw Error("denied");
    }catch(err){
      if(!port&&err.message==="denied"){
        failed("Access denied.");return;
      }
    }
  }
  if(!port&&now()-started>45){
    failed("No response. Try again later.");return;
  }
  $("#state").textContent=now()-lastResponse>9?"Reconnecting…":statusText;
  setTimeout(poll,port&&!pending?2200:1300);
}
</script></body></html>`
}

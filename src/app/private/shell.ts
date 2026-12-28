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
#open{width:100%}button:disabled{opacity:.6}button:focus-visible{outline:3px solid #ffac45;outline-offset:3px}
aside{display:flex;align-items:center;justify-content:space-between;padding:4px 3%;height:42px;border-bottom:1px solid #252b34}
aside,small{font-size:13px;color:#aab4c2}#lock{background:#222937;color:white;padding:5px 16px}
iframe{display:block;width:100%;height:calc(100dvh - 42px);border:0}
</style></head><body>
<main><section>
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffac45" stroke-width="1.8"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v3"/></svg>
<h1>Private access</h1>
<p id="hint" role="status">Choose your key file to sign in.</p>
<input type="file" hidden id="file" accept=".key">
<button id="open">Choose access key</button>
</section></main>
<aside hidden><small id="state" role="status"></small><button id="lock">Lock</button></aside>
<iframe hidden sandbox="allow-scripts" title="Private workspace"></iframe>
<script nonce="${nonce}">
"use strict";
const $=s=>document.querySelector(s), frame=$("iframe"), file=$("#file");
const enc=new TextEncoder(), dec=new TextDecoder(), subtle=crypto.subtle;
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const now=()=>Math.floor(Date.now()/1000);
const nonce=document.currentScript.nonce;
const peer=subtle.importKey("spki",bytes("${host}"),"Ed25519",false,["verify"]);
let keys, port, sid, started, lastSeen, lastResponse, latest, pending, view="", stopped=false;
function lock(){
  stopped=true;
  keys=null;
  port?.close();
  frame.remove();
  location.replace("/private");
}
$("#lock").onclick=lock;
addEventListener("pagehide",()=>{stopped=true;keys=null;frame.remove();port?.close()});
addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
$("#open").onclick=()=>file.click();
file.onchange=async()=>{
  const f=file.files[0]; file.value="";
  if(!f)return;
  $("#open").disabled=true;
  try{
    if(f.size>1024)throw Error();
    const k=JSON.parse(await f.text());
    if(k.server!=="${host}")throw Error();
    keys={
      sign:await subtle.importKey("pkcs8",bytes(k.sign),"Ed25519",false,["sign"]),
      tx:await subtle.importKey("raw",bytes(k.send),"AES-GCM",false,["encrypt"]),
      rx:await subtle.importKey("raw",bytes(k.receive),"AES-GCM",false,["decrypt"])
    };
    sid=crypto.randomUUID();
    started=lastSeen=now(); lastResponse=0; latest=0;
    $("#hint").textContent="Verifying access… This can take up to 30 seconds.";
    await poll();
  }catch{
    keys=null;
    $("#hint").textContent="Access unavailable. Check your key and browser.";
    $("#open").disabled=false;
  }
};
async function seal(request){
  const header="s1.c."+now()+".";
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const body=await subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(header)},keys.tx,enc.encode(JSON.stringify(request)));
  const message=header+b64(iv)+b64(body);
  return message+"."+b64(await subtle.sign("Ed25519",keys.sign,enc.encode(message)));
}
async function receive(wire){
  const [v,role,time,body,sig,extra]=wire.split(".");
  if(v!=="s1"||role!=="h"||extra!==undefined||!(Math.abs(now()-Number(time))<25))return;
  const header="s1.h."+time+".";
  if(!await subtle.verify("Ed25519",await peer,bytes(sig),enc.encode(header+body)))return;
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
      if(data.kind==="view"&&typeof data.view==="string")view=data.view;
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
  }
  actions=json.actions;
  if(pending&&json.ack?.id===pending.id){
    pending=null;
    port?.postMessage({progress:json.ack.message,done:true});
  }
  if(json.data)port?.postMessage({payload:json.data,age:Math.max(0,Date.now()/1000-json.data.when)});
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
        keys=null;$("#hint").textContent="Access denied.";$("#open").disabled=false;return;
      }
    }
  }
  if(!port&&now()-started>45){
    keys=null;$("#hint").textContent="No response. Try again later.";$("#open").disabled=false;return;
  }
  $("#state").textContent=now()-lastResponse>9?"Reconnecting…":"Private session";
  setTimeout(poll,port&&!pending?2200:1300);
}
</script></body></html>`
}

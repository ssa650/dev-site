import test from "node:test";
import assert from "node:assert/strict";
import {request} from "node:http";
import {runInNewContext} from "node:vm";
import {generateKeyPairSync, sign} from "node:crypto";

// Exercise the built Next.js HTTP boundary. No deployment credentials needed.
const port = process.env.PRIVATE_TEST_PORT;
const host = "www.sharvini.dev";
const call = (body, origin = "https://"+host, domain = host) => new Promise((resolve, reject) => {
  const req = request({
    host:"127.0.0.1", port, path:"/private", method:body ? "POST" : "GET",
    headers: {Host:domain, Origin:origin, "Content-Type":"application/octet-stream"},
  }, res=>{
    const bytes=[];
    res.on("data", b=>bytes.push(b));
    res.on("end", ()=>resolve({code:res.statusCode,headers:res.headers,body:Buffer.concat(bytes).toString()}));
  });
  req.on("error",reject);
  req.end(body);
});

test("Private shell serves only on the canonical domain with no caching or framing", {skip:!port}, async ()=>{
  const a=await call(), b=await call();
  assert.equal(a.code,200);
  assert.match(a.body,/Choose access key/);
  assert.match(a.body,/Sign in with passkey/);
  assert.match(a.body,/type="file" hidden id="file">/);
  assert.doesNotMatch(a.body,/accept="\.key"/);
  assert.match(a.headers["cache-control"],/no-store/);
  assert.match(a.headers["content-security-policy"],/frame-ancestors 'none'/);
  assert.notEqual(a.headers["content-security-policy"], b.headers["content-security-policy"]);
  assert.equal((await call(null,"","preview.example")).code,404);
});

test("Reject unsigned, wrong-key and cross-origin requests without returning data", {skip:!port},async ()=>{
  const {privateKey}=generateKeyPairSync("ed25519");
  assert.equal((await call("unsigned")).code,404);
  for(const role of ["c","m","p","h","other"]){
    const packet="s1."+role+"."+Math.floor(Date.now()/1000)+"."+Buffer.alloc(70).toString("base64");
    const signed=packet+"."+sign(null, Buffer.from(packet), privateKey).toString("base64");
    for(const r of [await call(signed),await call(signed,"https://example.com")]){
      assert.equal(r.code,404);
      assert.equal(r.body,"");
    }
  }
});

test("A new session prefers fresh data, but a manual view stays selected", {skip:!port},async ()=>{
  const {body}=await call();
  const start=body.indexOf("let selecting=");
  const end=body.indexOf("function lock()",start);
  assert.ok(start>0 && end>start);
  const session=()=>runInNewContext(body.slice(start,end)+`
    ({receive:selectSnapshot,current:()=>view,label:()=>statusText,
      choose:name=>{selecting=false;view=name}})`,{view:"",now:()=>100});
  const frame=(study,data)=>({study,studies:["A","B","C"],data});
  const done=frame("A",{status:"finished",heartbeat:25});
  const live=frame("C",{status:"running",heartbeat:99});
  const picker=session();
  assert.ok(picker.receive(done));
  assert.equal(picker.current(),"B");
  assert.equal(picker.receive(done),false);
  assert.equal(picker.receive(frame("B",null)),false);
  assert.equal(picker.current(),"C");
  assert.ok(picker.receive(live));
  picker.choose("A");
  assert.equal(picker.receive(live),false);
  assert.ok(picker.receive(done));
  assert.equal(picker.current(),"A");
  assert.match(picker.label(),/Finished/);
  const offline=session();
  offline.receive(done);
  offline.receive(frame("B",{status:"running",heartbeat:20}));
  offline.receive(frame("C",null));
  assert.equal(offline.current(),"A");
  assert.ok(offline.receive(done));
  assert.match(offline.label(),/Finished/);
  const empty=session();
  for(const name of ["A","B","C","A"])empty.receive(frame(name,null));
  assert.equal(empty.current(),"A");
  assert.match(empty.label(),/unavailable/);
});

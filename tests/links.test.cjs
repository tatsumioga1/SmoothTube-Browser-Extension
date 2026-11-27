const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync("url.js","utf8"), handler=fs.readFileSync("link-handler.js","utf8");
const ID="dQw4w9WgXcQ";
const box={URL};vm.createContext(box);vm.runInContext(src,box);const p=box.SmoothTubeLinks;
for(const u of ["https://www.youtube.com/watch?v="+ID,"https://youtu.be/"+ID+"?t=10","https://m.youtube.com/shorts/"+ID,"https://youtube.com/live/"+ID,"http://www.youtube.com/embed/"+ID])test("accept "+u,()=>assert.equal(p.parseVideo(u),ID));
for(const u of ["https://music.youtube.com/watch?v="+ID,"https://youtube.com.evil.test/watch?v="+ID,"https://foo.youtube.com/watch?v="+ID,"ftp://www.youtube.com/watch?v="+ID,"https://user:pass@www.youtube.com/watch?v="+ID,"https://www.youtube.com:8443/watch?v="+ID,"https://youtu.be/"+ID+"/extra","https://www.youtube.com/watch?v=x","https://www.youtube.com/watch?v="+ID+"&v="+ID,"https://www.youtube.com/channel/"+ID,"javascript:alert(1)","https://www.youtube.com/shorts/"+ID+"/extra","https://youtu.be/%2F"+ID,"https://www.youtube.com/watch?v=aaaaaaaaaaa%0A"])test("reject "+u,()=>assert.equal(p.parseVideo(u),null));
test("canonical handoff strips tracking",()=>assert.equal(p.appUrl(p.parseVideo("https://youtu.be/"+ID+"?si=secret&t=30")),"smoothtube://watch?v="+ID));
test("reject malicious launch hashes",()=>assert.equal(p.appUrl(ID+"?url=evil"),null));
function harness(){
  let click,change,resolve;class Anchor{constructor(){this.href="https://youtu.be/"+ID;this.target="";}hasAttribute(){return false;}}
  function el(){return {style:{},append(){},addEventListener(){},attachShadow(){return el()},remove(){}}}
  const b={URL,HTMLAnchorElement:Anchor,location:{href:"https://example.test"},chrome:{storage:{local:{get:()=>new Promise(r=>resolve=r)},onChanged:{addListener:f=>change=f}}},document:{createElement:el,documentElement:{append(){}},addEventListener:(n,f)=>click=f}};
  vm.createContext(b);vm.runInContext(src,b);vm.runInContext(handler,b);
  function simulate(overrides={},anchor=new Anchor()){b.location.href="https://example.test";let prevented=false;click({isTrusted:true,button:0,defaultPrevented:false,composedPath:()=>[anchor],preventDefault(){prevented=true},stopImmediatePropagation(){},...overrides});return {prevented,url:b.location.href};}
  return {simulate,change,resolve,Anchor};
}
test("fail open before initialization and when disabled",async()=>{const h=harness();assert.equal(h.simulate().prevented,false);h.resolve({autoEnabled:false});await new Promise(setImmediate);assert.equal(h.simulate().prevented,false)});
test("storage change wins over stale initialization",async()=>{const h=harness();h.change({autoEnabled:{newValue:false}},"local");h.resolve({autoEnabled:true});await new Promise(setImmediate);assert.equal(h.simulate().prevented,false)});
test("only genuine unmodified normal same-tab click",async()=>{const h=harness();h.resolve({autoEnabled:true});await new Promise(setImmediate);assert.equal(h.simulate().url,"smoothtube://watch?v="+ID);for(const o of [{isTrusted:false},{ctrlKey:true},{shiftKey:true},{altKey:true},{metaKey:true},{button:1},{defaultPrevented:true}])assert.equal(h.simulate(o).prevented,false);const a=new h.Anchor();a.target="_blank";assert.equal(h.simulate({},a).prevented,false);a.target="";a.hasAttribute=()=>true;assert.equal(h.simulate({},a).prevented,false);h.change({autoEnabled:{newValue:false}},"local");assert.equal(h.simulate().prevented,false)});

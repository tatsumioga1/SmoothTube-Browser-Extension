"use strict";
const api=globalThis.browser||chrome;
const auto=document.getElementById("auto"),open=document.getElementById("open"),status=document.getElementById("status");
const origins=["https://*/*","http://*/*"];
let currentId=null;
async function init(){
  try {
    const [settings,allowed,tabs]=await Promise.all([api.storage.local.get("autoEnabled"),api.permissions.contains({origins}),api.tabs.query({active:true,currentWindow:true})]);
    auto.checked=settings.autoEnabled===true && allowed;
    auto.disabled=false;
    currentId=SmoothTubeLinks.parseVideo(tabs[0]?.url);
    open.disabled=!currentId;
  }catch{status.textContent="Could not load settings. Reopen the extension to try again.";}
}
open.addEventListener("click",async()=>{
  if(!currentId)return;
  try{await api.tabs.create({url:api.runtime.getURL("open.html")+"#"+currentId});window.close();}
  catch{status.textContent="Could not open the launch page.";}
});
auto.addEventListener("change",async()=>{
  const wanted=auto.checked;auto.disabled=true;
  try{
    if(wanted){
      const granted=await api.permissions.request({origins});
      if(!granted){auto.checked=false;status.textContent="Website access was not granted. Manual mode is still available.";return;}
      await api.storage.local.set({autoEnabled:true});
      status.textContent="Automatic mode enabled. Reload existing pages.";
    }else{
      await api.storage.local.set({autoEnabled:false});
      await api.permissions.remove({origins});
      status.textContent="Automatic mode disabled.";
    }
  }catch{
    status.textContent="Could not change the setting. Check browser extension permissions.";
    try{const settings=await api.storage.local.get("autoEnabled");auto.checked=settings.autoEnabled===true && await api.permissions.contains({origins});}catch{auto.checked=false;}
  }finally{auto.disabled=false;}
});
void init();

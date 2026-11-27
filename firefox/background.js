"use strict";
const api = globalThis.browser || chrome;
const origins = ["https://*/*","http://*/*"];
const scriptId = "smoothtube-auto";
const menuId = "smoothtube-open-link";
async function reconcile() {
  const {autoEnabled = false} = await api.storage.local.get("autoEnabled");
  const allowed = autoEnabled === true && await api.permissions.contains({origins});
  const registered = await api.scripting.getRegisteredContentScripts({ids:[scriptId]});
  if (allowed && !registered.length) {
    await api.scripting.registerContentScripts([{id:scriptId,matches:origins,
      js:["url.js","link-handler.js"],runAt:"document_idle",allFrames:false,persistAcrossSessions:true}]);
  } else if (!allowed && registered.length) {
    await api.scripting.unregisterContentScripts({ids:[scriptId]});
  }
}
let pending = Promise.resolve();
function queueReconcile() {
  pending = pending.catch(()=>{}).then(reconcile);
  return pending;
}
function refresh() { void queueReconcile().catch(e=>console.warn("SmoothTube permission sync",e)); }
api.runtime.onInstalled.addListener(async () => {
  try {
    await api.contextMenus.removeAll();
    api.contextMenus.create({id:menuId,title:"Open link in SmoothTube",contexts:["link"],
      targetUrlPatterns:["*://youtube.com/*","*://www.youtube.com/*","*://m.youtube.com/*","*://youtu.be/*"]});
  } catch(e) { console.warn("SmoothTube menu",e); }
  refresh();
});
api.runtime.onStartup.addListener(refresh);
api.permissions.onAdded.addListener(refresh);
api.permissions.onRemoved.addListener(() => {
  void api.permissions.contains({origins}).then(ok=>{
    if (!ok) return api.storage.local.set({autoEnabled:false});
  }).then(refresh).catch(e=>console.warn("SmoothTube permission removal",e));
});
api.storage.onChanged.addListener((changes,area)=>{
  if(area==="local" && changes.autoEnabled) refresh();
});
api.contextMenus.onClicked.addListener((info)=>{
  if(info.menuItemId!==menuId) return;
  const id=SmoothTubeLinks.parseVideo(info.linkUrl);
  if(id) void api.tabs.create({url:api.runtime.getURL("open.html")+"#"+id}).catch(e=>console.warn("SmoothTube open",e));
});
refresh();

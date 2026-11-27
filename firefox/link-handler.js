(() => {
  "use strict";
  if (globalThis.__smoothTubeAutoInitialized) return;
  globalThis.__smoothTubeAutoInitialized = true;
  const api = globalThis.browser || chrome;
  let enabled = false, changed = false, fallbackHost = null;
  api.storage.onChanged.addListener((changes,area)=>{
    if(area==="local" && changes.autoEnabled) {
      changed=true; enabled=changes.autoEnabled.newValue===true;
    }
  });
  void api.storage.local.get("autoEnabled").then(r=>{
    if(!changed) enabled=r.autoEnabled===true;
  }).catch(()=>{enabled=false;});
  document.addEventListener("click",event=>{
    if(!enabled || !event.isTrusted || event.defaultPrevented || event.button!==0 ||
       event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const a=event.composedPath().find(x=>x instanceof HTMLAnchorElement);
    if(!a || !a.href || a.hasAttribute("download") ||
       (a.target && a.target.toLowerCase()!=="_self")) return;
    const id=SmoothTubeLinks.parseVideo(a.href);
    if(!id) return;
    // A persistent on-page fallback is available if the browser declines external launch.
    // Do not guess whether the native app opened; browsers expose no reliable result.
    try {
      if(fallbackHost) fallbackHost.remove();
      const host=document.createElement("div"); fallbackHost=host;
      host.style.cssText="position:fixed;right:16px;bottom:16px;z-index:2147483647";
      const shadow=host.attachShadow({mode:"closed"});
      const panel=document.createElement("div");
      panel.style.cssText="background:#20242b;color:#fff;padding:14px;border-radius:8px;box-shadow:0 3px 18px #0008;font:14px system-ui;max-width:300px";
      const note=document.createElement("p");
      note.textContent="Opening SmoothTube. If it doesn't open, continue in YouTube.";
      note.style.margin="0 0 10px";
      const fallback=document.createElement("a");
      fallback.href=a.href; fallback.textContent="Continue in YouTube";
      fallback.style.cssText="color:#a6d0ff;text-decoration:underline;margin-right:12px";
      fallback.addEventListener("click",()=>host.remove());
      const close=document.createElement("button"); close.type="button";close.textContent="Dismiss";
      close.addEventListener("click",()=>host.remove());
      panel.append(note,fallback,close);shadow.append(panel);document.documentElement.append(host);
      event.preventDefault();event.stopImmediatePropagation();
      location.href=SmoothTubeLinks.appUrl(id);
    } catch { /* If setup fails before preventDefault, normal navigation remains intact. */ }
  },true);
})();

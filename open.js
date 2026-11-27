"use strict";
const id=location.hash.slice(1);
const appUrl=SmoothTubeLinks.appUrl(id),browserUrl=SmoothTubeLinks.browserUrl(id);
if(appUrl&&browserUrl){
  const app=document.getElementById("app"),web=document.getElementById("web");
  app.href=appUrl; app.hidden=false;web.href=browserUrl;web.hidden=false;
}else document.getElementById("message").textContent="This is not a supported YouTube video link.";

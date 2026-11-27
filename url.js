/* Shared URL boundary. No browsing data leaves the extension except the selected video ID to the local app. */
(() => {
  "use strict";
  const isVideoId = id => typeof id === "string" && id.length === 11 && /^[A-Za-z0-9_-]{11}$/.test(id);
  const hosts = new Set(["youtube.com","www.youtube.com","m.youtube.com","youtu.be"]);
  function parseVideo(raw) {
    if (typeof raw !== "string" || raw.length > 8192) return null;
    try {
      const u = new URL(raw);
      if (!["https:","http:"].includes(u.protocol) || !hosts.has(u.hostname) ||
          u.username || u.password || u.port) return null;
      let id;
      if (u.hostname === "youtu.be") {
        id = /^\/([A-Za-z0-9_-]{11})\/?$/.exec(u.pathname)?.[1];
      } else if (u.pathname === "/watch" || u.pathname === "/watch/") {
        const ids = u.searchParams.getAll("v");
        if (ids.length !== 1) return null;
        id = ids[0];
      } else {
        id = /^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})\/?$/.exec(u.pathname)?.[1];
      }
      return isVideoId(id) ? id : null;
    } catch { return null; }
  }
  function browserUrl(id) {
    return isVideoId(id) ? "https://www.youtube.com/watch?v=" + id : null;
  }
  function appUrl(id) {
    return isVideoId(id) ? "smoothtube://watch?v=" + id : null;
  }
  globalThis.SmoothTubeLinks = Object.freeze({parseVideo,browserUrl,appUrl});
})();

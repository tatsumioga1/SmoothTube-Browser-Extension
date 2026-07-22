let smoothTubeEnabled = true;

chrome.storage.local.get({ enabled: true }, result => {
  smoothTubeEnabled = result.enabled;
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.enabled) {
    smoothTubeEnabled = changes.enabled.newValue;
  }
});

function isYouTubeVideoUrl(rawUrl) {
  try {
    const url = new URL(rawUrl, location.href);
    const host = url.hostname.toLowerCase();

    if (host === "youtu.be" || host.endsWith(".youtu.be")) {
      return url.pathname.split("/").filter(Boolean).length > 0;
    }

    if (host === "music.youtube.com" || host.endsWith(".music.youtube.com")) {
      return false;
    }

    if (host !== "youtube.com" && !host.endsWith(".youtube.com")) {
      return false;
    }

    if (url.pathname === "/watch") {
      return Boolean(url.searchParams.get("v"));
    }

    return /^\/(shorts|live)\/[^/]+/i.test(url.pathname);
  } catch {
    return false;
  }
}

function getLinkFromEvent(event) {
  for (const item of event.composedPath()) {
    if (item instanceof HTMLAnchorElement && item.href) {
      return item.href;
    }
  }

  return "";
}

document.addEventListener("click", event => {
  if (!smoothTubeEnabled || event.defaultPrevented || event.button !== 0) {
    return;
  }

  const youtubeUrl = getLinkFromEvent(event);

  if (!isYouTubeVideoUrl(youtubeUrl)) {
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();
  location.href = `smoothtube://open?url=${encodeURIComponent(youtubeUrl)}`;
}, true);

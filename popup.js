const enabledSwitch = document.getElementById("enabled");

chrome.storage.local.get({ enabled: true }, result => {
  enabledSwitch.checked = result.enabled;
});

enabledSwitch.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: enabledSwitch.checked });
});

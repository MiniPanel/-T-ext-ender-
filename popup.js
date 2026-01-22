const toggle = document.getElementById("toggle");

chrome.storage.sync.get("enabled", data => {
  toggle.checked = data.enabled ?? true;
});

toggle.onchange = () => {
  chrome.storage.sync.set({ enabled: toggle.checked });
};

document.getElementById("edit").onclick = () => {
  chrome.runtime.openOptionsPage();
};

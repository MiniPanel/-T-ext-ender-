let sites = {};
let currentSite = null;

const siteList = document.getElementById("site-list");
const rulesView = document.getElementById("rules-view");
const rulesDiv = document.getElementById("rules");
const currentSiteTitle = document.getElementById("current-site");

chrome.storage.sync.get("sites", data => {
  sites = data. sites || {};
  renderSites();
});

function renderSites() {
  siteList.innerHTML = "";
  Object.keys(sites).forEach(site => {
    const siteItem = document.createElement("div");
    siteItem.className = "site-item";
    siteItem.style.display = "flex";
    siteItem.style.alignItems = "center";
    siteItem.style.justifyContent = "space-between";
    siteItem.style.backgroundColor = "#f5f7fa";
    siteItem. style.padding = "20px";
    siteItem. style.margin = "12px 0";
    siteItem.style.borderRadius = "8px";
    siteItem.style.borderLeft = "4px solid #667eea";
    siteItem.style.cursor = "pointer";
    siteItem.style.transition = "all 0.3s ease";
    
    const nameDiv = document.createElement("div");
    nameDiv.className = "site-item-name";
    nameDiv. textContent = site;
    nameDiv.style.fontSize = "16px";
    nameDiv.style.fontWeight = "600";
    nameDiv.style. color = "#333";
    nameDiv.style.flex = "1";
    nameDiv.style.cursor = "pointer";
    nameDiv.onclick = () => openSite(site);
    
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "site-item-delete";
    deleteBtn.textContent = "🗑️";
    deleteBtn.title = "Delete this website";
    deleteBtn.style. background = "none";
    deleteBtn.style.border = "none";
    deleteBtn.style.cursor = "pointer";
    deleteBtn.style.fontSize = "12px";
    deleteBtn.style. color = "#EF4765";
    deleteBtn.style. padding = "4px 6px";
    deleteBtn.style.marginLeft = "12px";
    deleteBtn.style.borderRadius = "4px";
    deleteBtn.style.transition = "all 0.2s ease";
    
    deleteBtn.onmouseover = () => {
      deleteBtn.style.backgroundColor = "rgba(239, 71, 101, 0.15)";
      deleteBtn.style.transform = "scale(1.2)";
    };
    
    deleteBtn.onmouseout = () => {
      deleteBtn.style.backgroundColor = "transparent";
      deleteBtn.style. transform = "scale(1)";
    };
    
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      if (confirm(`Delete "${site}" and all its rules?`)) {
        delete sites[site];
        chrome.storage.sync.set({ sites }, renderSites);
      }
    };
    
    siteItem.appendChild(nameDiv);
    siteItem.appendChild(deleteBtn);
    siteList.appendChild(siteItem);
  });
}

document.getElementById("add-site").onclick = () => {
  const site = document.getElementById("new-site").value. trim();
  if (!site) return;
  sites[site] = sites[site] || [];
  document.getElementById("new-site").value = "";
  chrome.storage.sync.set({ sites }, renderSites);
};

function openSite(site) {
  currentSite = site;
  rulesDiv.innerHTML = "";
  currentSiteTitle.textContent = site;
  (sites[site] || []).forEach(addRuleRow);
  rulesView.classList.add("active");
  document.getElementById("sites-view").classList.add("hidden");
}

function addRuleRow(rule = {}) {
  const div = document.createElement("div");
  div.innerHTML = `
    <input placeholder="Shortcut" value="${rule.shortcut || ""}">
    <textarea placeholder="Expanded text">${rule.text || ""}</textarea>
    <hr>
  `;
  rulesDiv.appendChild(div);
}

document.getElementById("add-rule").onclick = () => addRuleRow();

document.getElementById("save-rules").onclick = () => {
  sites[currentSite] = [... rulesDiv.children]. map(d => ({
    shortcut: d.children[0].value. trim(),
    text: d.children[1].value
  })).filter(r => r.shortcut && r.text);

  chrome.storage.sync.set({ sites }, () => alert("Saved"));
};

document.getElementById("back").onclick = () => {
  rulesView.classList.remove("active");
  document.getElementById("sites-view").classList.remove("hidden");
};

document.getElementById("export-json").onclick = () => {
  const blob = new Blob(
    [JSON.stringify({ sites }, null, 2)],
    { type: "application/json" }
  );
  chrome.downloads.download({
    url: URL.createObjectURL(blob),
    filename: "text-extender-backup.json"
  });
};

document.getElementById("import-json").onclick = () =>
  document.getElementById("import-file").click();

document.getElementById("import-file").onchange = e => {
  const file = e.target.files[0];
  if (! file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const json = JSON.parse(reader.result);
    if (json.sites) {
      sites = json.sites;
      chrome.storage.sync.set({ sites }, renderSites);
    }
  };
  reader.readAsText(file);
};
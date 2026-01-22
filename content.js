let sites = {};
let enabled = true;

chrome.storage.sync.get(["sites", "enabled"], data => {
  sites = data.sites || {};
  enabled = data.enabled ?? true;
});

chrome.storage.onChanged.addListener(changes => {
  if (changes.sites) sites = changes.sites.newValue || {};
  if (changes.enabled) enabled = changes.enabled.newValue;
});

function isEditable(el) {
  if (!el) return false;
  if (el.tagName === "TEXTAREA") return true;
  if (el.tagName === "INPUT") {
    return ["text", "search", "email", "url"].includes(el.type);
  }
  return el.isContentEditable === true;
}

function replaceContentEditable(shortcut, text) {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return false;

  const range = sel.getRangeAt(0);
  const clone = range.cloneRange();
  clone.setStart(range.startContainer, 0);

  if (!clone.toString().endsWith(shortcut)) return false;

  for (let i = 0; i < shortcut.length; i++) {
    range.setStart(range.startContainer, range.startOffset - 1);
    range.deleteContents();
  }

  range.insertNode(document.createTextNode(text));
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
  return true;
}

document.addEventListener("keydown", e => {
  if (!enabled) return;

  const el = document.activeElement;
  if (!isEditable(el)) return;

  setTimeout(() => {
    const host = location.hostname;

    const siteKey =
      Object.keys(sites).find(s => host.includes(s)) || null;

    if (!siteKey) return;

    for (const rule of sites[siteKey]) {
      if (el.isContentEditable) {
        if (replaceContentEditable(rule.shortcut, rule.text)) break;
      } else {
        if (!el.value.endsWith(rule.shortcut)) continue;

        const pos = el.selectionStart;
        el.value =
          el.value.slice(0, pos - rule.shortcut.length) +
          rule.text +
          el.value.slice(pos);

        const newPos =
          pos - rule.shortcut.length + rule.text.length;
        el.setSelectionRange(newPos, newPos);
        break;
      }
    }
  }, 0);
});

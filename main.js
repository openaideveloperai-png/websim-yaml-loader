import YAML from "js-yaml";

const statusEl = document.getElementById('status');
const outputEl = document.getElementById('output');
const reloadBtn = document.getElementById('reload');
const downloadBtn = document.getElementById('download');

async function loadYaml() {
  setStatus('Loading /test.yaml …');
  try {
    const res = await fetch('/test.yaml', { cache: "no-store" });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const text = await res.text();

    let doc;
    try {
      // ────────────────────────────────────────────────────────────────
      // Most "unsafe" parsing options possible with modern js-yaml
      // Allows DEFAULT_SCHEMA (includes !!js/undefined, !!js/regexp, !!merge, etc.)
      // Disables JSON strict mode → more permissive
      // ────────────────────────────────────────────────────────────────
      doc = YAML.loadAll(text, {
        schema: YAML.DEFAULT_SCHEMA,     // most permissive built-in schema
        json:   false,                   // allow full YAML types, not just JSON
        listener: null                   // no custom listener needed
      });

      // Normalize single/multi doc
      if (doc.length === 1) doc = doc[0];
    } catch (err) {
      throw new Error('YAML parse error: ' + err.message);
    }

    showData(doc);
  } catch (err) {
    showError(err.message);
  }
}

function setStatus(msg) {
  statusEl.textContent = msg;
  outputEl.hidden = true;
}

function showError(msg) {
  statusEl.textContent = 'Error: ' + msg;
  outputEl.hidden = true;
}

function showData(obj) {
  statusEl.textContent = 'Loaded /test.yaml (unsafe mode)';
  const pretty = JSON.stringify(obj, null, 2);
  outputEl.textContent = pretty;
  outputEl.hidden = false;
}

reloadBtn.addEventListener('click', () => {
  loadYaml();
});

downloadBtn.addEventListener('click', () => {
  if (outputEl.hidden) return;
  const blob = new Blob([outputEl.textContent], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'test.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// Load immediately
loadYaml();
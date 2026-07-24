const fs = require('fs');

const sourcePath = 'C:/Users/liu/.codex/visualizations/2026/07/24/019f92c4-f053-7d11-9a3a-32992d28dc95/chi-huo-prototype.html';
const outputPath = 'D:/programs/orderApp/preview-hd.html';
const fragment = fs.readFileSync(sourcePath, 'utf8');
const script = fragment.slice(
  fragment.indexOf('<script>') + '<script>'.length,
  fragment.lastIndexOf('</script>')
);
new Function(script);

const theme = `
<style>
:root {
  --background: rgb(255 246 242);
  --foreground: rgb(111 65 75);
  --card: rgb(255 248 244);
  --card-foreground: rgb(111 65 75);
  --primary: rgb(255 200 208);
  --primary-foreground: rgb(255 255 255);
  --secondary: rgb(255 232 235);
  --secondary-foreground: rgb(111 65 75);
  --muted: rgb(255 220 228);
  --muted-foreground: rgb(157 111 122);
  --accent: rgb(248 196 208);
  --accent-foreground: rgb(111 65 75);
  --destructive: rgb(238 146 167);
  --border: rgb(238 174 190);
  --ring: rgb(255 200 208);
  --viz-series-1: rgb(255 200 208);
}
body { margin: 0; padding: 20px; background: var(--background); font-family: system-ui, sans-serif; }
.viz-controls { max-width: 430px; margin: 0 auto 12px; }
.form-label { display: grid; gap: 6px; }
.form-select, .form-control { padding: 8px; border: 1px solid var(--border); border-radius: 10px; background: var(--card); }
.btn { font: inherit; border: 1px solid var(--border); border-radius: 14px; padding: 8px; background: var(--card); color: inherit; }
.btn-primary { background: var(--primary); color: var(--primary-foreground); }
.btn-ghost { background: transparent; }
.card { border: 1px solid var(--border); border-radius: 18px; }
.viz-badge { padding: 2px 7px; border-radius: 999px; background: var(--accent); }
.text-small { font-size: 12px; }
.text-muted { color: var(--muted-foreground); }
</style>`;

fs.writeFileSync(
  outputPath,
  `<!doctype html><meta charset="utf-8">${theme}${fragment}`,
  'utf8'
);
console.log(JSON.stringify({ bytes: Buffer.byteLength(fragment), script: 'ok' }));

/* Aperçu complet de albode.fr/mariage avec la nouvelle version (rien n'est enregistré). À lancer sur https://albode.fr/mariage/ */
(function () {
  try { clearTimeout(STO); clearInterval(WLP); } catch (e) { }
  const D = window.AM_DATA; if (!D) { alert("Ouvrez d'abord https://albode.fr/mariage/"); return; }
  const G = 'https://carlosreyesrivera12.github.io/control/wordpress/', A = G + 'album-mariage/assets/', t = '?t=' + Date.now();
  Promise.all(['web.css', 'web.html'].map(f => fetch(A + f + t).then(r => r.text()))).then(([css, html]) => {
    const data = JSON.stringify(Object.assign({}, D, { nonce: '' })).replace(/<\//g, '<\\/');
    const doc = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&family=Caveat:wght@700&display=swap">
<style>html,body{margin:0;background:#fff}${css}#amPrevTag{position:fixed;left:14px;bottom:14px;z-index:600;background:#111;color:#fff;font:600 14px 'Open Sans',Arial,sans-serif;padding:8px 14px;border-radius:999px;opacity:.85}</style></head><body>
${html}<div id="amPrevTag">Aperçu — rien n'est enregistré</div>
<script>window.AM_DATA=${data};<\/script>
<script src="${A}shim.js${t}"><\/script>
<script>amApi=function(p){return Promise.resolve(p==='msgs'?[]:{ok:true})};<\/script>
<script src="${A}web.js${t}"><\/script>
<script src="${A}boot.js${t}"><\/script>
<script src="${G}apercu-photos.js${t}"><\/script>
</body></html>`;
    document.body.innerHTML = '<iframe id="amPrev" style="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#fff"></iframe>';
    document.getElementById('amPrev').srcdoc = doc;
  }).catch(e => alert('Aperçu impossible : ' + e));
})();

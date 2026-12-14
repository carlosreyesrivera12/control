/* Album Mariage — onglets « Photos » (photos des invités) et « Notre famille ». Textes en français, gros boutons, sans menus natifs. */
(function () {
  if (!window.AMD || !document.getElementById('web')) return;
  const $q = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const fD = t => { const d = new Date(t); return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear(); };
  const fM = t => { const d = new Date(t); return MOIS[d.getMonth()].replace(/^./, c => c.toUpperCase()) + ' ' + d.getFullYear(); };
  const ADM = !!AMD.admin, LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const api = (p, body, m) => fetch(AMD.rest + p, { method: m || (body ? 'POST' : 'GET'), credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': AMD.nonce }, body: body ? JSON.stringify(body) : undefined }).then(r => r.ok ? r.json() : r.json().catch(() => ({})).then(j => { throw new Error(j.message || r.status); }));
  const G = AMD.g || { albums: [], photos: [], mod: true, fam: null };
  const S = { sec: 'all', al: '', per: '', q: '', sort: 'dateA', sel: new Set(), selMode: false, favs: new Set(LS('am_favs') || []), mine: LS('am_mine') || [], hearts: new Set(LS('am_hearts') || []) };

  /* ───────── styles ───────── */
  const st = document.createElement('style'); st.textContent = `
#wPhotosV{--fs:19px;font-size:var(--fs)}#wPhotosV.tx-l{--fs:22px}#wPhotosV.tx-xl{--fs:26px}
#wPhotosV .ph-wrap{display:grid;grid-template-columns:260px 1fr;gap:44px;max-width:1640px;padding-top:44px;padding-bottom:70px;align-items:start}
#wPhotosV .ph-side{position:sticky;top:160px;display:flex;flex-direction:column;gap:4px}
#wPhotosV .ph-side button{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;padding:0 16px;border:0;border-radius:12px;background:none;font:inherit;font-size:var(--fs);color:#444;cursor:pointer;text-align:left}
#wPhotosV .ph-side button:hover{background:#faf5ec}
#wPhotosV .ph-side button.on{background:#fdf0d8;color:#1a1a1a;font-weight:700}
#wPhotosV .ph-side .n{font-size:15px;font-weight:700;background:#edb059;color:#fff;border-radius:999px;padding:2px 9px}
#wPhotosV .ph-side hr{border:0;border-top:1px solid #f0ece3;margin:10px 0}
#wPhotosV .ph-side .sz{display:flex;gap:6px;padding:4px 8px}#wPhotosV .ph-side .sz button{justify-content:center;width:auto;flex:1;border:1.5px solid #e3e3e3;border-radius:10px;min-height:44px;padding:0}
#wPhotosV .ph-side .sz button.on{border-color:#edb059}
#wPhotosV .ph-top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px}
#wPhotosV .ph-top h1{font-family:Caveat,cursive;font-size:52px;line-height:1;margin:0;color:#1a1a1a;font-weight:700}
#wPhotosV .ph-top h1 small{font-family:'Open Sans',Arial,sans-serif;font-size:17px;color:#777;font-weight:400;margin-left:10px}
#wPhotosV .ph-btn,#phMod .ph-btn,#phLb .ph-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:56px;padding:0 26px;border-radius:999px;border:2px solid #edb059;background:#edb059;color:#fff;font:inherit;font-size:var(--fs);font-weight:700;cursor:pointer;white-space:nowrap}
#wPhotosV .ph-btn.sec,#phMod .ph-btn.sec,#phLb .ph-btn.sec{background:#fff;color:#7a4d00}
#wPhotosV .ph-btn.lt,#phMod .ph-btn.lt{background:#fff;border-color:#e3e3e3;color:#333}
#wPhotosV .ph-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:24px}
#wPhotosV .ph-tools input{height:48px;width:min(420px,100%);border:1.5px solid #e3e3e3;border-radius:999px;padding:0 18px;font:inherit;font-size:17px}
#wPhotosV .ph-tools .sp{flex:1}
#wPhotosV .ph-tools .ph-btn{min-height:48px;padding:0 18px;font-size:17px}
#wPhotosV .ph-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:22px}
#wPhotosV .ph-c{margin:0;position:relative;background:#fff;border:1px solid #f0ece3;border-radius:14px;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.05)}
#wPhotosV .ph-c .im{display:block;width:100%;aspect-ratio:4/3;background:#f3efe8;border:0;padding:0;cursor:zoom-in;overflow:hidden}
#wPhotosV .ph-c .im img{width:100%;height:100%;object-fit:contain;display:block}
#wPhotosV .ph-c .mt{padding:10px 12px 12px;font-size:16px;line-height:1.45;color:#555;min-height:48px}
#wPhotosV .ph-c .mt b{color:#222;font-weight:600}
#wPhotosV .ph-c .dots{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.95);font-size:22px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#wPhotosV .ph-c .tag{position:absolute;left:8px;top:8px;background:#fff;border-radius:999px;padding:4px 10px;font-size:14px;font-weight:700;color:#7a4d00;box-shadow:0 2px 8px rgba(0,0,0,.12)}
#wPhotosV .ph-c .ck{position:absolute;left:8px;bottom:62px;width:32px;height:32px;accent-color:#edb059;display:none}
#wPhotosV.sel .ph-c .ck{display:block}
#wPhotosV .ph-c .heart{color:#c0392b;font-weight:700}
#wPhotosV .ph-c .ap{display:flex;gap:8px;padding:0 12px 12px}#wPhotosV .ph-c .ap button{flex:1;min-height:46px;border-radius:999px;font:inherit;font-size:16px;font-weight:700;cursor:pointer;border:2px solid #edb059;background:#edb059;color:#fff}#wPhotosV .ph-c .ap button.no{background:#fff;color:#b42318;border-color:#e7b4b0}
#wPhotosV .ph-al{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px}
#wPhotosV .ph-a{position:relative;background:#fff;border:1px solid #f0ece3;border-radius:18px;overflow:hidden;box-shadow:0 8px 20px rgba(0,0,0,.06);cursor:pointer}
#wPhotosV .ph-a .cv{aspect-ratio:4/3;background:#f3efe8 center/cover no-repeat}
#wPhotosV .ph-a .nm{padding:14px 16px}#wPhotosV .ph-a .nm b{display:block;font-family:Caveat,cursive;font-size:32px;line-height:1.05;color:#1a1a1a}#wPhotosV .ph-a .nm span{font-size:16px;color:#777}
#wPhotosV .ph-a.add{display:flex;align-items:center;justify-content:center;min-height:240px;font-weight:700;color:#7a4d00;border:2px dashed #e6cfa6;box-shadow:none;background:#fffaf0}
#wPhotosV .ph-h2{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:30px 0 14px}
#wPhotosV .ph-h2 b{font-family:Caveat,cursive;font-size:38px;color:#1a1a1a;line-height:1}#wPhotosV .ph-h2 span{color:#777;font-size:16px}
#wPhotosV .ph-empty{background:#fffaf0;border:1px solid #f0e3c8;border-radius:18px;padding:40px 24px;text-align:center;color:#555}
#wPhotosV .ph-empty b{display:block;font-family:Caveat,cursive;font-size:40px;color:#1a1a1a;margin-bottom:8px}
#wPhotosV .ph-people{display:flex;flex-wrap:wrap;gap:12px}#wPhotosV .ph-people button{min-height:56px;padding:0 22px;border-radius:999px;border:1.5px solid #e3e3e3;background:#fff;font:inherit;font-size:var(--fs);cursor:pointer}#wPhotosV .ph-people button span{color:#888;margin-left:6px}
#wPhotosV .ph-help ol{padding-left:26px;line-height:1.8}#wPhotosV .ph-help li{margin-bottom:12px}#wPhotosV .ph-help h3{font-family:Caveat,cursive;font-size:36px;margin:26px 0 8px;color:#1a1a1a}
#wPhotosV .ph-selbar{position:sticky;bottom:16px;z-index:30;display:none;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;background:#111;color:#fff;border-radius:999px;padding:10px 14px;width:max-content;max-width:100%;margin:20px auto 0;box-shadow:0 12px 30px rgba(0,0,0,.3)}
#wPhotosV.sel .ph-selbar{display:flex}#wPhotosV .ph-selbar>button{min-height:44px;padding:0 16px;border-radius:999px;border:0;font:inherit;font-size:16px;font-weight:700;cursor:pointer}#wPhotosV .ph-selbar .w-dd{height:44px;font-size:16px}
#wPhotosV .ph-bottom{display:none}
#phQ{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:620;display:none;align-items:center;gap:12px;background:#111;color:#fff;border-radius:999px;padding:10px 12px 10px 20px;font:600 17px 'Open Sans',Arial,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.3)}
#phQ.on{display:flex}#phQ button{min-height:40px;border-radius:999px;border:0;padding:0 14px;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
#phQ .bar{width:120px;height:6px;background:#444;border-radius:6px;overflow:hidden}#phQ .bar i{display:block;height:100%;background:#edb059;width:0}
#phToast{position:fixed;left:50%;top:22px;transform:translateX(-50%);z-index:640;background:#fff;border:2px solid #edb059;color:#333;border-radius:14px;padding:14px 22px;font:600 18px 'Open Sans',Arial,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.18);display:none;max-width:92vw;text-align:center}
#phToast.on{display:block}
#phMod{position:fixed;inset:0;z-index:600;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:14px}
#phMod.on{display:flex}
#phMod .bx{background:#fff;border-radius:20px;width:min(760px,100%);max-height:94vh;overflow:auto;padding:26px;font:19px/1.5 'Open Sans',Arial,sans-serif;color:#444}
#phMod h2{font-family:Caveat,cursive;font-size:44px;margin:0 0 8px;color:#1a1a1a;line-height:1}
#phMod label{display:block;font-weight:700;margin:16px 0 6px}
#phMod input[type=text],#phMod textarea{width:100%;box-sizing:border-box;min-height:54px;border:1.5px solid #ddd;border-radius:12px;padding:10px 14px;font:inherit}
#phMod .w-dd{width:100%;justify-content:space-between;border-radius:12px;height:54px}
#phMod .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#phMod .pick{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}
#phMod .th{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;margin:12px 0}
#phMod .th div{position:relative;border:1px solid #eee;border-radius:10px;overflow:hidden;font-size:13px;text-align:center;color:#666;background:#faf8f4}
#phMod .th img{width:100%;height:90px;object-fit:cover;display:block}
#phMod .th button{position:absolute;top:4px;right:4px;width:30px;height:30px;border-radius:50%;border:0;background:#fff;cursor:pointer;font-size:15px;box-shadow:0 1px 4px rgba(0,0,0,.2)}
#phMod .row{display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap;margin-top:22px}
#phMod .hint{font-size:16px;color:#777;margin-top:6px}
#phLb{position:fixed;inset:0;z-index:610;background:#111;display:none;color:#fff;font-family:'Open Sans',Arial,sans-serif}
#phLb.on{display:grid;grid-template-columns:1fr 380px}
#phLb .st{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}
#phLb .st img{max-width:calc(100% - 150px);max-height:calc(100vh - 40px);transition:transform .2s}
#phLb .st.zoom{overflow:auto;align-items:flex-start;justify-content:flex-start}#phLb .st.zoom img{max-width:none;max-height:none;width:200%}
#phLb .nv{position:absolute;top:50%;transform:translateY(-50%);min-width:56px;height:56px;border-radius:999px;border:0;background:#fff;color:#111;font:700 24px 'Open Sans',Arial,sans-serif;cursor:pointer;z-index:2}
#phLb .nv.p{left:14px}#phLb .nv.n{right:14px}
#phLb .x{position:absolute;top:14px;left:14px;z-index:2;min-height:50px;padding:0 20px;border-radius:999px;border:0;background:#fff;color:#111;font:700 18px 'Open Sans',Arial,sans-serif;cursor:pointer}
#phLb .pn{background:#fff;color:#333;overflow:auto;padding:24px;font-size:18px;line-height:1.5}
#phLb .pn h3{font-family:Caveat,cursive;font-size:34px;line-height:1.1;margin:0 0 8px;color:#1a1a1a}
#phLb .pn .meta{color:#666;margin-bottom:14px}
#phLb .pn .acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}
#phLb .pn .acts button,#phLb .pn .acts .w-dd{min-height:50px;border-radius:12px;border:1.5px solid #e3e3e3;background:#fff;font:inherit;font-size:16px;font-weight:600;cursor:pointer;color:#333;width:100%;justify-content:center}
#phLb .pn .acts button.on{border-color:#c0392b;color:#c0392b}
#phLb .pn .note{border-top:1px solid #f0ece3;padding:10px 0}#phLb .pn .note b{display:block;color:#222}
#phLb .pn textarea{width:100%;box-sizing:border-box;min-height:80px;border:1.5px solid #ddd;border-radius:12px;padding:10px;font:inherit}
#phLb .pn .adm{border-top:2px dashed #edb059;margin-top:16px;padding-top:12px}
#phLb .pn .adm h4{margin:0 0 8px;color:#9a6715;font-size:15px;letter-spacing:.06em;text-transform:uppercase}
#wFamV .ft-bar{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:22px 0}
#wFamV .ft-bar button,#wFamV .ft-bar input{height:48px;border-radius:999px;border:1.5px solid #e3e3e3;background:#fff;font:inherit;font-size:18px;font-weight:700;padding:0 20px;cursor:pointer}
#wFamV .ft-bar input{font-weight:400;width:240px;cursor:text}
#wFamV .ft-bar .pri{background:#edb059;border-color:#edb059;color:#fff}
#wFamV .ft-z{display:inline-flex}#wFamV .ft-z button{width:48px;padding:0}#wFamV .ft-z button:first-child{border-radius:999px 0 0 999px}#wFamV .ft-z button:last-child{border-radius:0 999px 999px 0;margin-left:-1.5px}
#wFamV .ft-wrap{overflow:auto;background:#fcfaf7;border-top:1px solid #f1e9da;border-bottom:1px solid #f1e9da;padding:40px 0 50px;cursor:grab}
#wFamV .ft-in{position:relative;transform-origin:top center;margin:0 auto;width:max-content;min-width:100%}
#wFamV .ft-gen{display:flex;gap:60px;justify-content:center;margin:0 40px 80px;position:relative;z-index:1}
#wFamV .ft-cpl{display:flex;gap:14px;align-items:center}#wFamV .ft-cpl .rg{font-size:22px}
#wFamV .ft-p{width:190px;background:#fff;border:1px solid #f0ece3;border-radius:18px;box-shadow:0 8px 20px rgba(0,0,0,.07);text-align:center;padding:16px 12px 14px;cursor:pointer}
#wFamV .ft-p.hit{outline:4px solid #edb059;outline-offset:3px}
#wFamV .ft-p .av{width:96px;height:96px;border-radius:50%;margin:0 auto 10px;background:#f1ede6 center/cover no-repeat;border:4px solid #fff;box-shadow:0 0 0 2px #edb059;display:flex;align-items:center;justify-content:center;font-family:Caveat,cursive;font-size:42px;color:#9a6715}
#wFamV .ft-p b{display:block;font-size:19px;color:#1a1a1a;line-height:1.25}#wFamV .ft-p span{display:block;font-size:16px;color:#666;margin-top:4px}
#wFamV svg.ft-l{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
#phMod .av{width:110px;height:110px;border-radius:50%;background:#f1ede6 center/cover;margin:6px auto;border:4px solid #fff;box-shadow:0 0 0 2px #edb059}
#phMod .fpk{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;max-height:160px;overflow:auto;margin-top:8px}#phMod .fpk img{width:100%;height:70px;object-fit:cover;border-radius:8px;cursor:pointer}
@media (max-width:900px){
#wPhotosV .ph-wrap{grid-template-columns:1fr;padding-top:24px;padding-bottom:110px}
#wPhotosV .ph-side{display:none}
#wPhotosV .ph-top h1{font-size:44px}
#wPhotosV .ph-top .ph-btn{display:none}
#wPhotosV .ph-tools input{width:100%}
#wPhotosV .ph-grid{grid-template-columns:1fr 1fr;gap:10px}
#wPhotosV .ph-c .mt{font-size:15px}
#wPhotosV .ph-bottom{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;left:0;right:0;bottom:0;z-index:150;background:#fff;border-top:1px solid #eee;box-shadow:0 -6px 20px rgba(0,0,0,.08);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
#wPhotosV .ph-bottom button{min-height:64px;border:0;background:none;font:inherit;font-size:15px;font-weight:600;color:#444;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;border-radius:12px}
#wPhotosV .ph-bottom button i{font-style:normal;font-size:24px;line-height:1}
#wPhotosV .ph-bottom button.on{color:#7a4d00;background:#fdf0d8}
#wPhotosV .ph-bottom button.add{background:#edb059;color:#fff}
#phLb.on{grid-template-columns:1fr;grid-template-rows:60vh auto;overflow:auto}
#phLb .st img{max-width:100%;max-height:60vh}
#phLb .nv{top:auto;bottom:12px;transform:none}
#phMod .two{grid-template-columns:1fr}
#web .wbar{bottom:96px}}`;
  document.head.appendChild(st);

  /* ───────── menu ───────── */
  const gal = $q('#web .w-nav a[data-v="gal"]');
  const nav = document.createElement('a'); nav.dataset.v = 'photos'; nav.textContent = 'Photos'; nav.onclick = () => webView('photos'); if (gal) gal.after(nav);
  window.WNAVX = window.WNAVX || []; window.WNAVX.push({ v: 'famille', t: 'Notre famille' });

  /* ───────── vue Photos ───────── */
  const v = document.createElement('section'); v.className = 'w-view'; v.dataset.v = 'photos'; v.id = 'wPhotosV';
  v.innerHTML = `<div class="w-row ph-wrap"><aside class="ph-side" id="phSide"></aside><div class="ph-main"><div class="ph-top"><h1 tabindex="-1" id="phTitle"></h1><button class="ph-btn" data-a="add">＋ Ajouter des photos</button></div><div class="ph-tools" id="phTools"></div><div id="phBody"></div><div class="ph-selbar" id="phSel"></div></div></div>
  <nav class="ph-bottom" id="phBot"><button data-s="all"><i>🖼</i>Photos</button><button data-s="albums"><i>📚</i>Albums</button><button class="add" data-a="add"><i>＋</i>Ajouter</button><button data-s="help"><i>？</i>Aide</button></nav>
  <input type="file" id="phFile" accept="image/*" multiple hidden><input type="file" id="phCam" accept="image/*" capture="environment" hidden>`;
  $q('#web .w-view[data-v="contact"]').before(v);
  ['phMod', 'phLb', 'phToast', 'phQ'].forEach(id => { const d = document.createElement('div'); d.id = id; $q('#web').appendChild(d); });
  const tx = LS('am_tx'); if (tx) v.classList.add(tx);

  const toast = (m, ms) => { const t = $q('#phToast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), ms || 3500); };
  const alN = id => (G.albums.find(a => a.id === id) || {}).n || 'Sans album';
  const vis = () => G.photos.filter(p => !p.del && (ADM || (p.ok && !p.hid)));
  const pub = () => vis().filter(p => p.ok);
  const people = () => { const m = {}; pub().forEach(p => String(p.pp || '').split(/[,;]+/).map(s => s.trim()).filter(Boolean).forEach(n => { const k = n.toLowerCase(); (m[k] = m[k] || { n, c: 0 }).c++; })); return Object.values(m).sort((a, b) => a.n.localeCompare(b.n, 'fr')); };
  const match = p => { const q = S.q.trim().toLowerCase(); return (!S.al || p.al === S.al) && (!S.per || String(p.pp || '').toLowerCase().split(/[,;]+/).map(s => s.trim()).includes(S.per.toLowerCase())) && (!q || [p.cap, p.by, p.pp, p.lieu, alN(p.al), fD(p.t)].join(' ').toLowerCase().includes(q)); };
  const sorted = a => a.slice().sort((x, y) => (y.pin - x.pin) || (S.sort === 'dateD' ? y.t - x.t : S.sort === 'up' ? y.up - x.up : S.sort === 'fav' ? (y.fav - x.fav) || (x.t - y.t) : x.t - y.t));
  const pending = () => G.photos.filter(p => !p.ok && !p.del).length;

  function card(p, mode) {
    const st = !p.ok ? '<span class="tag">En attente</span>' : p.hid ? '<span class="tag">Masquée</span>' : p.pin ? '<span class="tag">Épinglée</span>' : '';
    return `<figure class="ph-c" data-id="${p.id}"><button class="im" data-a="open" aria-label="Voir en grand"><img src="${E(p.th)}" alt="${E(p.cap)}" loading="lazy" style="${p.rot ? `transform:rotate(${p.rot}deg)` : ''}"></button>${st}
      <input type="checkbox" class="ck" data-a="ck" ${S.sel.has(p.id) ? 'checked' : ''} aria-label="Sélectionner">
      ${mode === 'pend' ? '' : `<button class="dots" data-a="menu" title="Actions" aria-label="Actions">⋯</button>`}
      <figcaption class="mt">${p.cap ? `<b>${E(p.cap)}</b><br>` : ''}${fD(p.t)}${p.fav ? ` · <span class="heart">♥ ${p.fav}</span>` : ''}${p.by ? `<br>par ${E(p.by)}` : ''}</figcaption>
      ${mode === 'pend' ? `<div class="ap"><button data-a="approve">Approuver</button><button class="no" data-a="refuse">Refuser</button></div>` : ''}${mode === 'trash' ? `<div class="ap"><button data-a="restore">Restaurer</button><button class="no" data-a="purge">Supprimer</button></div>` : ''}</figure>`;
  }
  const grid = (a, mode) => a.length ? `<div class="ph-grid">${a.map(p => card(p, mode)).join('')}</div>` : '';
  const empty = (t, m, btn) => `<div class="ph-empty"><b>${t}</b>${m}${btn ? `<div style="margin-top:20px"><button class="ph-btn" data-a="add">＋ Ajouter des photos</button></div>` : ''}</div>`;

  function side() {
    const n = pending(), it = [['all', 'Toutes les photos'], ['albums', 'Albums'], ['favs', 'Mes favoris'], ['people', 'Les personnes'], ['mine', 'Mes envois']];
    if (ADM && (G.mod || n)) it.push(['pend', 'Photos à valider' + (n ? `<span class="n">${n}</span>` : '')]); if (ADM) it.push(['trash', 'Corbeille']);
    const cur = S.sec.startsWith('al:') ? 'albums' : S.sec;
    $q('#phSide').innerHTML = it.map(([k, t]) => `<button data-s="${k}" class="${cur === k ? 'on' : ''}">${t}</button>`).join('') + `<hr><button data-s="help" class="${cur === 'help' ? 'on' : ''}">Aide</button><hr><div style="font-size:15px;color:#777;padding:0 16px">Taille du texte</div><div class="sz"><button data-tx="" class="${!v.classList.contains('tx-l') && !v.classList.contains('tx-xl') ? 'on' : ''}" style="font-size:17px">A</button><button data-tx="tx-l" class="${v.classList.contains('tx-l') ? 'on' : ''}" style="font-size:21px">A</button><button data-tx="tx-xl" class="${v.classList.contains('tx-xl') ? 'on' : ''}" style="font-size:25px">A</button></div>`;
    $$('#phBot button[data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === cur));
  }
  function tools(show) {
    if (!show) { $q('#phTools').innerHTML = ''; return; }
    const al = [{ v: '', t: 'Tous les albums' }].concat(G.albums.map(a => ({ v: a.id, t: a.n })));
    const pp = [{ v: '', t: 'Toutes les personnes' }].concat(people().map(p => ({ v: p.n, t: p.n })));
    $q('#phTools').innerHTML = (S.sec === 'all' ? wDD('phal', 'Album', al, S.al, x => { S.al = x; render(); }) : '')
      + (S.sec === 'all' && pp.length > 1 ? wDD('phpp', 'Personne', pp, S.per, x => { S.per = x; render(); }) : '')
      + wDD('phso', 'Trier', [{ v: 'dateA', t: 'Les plus anciennes d\'abord' }, { v: 'dateD', t: 'Les plus récentes d\'abord' }, { v: 'up', t: 'Ajoutées récemment' }, { v: 'fav', t: 'Les plus aimées' }], S.sort, x => { S.sort = x; render(); })
      + `<span style="flex-basis:100%;height:0"></span><input type="search" id="phQs" placeholder="Rechercher…" value="${E(S.q)}" aria-label="Rechercher"><span class="sp"></span><button class="ph-btn lt" data-a="selmode">${S.selMode ? 'Terminer' : 'Sélectionner'}</button><button class="ph-btn lt" data-a="slide">▶ Diaporama</button>`;
    const q = $q('#phQs'); q.oninput = () => { S.q = q.value; body(); };
  }
  let LIST = [];
  function body() {
    const B = $q('#phBody'); let h = '', title = '', cnt = '';
    const sec = S.sec;
    if (sec === 'all') { LIST = sorted(vis().filter(match)); title = 'Photos'; cnt = LIST.length + ' photo' + (LIST.length > 1 ? 's' : '');
      h = LIST.length ? grid(LIST) : (S.q || S.al || S.per ? empty('Aucune photo trouvée', 'Essayez un autre mot ou choisissez « Tous les albums ».') : empty('Partagez vos photos', 'Vous avez des photos du mariage sur votre téléphone ? Ajoutez-les ici : toute la famille pourra les voir.', true)); }
    else if (sec === 'albums') { title = 'Albums'; cnt = G.albums.length + ' album' + (G.albums.length > 1 ? 's' : '');
      h = `<div class="ph-al">${G.albums.map(a => { const ps = pub().filter(p => p.al === a.id), cv = ps.find(p => p.id === a.cover) || ps[0];
        return `<div class="ph-a" data-al="${a.id}"><div class="cv" style="${cv ? `background-image:url('${E(cv.th)}')` : ''}"></div><div class="nm"><b>${E(a.n)}</b><span>${ps.length} photo${ps.length > 1 ? 's' : ''}</span></div><button class="dots" data-a="almenu" title="Actions de l'album" aria-label="Actions de l'album" style="position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.95);font-size:22px;cursor:pointer">⋯</button></div>`; }).join('')}<div class="ph-a add" data-a="newal">＋ Créer un album</div></div>`; }
    else if (sec.startsWith('al:')) { const id = sec.slice(3); LIST = sorted(pub().concat(ADM ? vis().filter(p => !p.ok) : []).filter(p => p.al === id && match(p))); title = alN(id); cnt = LIST.length + ' photo' + (LIST.length > 1 ? 's' : '');
      h = `<div class="ph-h2"><button class="ph-btn lt" data-s="albums">← Albums</button><button class="ph-btn lt" data-a="zipal" data-al="${id}">Télécharger tout l'album</button><button class="ph-btn lt" data-a="share">Copier le lien</button></div>` + (LIST.length ? grid(LIST) : empty('Album vide', 'Ajoutez les premières photos de cet album.', true)); }
    else if (sec === 'favs') { LIST = sorted(vis().filter(p => S.favs.has(p.id) && match(p))); title = 'Mes favoris'; cnt = LIST.length + ' photo' + (LIST.length > 1 ? 's' : '');
      h = LIST.length ? grid(LIST) : empty('Aucun favori pour le moment', 'Touchez ⋯ sur une photo puis « Ajouter à mes favoris ». Vos favoris restent sur cet appareil.'); }
    else if (sec === 'people') { title = 'Les personnes'; const pp = people(); cnt = pp.length + ' personne' + (pp.length > 1 ? 's' : '');
      h = pp.length ? `<div class="ph-people">${pp.map(p => `<button data-per="${E(p.n)}">${E(p.n)}<span>${p.c}</span></button>`).join('')}</div>` : empty('Personne pour le moment', 'Quand vous ajoutez une photo, écrivez qui est dessus : la personne apparaîtra ici.'); }
    else if (sec === 'mine') { title = 'Mes envois'; const m = S.mine.slice().reverse(); cnt = m.length + ' photo' + (m.length > 1 ? 's' : '');
      h = m.length ? `<div class="ph-grid">${m.map(x => { const p = G.photos.find(y => y.id === x.id); const ok = p && p.ok && !p.del; return `<figure class="ph-c"><div class="im"><img src="${E(x.th)}" alt=""></div><span class="tag">${ok ? 'Publiée' : 'En attente de validation'}</span><figcaption class="mt">${x.cap ? `<b>${E(x.cap)}</b><br>` : ''}Envoyée le ${fD(x.up)}</figcaption></figure>`; }).join('')}</div>` : empty('Aucun envoi', 'Les photos que vous envoyez depuis cet appareil apparaîtront ici.', true); }
    else if (sec === 'pend') { LIST = sorted(G.photos.filter(p => !p.ok && !p.del)); title = 'Photos à valider'; cnt = LIST.length + ' en attente';
      h = LIST.length ? `<div class="ph-h2"><button class="ph-btn" data-a="approveall">Tout approuver</button></div>` + grid(LIST, 'pend') : empty('Tout est à jour', 'Aucune photo n\'attend votre validation.'); }
    else if (sec === 'trash') { LIST = sorted(G.photos.filter(p => p.del)); title = 'Corbeille'; cnt = LIST.length + ' photo' + (LIST.length > 1 ? 's' : '');
      h = LIST.length ? grid(LIST, 'trash') : empty('Corbeille vide', 'Les photos retirées arrivent ici. Vous pouvez les restaurer.'); }
    else if (sec === 'help') { title = 'Aide';
      h = `<div class="ph-help"><h3>Ajouter des photos</h3><ol><li>Touchez <b>« Ajouter des photos »</b>.</li><li>Choisissez une ou plusieurs photos sur votre téléphone ou votre ordinateur, ou touchez <b>« Prendre une photo »</b>.</li><li>Choisissez l'album, ou créez-en un nouveau en écrivant son nom.</li><li>Si vous voulez, écrivez une légende et qui est sur la photo.</li><li>Touchez <b>« Envoyer »</b>. Vous pouvez continuer à regarder les photos pendant l'envoi.</li></ol>
        <h3>Regarder les photos</h3><ol><li>Touchez une photo pour la voir en grand.</li><li>Utilisez les grands boutons <b>‹</b> et <b>›</b> pour passer à la suivante.</li><li>Touchez <b>« Zoomer »</b> pour voir les visages de plus près.</li><li>Touchez <b>« Fermer »</b> pour revenir.</li></ol>
        <h3>Le texte est trop petit ?</h3><ol><li>Dans le menu de gauche, choisissez la taille du texte (A, A, A).</li></ol>
        <h3>Une question ?</h3><ol><li>Écrivez-nous depuis la page <b>Contact</b> : nous vous répondrons.</li></ol><button class="ph-btn" onclick="webView('contact')">Écrire un message</button></div>`; }
    $q('#phTitle').innerHTML = E(title) + (cnt ? `<small>${cnt}</small>` : '');
    B.innerHTML = h; v.classList.toggle('sel', S.selMode);
    tools(['all', 'favs'].includes(sec) || sec.startsWith('al:'));
    const sb = $q('#phSel');
    sb.innerHTML = `<span style="padding:0 6px">${S.sel.size} sélectionnée${S.sel.size > 1 ? 's' : ''}</span><button data-a="selzip">Télécharger</button>` + (ADM ? wDD('phmv', 'Déplacer vers', G.albums.map(a => ({ v: a.id, t: a.n })), null, x => act('move', [...S.sel], { al: x })) + `<button data-a="seltrash">Corbeille</button>` : '') + `<button data-a="selmode">Terminer</button>`;
  }
  function render() { side(); body(); }

  /* ───────── actions ───────── */
  async function act(a, ids, extra) {
    try { const r = await api('g/photo', Object.assign({ act: a, ids }, extra || {})); G.albums = r.albums; G.photos = r.photos; S.sel.clear(); LL = LL.map(x => G.photos.find(y => y.id === x.id)).filter(y => y && (a !== 'trash' || !y.del)); LI = Math.min(LI, Math.max(0, LL.length - 1));
      toast({ approve: 'Photos approuvées', trash: 'Photo mise à la corbeille', restore: 'Photo restaurée', purge: 'Photo supprimée définitivement', move: 'Photo déplacée', edit: 'Enregistré', hide: 'Photo masquée', unhide: 'Photo visible', pin: 'Photo épinglée en haut', unpin: 'Photo détachée', rot: 'Photo tournée' }[a] || 'Enregistré'); render(); if ($q('#phLb').classList.contains('on')) lbShow(); }
    catch (e) { toast("Cela n'a pas fonctionné. Réessayez."); }
  }
  function favTog(id) { const on = !S.favs.has(id); on ? S.favs.add(id) : S.favs.delete(id); LS('am_favs', [...S.favs]); toast(on ? 'Ajoutée à mes favoris' : 'Retirée de mes favoris', 2000); }
  async function heart(id) { const p = G.photos.find(x => x.id === id); if (!p) return; const on = !S.hearts.has(id);
    try { const r = await api('g/fav', { id, d: on ? 1 : -1 }); p.fav = r.fav; on ? S.hearts.add(id) : S.hearts.delete(id); LS('am_hearts', [...S.hearts]); lbShow(); body(); } catch (e) { toast("Cela n'a pas fonctionné."); } }
  const link = id => location.origin + location.pathname + (id ? '#photo=' + id : '#photos');
  function copy(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Lien copié. Vous pouvez le coller dans un message.')).catch(() => prompt('Copiez ce lien :', t)); }
  const zip = q => { location.href = AMD.rest + 'g/zip?' + q + '&_wpnonce=' + encodeURIComponent(AMD.nonce); toast('Le téléchargement va commencer…'); };
  function photoMenu(btn, p) {
    const it = [{ v: 'open', t: 'Voir en grand' }, { v: 'fav', t: S.favs.has(p.id) ? 'Retirer de mes favoris' : 'Ajouter à mes favoris' }, { v: 'dl', t: 'Télécharger la photo' }, { v: 'link', t: 'Copier le lien' }];
    if (ADM) it.push({ h: 'Alain' }, { v: 'edit', t: 'Modifier la légende' }, { v: 'cover', t: "Photo de couverture de l'album" }, { v: p.pin ? 'unpin' : 'pin', t: p.pin ? 'Détacher du haut' : 'Épingler en haut' }, { v: p.hid ? 'unhide' : 'hide', t: p.hid ? 'Montrer aux invités' : 'Masquer aux invités' }, { v: 'trash', t: 'Mettre à la corbeille' });
    WDD.phpm = { items: it, cur: null, cb: x => {
      if (x === 'open') lbOpen(p.id); else if (x === 'fav') { favTog(p.id); body(); } else if (x === 'dl') dl(p); else if (x === 'link') copy(link(p.id));
      else if (x === 'edit') editForm(p); else if (x === 'cover') api('g/album', { act: 'cover', id: p.al, cover: p.id }).then(r => { G.albums = r.albums; toast("Couverture de l'album changée"); render(); });
      else act(x, [p.id]); } };
    wDDopen(btn, 'phpm');
  }
  function albumMenu(btn, id) {
    const it = [{ v: 'open', t: "Voir l'album" }, { v: 'zip', t: "Télécharger tout l'album" }, { v: 'link', t: 'Copier le lien' }];
    if (ADM) it.push({ h: 'Alain' }, { v: 'ren', t: "Renommer l'album" }, { v: 'up', t: 'Monter' }, { v: 'down', t: 'Descendre' }, { v: 'del', t: "Supprimer l'album" });
    WDD.phamn = { items: it, cur: null, cb: async x => {
      if (x === 'open') { S.sec = 'al:' + id; render(); } else if (x === 'zip') zip('al=' + id); else if (x === 'link') copy(link());
      else if (x === 'ren') { const a = G.albums.find(y => y.id === id), n = prompt("Nouveau nom de l'album :", a.n); if (n && n.trim()) { const r = await api('g/album', { act: 'rename', id, n: n.trim() }); G.albums = r.albums; toast('Album renommé'); render(); } }
      else if (x === 'up' || x === 'down') { const ids = G.albums.map(a => a.id), i = ids.indexOf(id), j = i + (x === 'up' ? -1 : 1); if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; const r = await api('g/album', { act: 'order', ids }); G.albums = r.albums; render(); }
      else if (x === 'del') { const a = G.albums.find(y => y.id === id); if (!confirm(`Supprimer l'album « ${a.n} » ?\nSes photos ne sont pas supprimées : elles restent dans « Toutes les photos ».`)) return; const r = await api('g/album', { act: 'delete', id }); G.albums = r.albums; G.photos.forEach(p => { if (p.al === id) p.al = ''; }); toast('Album supprimé'); render(); } } };
    wDDopen(btn, 'phamn');
  }
  function dl(p) { const a = document.createElement('a'); a.href = p.full; a.download = 'mariage-' + p.id + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); }

  v.addEventListener('click', e => {
    const t = e.target.closest('[data-a],[data-s],[data-al],[data-per],[data-tx]'); if (!t) return;
    const fig = t.closest('.ph-c'), id = fig && fig.dataset.id, p = id && G.photos.find(x => x.id === id);
    if (t.dataset.tx !== undefined) { v.classList.remove('tx-l', 'tx-xl'); if (t.dataset.tx) v.classList.add(t.dataset.tx); LS('am_tx', t.dataset.tx); side(); return; }
    if (t.dataset.s) { S.sec = t.dataset.s; S.selMode = false; S.sel.clear(); if (S.sec !== 'all') { S.al = ''; S.per = ''; } render(); $q('#web').scrollTop = Math.min($q('#web').scrollTop, v.offsetTop); return; }
    if (t.dataset.per) { S.sec = 'all'; S.per = t.dataset.per; render(); return; }
    const a = t.dataset.a;
    if (!a && t.dataset.al) { S.sec = 'al:' + t.dataset.al; render(); return; }
    e.stopPropagation();
    if (a === 'add') upOpen();
    else if (a === 'open') { if (S.selMode && p) { S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); body(); } else lbOpen(id); }
    else if (a === 'ck') { t.checked ? S.sel.add(id) : S.sel.delete(id); body(); }
    else if (a === 'menu') photoMenu(t, p);
    else if (a === 'almenu') albumMenu(t, t.closest('.ph-a').dataset.al);
    else if (a === 'newal') newAlbum();
    else if (a === 'approve') act('approve', [id]); else if (a === 'refuse') act('trash', [id]);
    else if (a === 'restore') act('restore', [id]);
    else if (a === 'purge') { if (confirm('Supprimer cette photo pour toujours ?') && confirm('Vraiment ? Elle ne pourra plus être récupérée.')) act('purge', [id]); }
    else if (a === 'approveall') act('approve', G.photos.filter(x => !x.ok && !x.del).map(x => x.id));
    else if (a === 'selmode') { S.selMode = !S.selMode; S.sel.clear(); body(); }
    else if (a === 'selzip') { if (S.sel.size) zip('ids=' + [...S.sel].join(',')); }
    else if (a === 'seltrash') { if (S.sel.size) act('trash', [...S.sel]); }
    else if (a === 'slide') { if (LIST.length) lbOpen(LIST[0].id, true); }
    else if (a === 'zipal') zip('al=' + t.dataset.al);
    else if (a === 'share') copy(link());
  });
  async function newAlbum() { const n = prompt('Nom du nouvel album :'); if (!n || !n.trim()) return; try { const r = await api('g/album', { act: 'create', n: n.trim() }); G.albums = r.albums; toast('Album créé'); render(); } catch (e) { toast("Cela n'a pas fonctionné."); } }

  /* ───────── visionneuse ───────── */
  let LI = 0, LP = null, LL = [];
  function lbOpen(id, play) { LL = (LIST.length && LIST.some(p => p.id === id)) ? LIST : sorted(vis()); LI = Math.max(0, LL.findIndex(p => p.id === id)); $q('#phLb').classList.add('on'); clearInterval(LP); LP = play ? setInterval(() => lbGo(1), 5000) : null; lbShow(); }
  function lbShow() {
    const p = LL[LI]; if (!p) return lbClose(); const L = $q('#phLb'), zoom = L.querySelector('.st.zoom') ? ' zoom' : '';
    const notes = (p.notes || []).map(n => `<div class="note"><b>${E(n.n || 'Un invité')}</b>${E(n.m)}</div>`).join('');
    L.innerHTML = `<div class="st${zoom}"><button class="x" data-l="close">✕ Fermer</button><button class="nv p" data-l="prev" title="Photo précédente" aria-label="Photo précédente">‹</button><img src="${E(p.full)}" alt="${E(p.cap)}" style="${p.rot ? `transform:rotate(${p.rot}deg)` : ''}"><button class="nv n" data-l="next" title="Photo suivante" aria-label="Photo suivante">›</button></div>
      <div class="pn"><h3>${E(p.cap || 'Photo ' + (LI + 1))}</h3><div class="meta">${fD(p.t)}${p.lieu ? ' · ' + E(p.lieu) : ''}<br>${E(alN(p.al))}${p.by ? ' · par ' + E(p.by) : ''}${p.pp ? '<br>Sur la photo : ' + E(p.pp) : ''}<br>Photo ${LI + 1} sur ${LL.length}</div>
      <div class="acts"><button data-l="heart" class="${S.hearts.has(p.id) ? 'on' : ''}">♥ J'aime${p.fav ? ' (' + p.fav + ')' : ''}</button><button data-l="zoom">${zoom ? 'Taille normale' : 'Zoomer'}</button><button data-l="play">${LP ? '❚❚ Pause' : '▶ Diaporama'}</button><button data-l="dl">Télécharger</button><button data-l="link">Copier le lien</button><button data-l="print">Imprimer</button><button data-l="fav">${S.favs.has(p.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}</button></div>
      <h4 style="margin:18px 0 4px">Petits mots</h4>${notes || '<div style="color:#888">Soyez le premier à laisser un petit mot.</div>'}
      <textarea id="phNote" placeholder="Laisser un petit mot…"></textarea><button class="ph-btn" data-l="note" style="margin-top:8px;width:100%">Envoyer le petit mot</button>
      ${ADM ? `<div class="adm"><h4>Alain</h4><div class="acts">${!p.ok ? '<button data-l="approve">Approuver</button>' : ''}<button data-l="edit">Modifier</button>${wDD('phlbmv', 'Album', G.albums.map(a => ({ v: a.id, t: a.n })), p.al, x => act('move', [p.id], { al: x }))}<button data-l="rot">Pivoter</button><button data-l="${p.pin ? 'unpin' : 'pin'}">${p.pin ? 'Détacher' : 'Épingler en haut'}</button><button data-l="${p.hid ? 'unhide' : 'hide'}">${p.hid ? 'Montrer' : 'Masquer'}</button><button data-l="trash">Corbeille</button></div></div>` : ''}</div>`;
  }
  function lbGo(d, man) { if (man && LP) { clearInterval(LP); LP = null; } LI = (LI + d + LL.length) % LL.length; $q('#phLb .st') && $q('#phLb .st').classList.remove('zoom'); lbShow(); }
  function lbClose() { clearInterval(LP); LP = null; $q('#phLb').classList.remove('on'); if (location.hash.startsWith('#photo=')) history.replaceState(null, '', location.pathname); }
  $q('#phLb').addEventListener('click', async e => {
    const t = e.target.closest('[data-l]'); if (!t) return; e.stopPropagation(); const p = LL[LI], a = t.dataset.l;
    if (a === 'close') lbClose(); else if (a === 'prev') lbGo(-1, 1); else if (a === 'next') lbGo(1, 1);
    else if (a === 'zoom') { $q('#phLb .st').classList.toggle('zoom'); lbShow(); }
    else if (a === 'play') { if (LP) { clearInterval(LP); LP = null; } else LP = setInterval(() => lbGo(1), 5000); lbShow(); }
    else if (a === 'heart') heart(p.id); else if (a === 'dl') dl(p); else if (a === 'link') copy(link(p.id)); else if (a === 'fav') { favTog(p.id); lbShow(); }
    else if (a === 'print') { const w = window.open(''); w.document.write(`<img src="${p.full}" style="max-width:100%" onload="print()">`); w.document.close(); }
    else if (a === 'note') { const m = $q('#phNote').value.trim(); if (!m) return; let n = LS('am_by') || ''; if (!n) { n = prompt('Votre prénom :') || ''; LS('am_by', n); }
      try { const r = await api('g/note', { id: p.id, m, n }); p.notes = r.notes; toast('Petit mot envoyé. Merci !'); lbShow(); } catch (x) { toast("Cela n'a pas fonctionné."); } }
    else if (a === 'edit') editForm(p);
    else act(a, [p.id]);
  });
  document.addEventListener('keydown', e => { if (!$q('#phLb').classList.contains('on') || e.target.closest('textarea,input')) return; if (e.key === 'ArrowRight') lbGo(1, 1); else if (e.key === 'ArrowLeft') lbGo(-1, 1); else if (e.key === 'Escape') { lbClose(); e.stopImmediatePropagation(); } }, true);

  function editForm(p) {
    const M = $q('#phMod'); M.innerHTML = `<div class="bx"><h2>Modifier la photo</h2><label for="peC">Légende</label><input type="text" id="peC" value="${E(p.cap)}"><label for="peP">Qui est sur la photo ?</label><input type="text" id="peP" value="${E(p.pp)}" placeholder="Prénoms séparés par une virgule"><label for="peL">Lieu</label><input type="text" id="peL" value="${E(p.lieu)}"><div class="row"><button class="ph-btn sec" data-m="x">Annuler</button><button class="ph-btn" data-m="ok">Enregistrer</button></div></div>`;
    M.classList.add('on'); M.onclick = e => { const b = e.target.closest('[data-m]'); if (e.target === M || (b && b.dataset.m === 'x')) M.classList.remove('on'); if (b && b.dataset.m === 'ok') { M.classList.remove('on'); act('edit', [p.id], { cap: $q('#peC').value, pp: $q('#peP').value, lieu: $q('#peL').value }); } };
  }

  /* ───────── envoi des photos ───────── */
  function exif(buf) { try { const d = new DataView(buf); if (d.getUint16(0) !== 0xFFD8) return {}; let o = 2; while (o < d.byteLength - 4) { const m = d.getUint16(o), l = d.getUint16(o + 2); if (m === 0xFFE1 && d.getUint32(o + 4) === 0x45786966) return tiff(d, o + 10); o += 2 + l; } } catch (e) { } return {}; }
  function tiff(d, t) { const le = d.getUint16(t) === 0x4949, u16 = p => d.getUint16(p, le), u32 = p => d.getUint32(p, le), r = {}; const ifd = (p, cb) => { const n = u16(p); for (let i = 0; i < n; i++) cb(u16(p + 2 + i * 12), p + 2 + i * 12); };
    let ex = 0; ifd(t + u32(t + 4), (g, e) => { if (g === 0x8769) ex = t + u32(e + 8); });
    if (ex) ifd(ex, (g, e) => { if (g === 0x9003) { const off = t + u32(e + 8); let s = ''; for (let i = 0; i < 19; i++) s += String.fromCharCode(d.getUint8(off + i)); const m = s.match(/(\d+):(\d+):(\d+) (\d+):(\d+)/); if (m) r.t = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime(); } });
    return r; }
  function shrink(f) { return new Promise((ok, ko) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .85)); }; im.onerror = () => ko(new Error('image')); im.src = u; }); }
  let UP = { files: [], al: '', alnew: '' }, Q = [], QI = 0, QF = 0, QRUN = false, QSTOP = false;
  function upOpen(files) {
    UP = { files: files ? [...files] : [], al: S.sec.startsWith('al:') ? S.sec.slice(3) : (G.albums[0] || {}).id || '__new', alnew: '' };
    upDraw(); $q('#phMod').classList.add('on');
  }
  function upDraw() {
    const M = $q('#phMod'), n = UP.files.length, al = G.albums.map(a => ({ v: a.id, t: a.n })).concat([{ h: 'Nouveau' }, { v: '__new', t: 'Créer un nouvel album…' }]);
    if (!G.albums.length) UP.al = '__new';
    M.innerHTML = `<div class="bx"><h2>Ajouter des photos</h2>
      <div class="pick"><button class="ph-btn" data-m="pick">Choisir des photos</button><button class="ph-btn sec" data-m="cam">Prendre une photo</button></div>
      ${n ? `<div class="hint">${n} photo${n > 1 ? 's' : ''} choisie${n > 1 ? 's' : ''}. Touchez ✕ pour en retirer une.</div><div class="th">${UP.files.map((f, i) => `<div><img src="${URL.createObjectURL(f)}" alt=""><button data-m="rm" data-i="${i}" title="Retirer" aria-label="Retirer">✕</button></div>`).join('')}</div>` : '<div class="hint">Vous pouvez choisir plusieurs photos à la fois.</div>'}
      <label>Dans quel album ?</label>${wDD('phupal', '', al, UP.al, x => { UP.al = x; saveFields(); upDraw(); })}
      ${UP.al === '__new' ? `<label for="upN">Nom du nouvel album</label><input type="text" id="upN" value="${E(UP.alnew)}" placeholder="Par exemple : Le vin d'honneur">` : ''}
      <label for="upC">Légende (facultatif)</label><input type="text" id="upC" value="${E(UP.cap || '')}" placeholder="Un petit mot pour ces photos">
      <div class="two"><div><label for="upP">Qui est sur la photo ? (facultatif)</label><input type="text" id="upP" value="${E(UP.pp || '')}" placeholder="Prénoms, séparés par une virgule"></div><div><label for="upL">Lieu (facultatif)</label><input type="text" id="upL" value="${E(UP.lieu || '')}" placeholder="Par exemple : Mairie de Rennes"></div></div>
      <label for="upB">Votre prénom</label><input type="text" id="upB" value="${E(UP.by != null ? UP.by : (LS('am_by') || ''))}" placeholder="Par exemple : Marie">
      ${G.mod && !ADM ? '<div class="hint">Alain regardera vos photos avant de les montrer à toute la famille.</div>' : ''}
      <div class="row"><button class="ph-btn sec" data-m="x">Annuler</button><button class="ph-btn" data-m="send" ${n ? '' : 'disabled style="opacity:.5"'}>Envoyer ${n ? n + ' photo' + (n > 1 ? 's' : '') : ''}</button></div></div>`;
    M.onclick = e => { const b = e.target.closest('[data-m]'); if (e.target === M) { M.classList.remove('on'); return; } if (!b) return; const m = b.dataset.m;
      if (m === 'x') M.classList.remove('on'); else if (m === 'pick') { saveFields(); $q('#phFile').click(); } else if (m === 'cam') { saveFields(); $q('#phCam').click(); }
      else if (m === 'rm') { saveFields(); UP.files.splice(+b.dataset.i, 1); upDraw(); } else if (m === 'send') send(); };
  }
  function saveFields() { const g = id => { const el = $q(id); return el ? el.value.trim() : undefined; }; ['upN:alnew', 'upC:cap', 'upP:pp', 'upL:lieu', 'upB:by'].forEach(s => { const [id, k] = s.split(':'), x = g('#' + id); if (x !== undefined) UP[k] = x; }); }
  ['#phFile', '#phCam'].forEach(s => $q(s).onchange = e => { UP.files = UP.files.concat([...e.target.files].filter(f => /^image\//.test(f.type))); e.target.value = ''; if (!$q('#phMod').classList.contains('on')) $q('#phMod').classList.add('on'); upDraw(); });
  function send() {
    saveFields(); if (!UP.files.length) return; if (UP.al === '__new' && !UP.alnew) { toast("Écrivez le nom du nouvel album."); const n = $q('#upN'); if (n) n.focus(); return; }
    if (UP.by) LS('am_by', UP.by);
    const meta = { al: UP.al === '__new' ? '' : UP.al, alnew: UP.al === '__new' ? UP.alnew : '', cap: UP.cap || '', pp: UP.pp || '', lieu: UP.lieu || '', by: UP.by || '' };
    UP.files.forEach(f => Q.push({ f, meta })); $q('#phMod').classList.remove('on'); toast('Envoi en cours. Vous pouvez continuer à regarder les photos.', 3000); run();
  }
  function qDraw() { const b = $q('#phQ'); if (!Q.length) { b.classList.remove('on'); return; } b.classList.add('on'); const done = QI;
    b.innerHTML = `Envoi ${Math.min(done + 1, Q.length)} / ${Q.length}<span class="bar"><i style="width:${Math.round(done / Q.length * 100)}%"></i></span>${QF ? `<span style="color:#f3b3ab">${QF} en échec</span><button data-q="retry">Réessayer</button>` : ''}${QRUN ? '<button data-q="stop">Annuler</button>' : '<button data-q="ok">Fermer</button>'}`; }
  $q('#phQ').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const m = b.dataset.q; if (m === 'stop') QSTOP = true; if (m === 'ok') { Q = []; QI = 0; QF = 0; qDraw(); } if (m === 'retry') { Q.forEach(x => { if (x.err) { x.err = false; x.done = false; } }); QF = 0; QI = Q.filter(x => x.done).length; run(); } });
  async function run() {
    if (QRUN) return; QRUN = true; QSTOP = false; qDraw(); let ok = 0, newAl = '';
    for (const it of Q) { if (it.done) continue; if (QSTOP) break;
      try { const buf = await it.f.slice(0, 256 * 1024).arrayBuffer(); const t = exif(buf).t || it.f.lastModified || Date.now(); const data = await shrink(it.f);
        const m = Object.assign({}, it.meta); if (newAl) { m.al = newAl; m.alnew = ''; }
        const r = await api('g/up', Object.assign({ data, t }, m)); if (r.albums) G.albums = r.albums; if (m.alnew) newAl = r.al;
        delete r.albums; G.photos.push(r); S.mine.push({ id: r.id, th: r.th, cap: r.cap, up: r.up }); LS('am_mine', S.mine.slice(-300)); ok++; it.done = true; }
      catch (e) { it.err = true; it.done = true; QF++; }
      QI++; qDraw(); }
    QRUN = false; qDraw();
    if (ok) { toast(ok + ' photo' + (ok > 1 ? 's' : '') + ' envoyée' + (ok > 1 ? 's' : '') + ' avec succès.' + (G.mod && !ADM ? ' Alain va les regarder.' : ''), 5000); render(); }
    if (!QF && !QRUN) setTimeout(() => { if (!QRUN && !QF) { Q = []; QI = 0; qDraw(); } }, 4000);
  }

  /* ───────── Notre famille ───────── */
  const F = { p: (G.fam && G.fam.length ? G.fam : [{ id: 'p1', pn: 'Alain', nm: '', n: '', d: '', lieu: '', note: '', ph: '', par: [], cj: 'p2' }, { id: 'p2', pn: 'Evelyne', nm: '', n: '', d: '', lieu: '', note: '', ph: '', par: [], cj: 'p1' }]).map(x => Object.assign({ par: [], cj: '' }, x)), z: 1, q: '', sel: null, link: null, tmp: '' };
  let fid = 1 + F.p.reduce((m, x) => Math.max(m, +String(x.id).replace(/\D/g, '') || 0), 0);
  const fv = document.createElement('section'); fv.className = 'w-view'; fv.dataset.v = 'famille'; fv.id = 'wFamV';
  fv.innerHTML = `<div class="w-ph"><div class="w-row"><h1 class="w-h1" tabindex="-1">Notre famille</h1><p class="w-sub">${ADM ? "Touchez une personne pour modifier sa fiche, ou ajoutez quelqu'un." : 'Touchez une personne pour voir sa fiche.'}</p>
    <div class="ft-bar">${ADM ? '<button class="pri" data-f="add">＋ Ajouter une personne</button>' : ''}<input type="search" id="ftQ" placeholder="Chercher un prénom…" aria-label="Chercher un prénom"><span class="ft-z"><button data-f="zm" title="Réduire" aria-label="Réduire">−</button><button data-f="zp" title="Agrandir" aria-label="Agrandir">+</button></span><button data-f="print">Imprimer</button></div></div></div>
    <div class="ft-wrap" id="ftWrap"><div class="ft-in" id="ftIn"></div></div>`;
  $q('#web .w-view[data-v="contact"]').before(fv);
  const P = id => F.p.find(x => x.id === id), full = p => ((p.pn || '') + ' ' + (p.nm || '')).trim() || 'Sans nom', yrs = p => (p.n || p.d) ? (p.n || '?') + (p.d ? ' – ' + p.d : '') : '';
  function gens() { const g = {}, calc = (p, seen) => { if (g[p.id] != null) return g[p.id]; if (seen.has(p.id)) return 0; seen.add(p.id); const ps = p.par.map(P).filter(Boolean); g[p.id] = ps.length ? Math.max(...ps.map(x => calc(x, seen))) + 1 : 0; return g[p.id]; };
    F.p.forEach(p => calc(p, new Set())); F.p.forEach(p => { if (p.cj && P(p.cj)) { const m = Math.max(g[p.id], g[p.cj]); g[p.id] = g[p.cj] = m; } }); return g; }
  function fRender() {
    const g = gens(), rows = []; F.p.forEach(p => { (rows[g[p.id]] = rows[g[p.id]] || []).push(p); });
    const pc = p => `<div class="ft-p${F.q && full(p).toLowerCase().includes(F.q.toLowerCase()) ? ' hit' : ''}" data-id="${p.id}"><div class="av" style="${p.ph ? `background-image:url('${E(p.ph)}')` : ''}">${p.ph ? '' : E((p.pn || '?')[0])}</div><b>${E(full(p))}</b>${yrs(p) ? `<span>${E(yrs(p))}</span>` : ''}${p.lieu ? `<span>${E(p.lieu)}</span>` : ''}</div>`;
    $q('#ftIn').innerHTML = rows.map(r => { if (!r) return ''; const done = new Set(), parts = [];
      r.forEach(p => { if (done.has(p.id)) return; done.add(p.id); const c = p.cj && P(p.cj) && r.includes(P(p.cj)) ? P(p.cj) : null; if (c) { done.add(c.id); parts.push(`<div class="ft-cpl">${pc(p)}<span class="rg">💍</span>${pc(c)}</div>`); } else parts.push(pc(p)); });
      return `<div class="ft-gen">${parts.join('')}</div>`; }).join('') + '<svg class="ft-l" id="ftSvg"></svg>';
    $q('#ftIn').style.transform = `scale(${F.z})`; requestAnimationFrame(lines);
  }
  function lines() { const box = $q('#ftIn'), svg = $q('#ftSvg'); if (!svg || !box.offsetParent) return; const R = box.getBoundingClientRect(), s = F.z, pt = (el, top) => { const r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - R.left) / s, ((top ? r.top : r.bottom) - R.top) / s]; }; let h = '';
    F.p.forEach(ch => { const ps = ch.par.map(id => $q(`.ft-p[data-id="${id}"]`, box)).filter(Boolean), ce = $q(`.ft-p[data-id="${ch.id}"]`, box); if (!ps.length || !ce) return;
      const pp = ps.map(e => pt(e, false)), x0 = pp.reduce((a, b) => a + b[0], 0) / pp.length, y0 = Math.max(...pp.map(b => b[1])), [x1, y1] = pt(ce, true), ym = (y0 + 10 + y1) / 2;
      pp.forEach(([x, y]) => h += `<path d="M${x},${y} V${y0 + 10}" stroke="#e0c08a" stroke-width="3" fill="none"/>`);
      h += `<path d="M${Math.min(...pp.map(b => b[0]))},${y0 + 10} H${Math.max(...pp.map(b => b[0]))} M${x0},${y0 + 10} V${ym} H${x1} V${y1}" stroke="#d9a650" stroke-width="3" fill="none" stroke-linecap="round"/>`; });
    svg.innerHTML = h; }
  const famSave = () => api('fam', { people: F.p }).then(() => toast('Enregistré')).catch(() => toast("L'enregistrement a échoué. Réessayez."));
  function fForm(p, rel) {
    const M = $q('#phMod'), ro = !ADM; F.sel = p ? p.id : null; F.tmp = p ? p.ph : '';
    if (ro) { M.innerHTML = `<div class="bx"><div class="av" style="${p.ph ? `background-image:url('${E(p.ph)}')` : ''}"></div><h2 style="text-align:center">${E(full(p))}</h2><p style="text-align:center;color:#666">${E(yrs(p))}${p.lieu ? ' · ' + E(p.lieu) : ''}</p>${p.note ? `<p style="white-space:pre-wrap">${E(p.note)}</p>` : ''}<div class="row"><button class="ph-btn" data-m="x">Fermer</button></div></div>`; M.classList.add('on'); M.onclick = e => { if (e.target === M || e.target.closest('[data-m="x"]')) M.classList.remove('on'); }; return; }
    const pics = pub().slice(0, 40).map(x => x.th).concat(lbList().slice(0, 40).map(m => m.th || m.url)).filter(Boolean);
    M.innerHTML = `<div class="bx"><h2>${p ? 'Fiche de ' + E(full(p)) : 'Nouvelle personne'}</h2>${rel ? `<div style="color:#7a4d00">${E(rel)}</div>` : ''}<div class="av" id="ftAv" style="${F.tmp ? `background-image:url('${E(F.tmp)}')` : ''}"></div>
      <div class="two"><div><label for="fPn">Prénom(s)</label><input type="text" id="fPn" value="${E(p ? p.pn : '')}"></div><div><label for="fNm">Nom de famille</label><input type="text" id="fNm" value="${E(p ? p.nm : '')}"></div></div>
      <div class="two"><div><label for="fN">Année de naissance</label><input type="text" id="fN" inputmode="numeric" placeholder="ex. 1955" value="${E(p ? p.n : '')}"></div><div><label for="fD">Année de décès (si besoin)</label><input type="text" id="fD" inputmode="numeric" value="${E(p ? p.d : '')}"></div></div>
      <label for="fL">Lieu</label><input type="text" id="fL" value="${E(p ? p.lieu : '')}"><label for="fNo">Souvenirs, métier, anecdotes…</label><textarea id="fNo" rows="3">${E(p ? p.note : '')}</textarea>
      <label>Photo</label><div class="pick"><button class="ph-btn sec" data-m="fphoto">Choisir sur l'appareil</button></div><div class="hint">Ou touchez une photo de l'album :</div><div class="fpk">${pics.map(u => `<img src="${E(u)}" data-m="pk" alt="">`).join('')}</div>
      <div class="row"><button class="ph-btn sec" data-m="x">Fermer</button><button class="ph-btn" data-m="ok">Enregistrer</button></div>
      ${p ? `<div class="row" style="justify-content:flex-start"><button class="ph-btn sec" data-m="r-enfant">＋ Un enfant</button><button class="ph-btn sec" data-m="r-parent">＋ Un parent</button><button class="ph-btn sec" data-m="r-conjoint">＋ Conjoint(e)</button><button class="ph-btn sec" data-m="r-frere">＋ Frère / sœur</button><button class="ph-btn sec" data-m="rm" style="color:#b42318;border-color:#e7b4b0">Retirer de l'arbre</button></div>` : ''}<input type="file" id="fFile" accept="image/*" hidden></div>`;
    M.classList.add('on');
    $q('#fFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { toast('Envoi de la photo…'); const r = await api('fam/photo', { data: await shrink(f) }); F.tmp = r.url; $q('#ftAv').style.backgroundImage = `url('${r.url}')`; toast('Photo ajoutée'); } catch (x) { toast("La photo n'a pas pu être envoyée."); } };
    M.onclick = e => { const b = e.target.closest('[data-m]'); if (e.target === M) { M.classList.remove('on'); return; } if (!b) return; const m = b.dataset.m, O = P(F.sel);
      if (m === 'x') M.classList.remove('on'); else if (m === 'fphoto') $q('#fFile').click(); else if (m === 'pk') { F.tmp = b.src; $q('#ftAv').style.backgroundImage = `url('${b.src}')`; }
      else if (m === 'ok') { const vv = { pn: $q('#fPn').value.trim(), nm: $q('#fNm').value.trim(), n: $q('#fN').value.trim(), d: $q('#fD').value.trim(), lieu: $q('#fL').value.trim(), note: $q('#fNo').value.trim(), ph: F.tmp };
        if (!vv.pn && !vv.nm) { $q('#fPn').focus(); return; } let q = P(F.sel);
        if (q) Object.assign(q, vv); else { q = Object.assign({ id: 'p' + fid++, par: [], cj: '' }, vv); F.p.push(q);
          if (F.link) { const [k, o] = F.link, X = P(o); if (k === 'enfant') q.par = [o].concat(X.cj ? [X.cj] : []); if (k === 'parent') { X.par.push(q.id); const oc = X.par.find(x => x !== q.id); if (oc && P(oc) && !P(oc).cj) { q.cj = oc; P(oc).cj = q.id; } } if (k === 'conjoint') { q.cj = o; X.cj = q.id; } if (k === 'frere') q.par = X.par.slice(); } }
        F.link = null; M.classList.remove('on'); fRender(); famSave(); }
      else if (m.startsWith('r-')) { const k = m.slice(2); if (k === 'parent' && O.par.length >= 2) return toast('Cette personne a déjà deux parents.'); if (k === 'conjoint' && O.cj) return toast('Cette personne a déjà un conjoint.'); if (k === 'frere' && !O.par.length) return toast("Ajoutez d'abord un parent."); F.link = [k, O.id]; fForm(null, { enfant: 'Enfant de ', parent: 'Parent de ', conjoint: 'Conjoint(e) de ', frere: 'Frère ou sœur de ' }[k] + full(O)); }
      else if (m === 'rm') { if (!confirm(`Retirer ${full(O)} de l'arbre ?`)) return; F.p = F.p.filter(x => x !== O); F.p.forEach(x => { x.par = x.par.filter(i => i !== O.id); if (x.cj === O.id) x.cj = ''; }); M.classList.remove('on'); fRender(); famSave(); } };
  }
  fv.addEventListener('click', e => { const c = e.target.closest('.ft-p'); if (c) return fForm(P(c.dataset.id)); const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f;
    if (f === 'add') { F.link = null; fForm(null); } else if (f === 'zm') { F.z = Math.max(.5, F.z - .15); fRender(); } else if (f === 'zp') { F.z = Math.min(1.6, F.z + .15); fRender(); } else if (f === 'print') window.print(); });
  $q('#ftQ').oninput = e => { F.q = e.target.value; fRender(); const h = $q('#ftIn .ft-p.hit'); if (h) h.scrollIntoView({ block: 'center', inline: 'center' }); };
  (() => { const w = $q('#ftWrap'); let d = null; w.addEventListener('pointerdown', e => { if (e.target.closest('.ft-p')) return; d = [e.clientX, e.clientY, w.scrollLeft, w.scrollTop]; }); addEventListener('pointermove', e => { if (d) { w.scrollLeft = d[2] - (e.clientX - d[0]); w.scrollTop = d[3] - (e.clientY - d[1]); } }); addEventListener('pointerup', () => d = null); })();

  /* ───────── intégration ───────── */
  const ov = window.webView; window.webView = function (x) { ov(x); if (x === 'photos') render(); if (x === 'famille') fRender(); };
  window.amPhotosOpen = id => { webView('photos'); if (id) setTimeout(() => lbOpen(id), 50); };
  if (location.hash.startsWith('#photo=')) setTimeout(() => window.amPhotosOpen(location.hash.slice(7)), 300); else if (location.hash === '#photos') setTimeout(() => webView('photos'), 300);
})();

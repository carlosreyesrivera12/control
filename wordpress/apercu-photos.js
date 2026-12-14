/* APERÇU « Photos » pour albode.fr/mariage — script de démonstration (rien n'est enregistré sur le site).
   Renomme « La galerie » en « Mariage » et ajoute l'onglet « Photos » à sa droite. */
(function () {
  if (document.getElementById('wPhotosV')) { webView('photos'); return; }
  const $q = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const fmtD = t => { const d = new Date(t); return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear(); };
  const fmtM = t => { const d = new Date(t); return MOIS[d.getMonth()].replace(/^./, c => c.toUpperCase()) + ' ' + d.getFullYear(); };

  /* 1) menu : « La galerie » → « Mariage » + nouvel onglet « Photos » */
  const gal = $q('#web .w-nav a[data-v="gal"]');
  const nav = document.createElement('a'); nav.dataset.v = 'photos'; nav.textContent = 'Photos'; nav.onclick = () => webView('photos');
  gal.after(nav);

  /* 2) données de l'aperçu (en mémoire seulement) */
  const S = { cats: [{ id: 'c1', n: 'Mairie de Rennes' }, { id: 'c2', n: 'La fête' }, { id: 'c3', n: 'En famille' }], ph: [], view: 'cats', cat: null, q: '', sort: 'date', sel: new Set(), selMode: false, pending: [] };
  let nid = 1;
  // photos d'exemple : quelques photos du mariage déjà sur le site
  lbList().slice(0, 14).forEach((m, i) => S.ph.push({ id: 'x' + nid++, url: m.url, th: m.th || m.url, cat: S.cats[i % 3].id, t: Date.UTC(2026, 6, 12 + (i % 3), 11 + i % 8), lieu: ['Mairie de Rennes', 'Ferme des Gallets', 'Rennes'][i % 3], cap: m.cap || '', by: ['Marie', 'Paul', 'Alain'][i % 3], fav: false, ok: true }));

  /* 3) styles */
  const st = document.createElement('style'); st.textContent = `
#web .w-nav a{white-space:nowrap}
#wPhotosV .pp-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;margin:28px 0 4px}#wPhotosV #ppDD{display:contents}#wPhotosV .pp-cta{text-align:center;margin-top:26px}#wPhotosV .pp-cta .pp-b{height:56px;padding:0 34px;font-size:19px}
#wPhotosV #ppZone{position:relative}#wPhotosV .pp-over{display:none;position:absolute;inset:0;z-index:5;background:rgba(253,240,216,.92);border:3px dashed #e6cfa6;border-radius:20px;align-items:center;justify-content:center;font-size:24px;font-weight:700;color:#7a4d00}#wPhotosV #ppZone.drag .pp-over{display:flex}
#wPhotosV .pp-bar input[type=search]{height:48px;width:200px;border:1.5px solid #ddd;border-radius:999px;padding:0 20px;font:inherit;font-size:18px}
#wPhotosV .pp-bar select{height:52px;border:1.5px solid #ddd;border-radius:999px;padding:0 16px;font:inherit;font-size:18px;background:#fff}
#wPhotosV .pp-tabs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px}
#wPhotosV .pp-tabs button,#wPhotosV .pp-b{height:48px;padding:0 22px;border-radius:999px;border:1.5px solid #e3e3e3;background:#fff;font:inherit;font-size:18px;font-weight:700;color:#444;cursor:pointer}
#wPhotosV .pp-tabs button.on{background:var(--gold);border-color:var(--gold);color:#fff}
#wPhotosV .pp-add{background:var(--gold)!important;border-color:var(--gold)!important;color:#fff!important}
#wPhotosV .pp-drop{border:3px dashed #e6cfa6;border-radius:20px;background:#fffaf0;padding:28px;text-align:center;font-size:19px;color:#7a4d00;margin:18px 0;cursor:pointer}
#wPhotosV .pp-drop.on{background:#fdf0d8}
#wPhotosV .pp-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:22px;margin:24px 0}
#wPhotosV .pp-cat{background:#fff;border:1px solid var(--cline);border-radius:18px;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.06);cursor:pointer;transition:transform .25s,box-shadow .25s}
#wPhotosV .pp-cat:hover{transform:translateY(-4px);box-shadow:0 16px 32px rgba(0,0,0,.11)}
#wPhotosV .pp-cat .cv{height:190px;display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr;gap:3px;background:#f1ede6}
#wPhotosV .pp-cat .cv img{width:100%;height:100%;object-fit:cover;display:block}
#wPhotosV .pp-cat .cv img:first-child{grid-row:1/3}
#wPhotosV .pp-cat .nm{display:flex;align-items:center;gap:8px;padding:14px 16px}
#wPhotosV .pp-cat .nm b{flex:1;font-family:Caveat,cursive;font-size:32px;line-height:1;color:#1a1a1a}
#wPhotosV .pp-cat .nm small{font-size:17px;color:#666}
#wPhotosV .pp-ic{width:44px;height:44px;border-radius:50%;border:1px solid #e3e3e3;background:#fff;font-size:18px;cursor:pointer}
#wPhotosV .pp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;margin:16px 0 30px}
#wPhotosV .pp-ph{position:relative;background:#fff;border:1px solid var(--cline);border-radius:14px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.06)}
#wPhotosV .pp-ph .im{height:200px;background:#f1ede6;position:relative;overflow:hidden;cursor:zoom-in}
#wPhotosV .pp-ph .im img{width:100%;height:100%;object-fit:contain;display:block}
#wPhotosV .pp-ph .meta{padding:10px 12px;font-size:16px;line-height:1.45;color:#555}
#wPhotosV .pp-ph .meta b{color:#333}
#wPhotosV .pp-ph .fav{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.92);font-size:22px;cursor:pointer}
#wPhotosV .pp-ph .ck{position:absolute;top:8px;left:8px;width:30px;height:30px;accent-color:#edb059;display:none}
#wPhotosV.sel .pp-ph .ck{display:block}
#wPhotosV .pp-ph .wait{position:absolute;left:8px;bottom:8px;background:#fff3cd;color:#7a4d00;border-radius:999px;padding:4px 10px;font-size:14px;font-weight:700}
#wPhotosV .pp-h3{font-family:Caveat,cursive;font-size:40px;color:#1a1a1a;margin:34px 0 4px;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
#wPhotosV .pp-h3 small{font-family:'Open Sans',Arial,sans-serif;font-size:17px;color:#666}
#wPhotosV .pp-selbar{position:sticky;bottom:16px;z-index:20;display:none;gap:10px;flex-wrap:wrap;justify-content:center;background:#111;color:#fff;border-radius:999px;padding:10px 16px;margin:0 auto;width:max-content;max-width:100%;box-shadow:0 12px 30px rgba(0,0,0,.3)}
#wPhotosV.sel .pp-selbar{display:flex}
#wPhotosV .pp-selbar .w-dd{height:44px;font-size:16px}#wPhotosV .pp-selbar>button{height:44px;border-radius:999px;border:0;padding:0 16px;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
#wPhotosV .pp-note{background:#eef6ff;border:1px solid #cfe3ff;color:#245;border-radius:12px;padding:12px 16px;font-size:16px;text-align:center;margin:10px auto 0;max-width:760px}
#ppMod{position:fixed;inset:0;z-index:400;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:16px}
#ppMod.on{display:flex}
#ppMod .bx{background:#fff;border-radius:20px;width:min(860px,100%);max-height:92vh;overflow:auto;padding:28px;font-family:'Open Sans',Arial,sans-serif;font-size:18px;color:#444}
#ppMod h2{font-family:Caveat,cursive;font-size:44px;margin:0 0 10px;color:#1a1a1a}
#ppMod label{display:block;font-weight:700;margin:16px 0 6px}
#ppMod .pp-catdd{width:100%;justify-content:space-between;border-radius:12px;height:52px;border:1.5px solid #ddd;background:#fff;font:inherit;font-size:18px;display:flex;align-items:center;padding:0 14px;cursor:pointer}#ppMod .pp-catdd svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}
#ppMod input[type=text]{width:100%;height:52px;border:1.5px solid #ddd;border-radius:12px;padding:0 14px;font:inherit;font-size:18px;box-sizing:border-box}
#ppMod .th{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin:12px 0}
#ppMod .th div{border:1px solid #eee;border-radius:10px;overflow:hidden;font-size:13px;text-align:center;color:#666}
#ppMod .th img{width:100%;height:90px;object-fit:cover;display:block}
#ppMod .row{display:flex;gap:12px;justify-content:flex-end;margin-top:22px;flex-wrap:wrap}
#ppMod .row button{height:54px;padding:0 26px;border-radius:999px;border:2px solid #edb059;background:#fff;font:inherit;font-size:18px;font-weight:700;cursor:pointer;color:#7a4d00}
#ppMod .row .ok{background:#edb059;color:#fff}
#ppMod .prog{height:8px;background:#eee;border-radius:8px;overflow:hidden;margin-top:14px;display:none}
#ppMod .prog i{display:block;height:100%;width:0;background:#edb059;transition:width .2s}
#ppLb{position:fixed;inset:0;z-index:410;background:rgba(0,0,0,.92);display:none;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:'Open Sans',Arial,sans-serif}
#ppLb.on{display:flex}#ppLb img{max-width:92vw;max-height:76vh;border-radius:12px}
#ppLb .c{margin-top:14px;font-size:19px;text-align:center}#ppLb button{position:absolute;width:56px;height:56px;border-radius:50%;border:0;background:#fff;font-size:24px;cursor:pointer}
@media(max-width:760px){#wPhotosV .pp-bar input[type=search]{min-width:0;width:100%}#wPhotosV .pp-grid{grid-template-columns:1fr 1fr;gap:10px}#wPhotosV .pp-ph .im{height:150px}}`;
  document.head.appendChild(st);

  /* 4) la vue Photos */
  const v = document.createElement('section'); v.className = 'w-view'; v.dataset.v = 'photos'; v.id = 'wPhotosV';
  v.innerHTML = `<div class="w-ph"><div class="w-row"><h1 class="w-h1" tabindex="-1">Photos</h1><p class="w-sub">Partagez vos photos du mariage. Choisissez-les sur votre téléphone ou votre ordinateur, une ou plusieurs à la fois.</p>
    <input type="file" id="ppFile" accept="image/*" multiple hidden>
    <div class="pp-cta"><button class="pp-b pp-add" id="ppDrop">＋ Ajouter des photos</button></div>
    <div class="pp-bar"><span id="ppDD"></span><input type="search" id="ppQ" placeholder="Rechercher…"><button class="pp-b" id="ppSelB">Sélectionner</button><button class="pp-b" id="ppPlay">▶ Diaporama</button></div>
    </div></div>
    <div class="w-galv" id="ppZone"><div class="pp-over">Déposez les photos ici</div><div class="w-row" id="ppBody"></div></div>
    <div class="pp-selbar" id="ppSelBar"></div>`;
  $q('#web .w-view[data-v="contact"]').before(v);
  const mod = document.createElement('div'); mod.id = 'ppMod'; $q('#web').appendChild(mod);
  const lb = document.createElement('div'); lb.id = 'ppLb'; $q('#web').appendChild(lb);

  /* EXIF : date de prise de vue et GPS (JPEG) */
  function exif(buf) {
    const d = new DataView(buf); if (d.getUint16(0) !== 0xFFD8) return {}; let o = 2;
    while (o < d.byteLength - 4) { const m = d.getUint16(o), l = d.getUint16(o + 2); if (m === 0xFFE1 && d.getUint32(o + 4) === 0x45786966) return tiff(d, o + 10); o += 2 + l; }
    return {};
  }
  function tiff(d, t) {
    const le = d.getUint16(t) === 0x4949, u16 = p => d.getUint16(p, le), u32 = p => d.getUint32(p, le), r = {};
    const ifd = (p, cb) => { const n = u16(p); for (let i = 0; i < n; i++) { const e = p + 2 + i * 12; cb(u16(e), e); } };
    const str = (e) => { const c = u32(e + 4), off = c > 4 ? t + u32(e + 8) : e + 8; let s = ''; for (let i = 0; i < c - 1; i++) s += String.fromCharCode(d.getUint8(off + i)); return s; };
    const rat3 = (e) => { const off = t + u32(e + 8), v = i => u32(off + i * 8) / u32(off + i * 8 + 4); return v(0) + v(1) / 60 + v(2) / 3600; };
    let exP = 0, gpP = 0; ifd(t + u32(t + 4), (tag, e) => { if (tag === 0x8769) exP = t + u32(e + 8); if (tag === 0x8825) gpP = t + u32(e + 8); });
    if (exP) ifd(exP, (tag, e) => { if (tag === 0x9003) { const m = str(e).match(/(\d+):(\d+):(\d+) (\d+):(\d+)/); if (m) r.t = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime(); } });
    if (gpP) { let la, lo, ns = 'N', ew = 'E'; ifd(gpP, (tag, e) => { if (tag === 1) ns = String.fromCharCode(d.getUint8(e + 8)); if (tag === 2) la = rat3(e); if (tag === 3) ew = String.fromCharCode(d.getUint8(e + 8)); if (tag === 4) lo = rat3(e); });
      if (la && lo) { r.lat = ns === 'S' ? -la : la; r.lon = ew === 'W' ? -lo : lo; } }
    return r;
  }

  /* rendu */
  const catN = id => (S.cats.find(c => c.id === id) || {}).n || 'Sans catégorie';
  const match = p => !S.q || (catN(p.cat) + ' ' + p.lieu + ' ' + p.cap + ' ' + p.by + ' ' + fmtD(p.t)).toLowerCase().includes(S.q.toLowerCase());
  function sorted(a) { const s = S.sort; return a.slice().sort((x, y) => s === 'dateR' ? y.t - x.t : s === 'add' ? y.add - x.add : s === 'fav' ? (y.fav - x.fav) || (x.t - y.t) : x.t - y.t); }
  const card = p => `<figure class="pp-ph w-tilt" data-tilt="5"><input type="checkbox" class="ck" ${S.sel.has(p.id) ? 'checked' : ''} onchange="PP.tog('${p.id}',this.checked)"><div class="im" onclick="PP.open('${p.id}')"><img src="${p.th}" alt="" loading="lazy">${p.ok ? '' : '<span class="wait">En attente de validation</span>'}</div><button class="fav" title="J'aime" onclick="PP.fav('${p.id}')">${p.fav ? '❤️' : '🤍'}</button><figcaption class="meta">${p.cap ? `<b>${E(p.cap)}</b><br>` : ''}${fmtD(p.t)}${p.lieu ? ' · ' + E(p.lieu) : ''}<br><span style="color:#888">par ${E(p.by)}</span></figcaption></figure>`;
  function render() {
    $q('#ppDD').innerHTML = wDD('ppview', 'Afficher', [{ v: 'cats', t: 'Par catégorie' }, { v: 'date', t: 'Par date' }, { v: 'lieu', t: 'Par lieu' }, { v: 'fav', t: 'Préférées' }, { v: 'all', t: 'Toutes' }], S.view, v => PP.view(v))
      + wDD('ppsort', 'Trier', [{ v: 'date', t: 'Plus anciennes' }, { v: 'dateR', t: 'Plus récentes' }, { v: 'add', t: 'Ajoutées récemment' }, { v: 'fav', t: 'Préférées d\'abord' }], S.sort, v => { S.sort = v; render(); });
    const P = sorted(S.ph.filter(match)), B = $q('#ppBody'); let h = '';
    if (S.cat) {
      const a = P.filter(p => p.cat === S.cat);
      h = `<div class="pp-h3"><button class="pp-b" onclick="PP.cat(null)">← Catégories</button>${E(catN(S.cat))} <small>— ${a.length} photo${a.length > 1 ? 's' : ''}</small><button class="pp-ic" title="Renommer" onclick="PP.ren('${S.cat}')">✎</button></div><div class="pp-grid">${a.map(card).join('') || '<p>Aucune photo pour le moment.</p>'}</div>`;
    } else if (S.view === 'cats') {
      h = `<div class="pp-cats">${S.cats.map(c => { const a = sorted(S.ph.filter(p => p.cat === c.id && match(p))); const im = a.slice(0, 3).map(p => `<img src="${p.th}" alt="">`).join('') || '<div style="grid-row:1/3;display:flex;align-items:center;justify-content:center;color:#aaa">Vide</div>';
        return `<div class="pp-cat" onclick="PP.cat('${c.id}')"><div class="cv">${im}</div><div class="nm"><b>${E(c.n)}</b><small>${a.length}</small><button class="pp-ic" title="Renommer" onclick="event.stopPropagation();PP.ren('${c.id}')">✎</button><button class="pp-ic" title="Supprimer la catégorie" onclick="event.stopPropagation();PP.del('${c.id}')">🗑</button></div></div>`; }).join('')}
        <div class="pp-cat" onclick="PP.newCat()" style="display:flex;align-items:center;justify-content:center;min-height:250px;font-size:19px;font-weight:700;color:#7a4d00;text-align:center;padding:0 16px">＋ Nouvelle catégorie</div></div>`;
    } else if (S.view === 'date' || S.view === 'lieu') {
      const g = {}; P.forEach(p => { const k = S.view === 'date' ? fmtM(p.t) : (p.lieu || 'Lieu inconnu'); (g[k] = g[k] || []).push(p); });
      h = Object.keys(g).map(k => `<div class="pp-h3">${E(k)} <small>— ${g[k].length} photo${g[k].length > 1 ? 's' : ''}</small></div><div class="pp-grid">${g[k].map(card).join('')}</div>`).join('') || '<p>Aucune photo.</p>';
    } else { const a = S.view === 'fav' ? P.filter(p => p.fav) : P; h = `<div class="pp-grid">${a.map(card).join('') || '<p>Aucune photo.</p>'}</div>`; }
    B.innerHTML = h; v.classList.toggle('sel', S.selMode);
    $q('#ppSelBar').innerHTML = `<span style="align-self:center;padding:0 8px">${S.sel.size} sélectionnée(s)</span>${wDD('ppmv', 'Déplacer vers', S.cats.map(c => ({ v: c.id, t: c.n })), null, v => { S.ph.forEach(p => { if (S.sel.has(p.id)) p.cat = v; }); S.sel.clear(); render(); })}<button onclick="PP.dl()">Télécharger</button><button onclick="PP.rm()">Retirer</button><button onclick="PP.selOff()">Terminer</button>`;
  }

  /* fenêtre d'ajout */
  function openAdd(files) {
    files = [...files].filter(f => /^image\//.test(f.type)); if (!files.length) return;
    S.pending = files.map(f => ({ f, url: URL.createObjectURL(f), t: f.lastModified, lat: null, lon: null }));
    mod.innerHTML = `<div class="bx"><h2>Ajouter ${files.length} photo${files.length > 1 ? 's' : ''}</h2><div class="th">${S.pending.map((p, i) => `<div><img src="${p.url}" alt=""><span id="ppT${i}">…</span></div>`).join('')}</div>
      <label>Dans quelle catégorie ?</label><div id="ppCatW"></div>
      <div id="ppNewW" style="display:none"><label for="ppNew">Nom de la nouvelle catégorie</label><input type="text" id="ppNew" placeholder="Par exemple : Le vin d'honneur"></div>
      <label for="ppLieu">Lieu (facultatif)</label><input type="text" id="ppLieu" placeholder="Par exemple : Mairie de Rennes">
      <label for="ppCap">Légende (facultatif)</label><input type="text" id="ppCap" placeholder="Un petit mot pour ces photos">
      <label for="ppBy">Votre prénom</label><input type="text" id="ppBy" placeholder="Par exemple : Marie">
      <div class="prog" id="ppProg"><i></i></div>
      <div class="row"><button onclick="PP.close()">Annuler</button><button class="ok" onclick="PP.save()">Ajouter les photos</button></div></div>`;
    mod.classList.add('on');
    S.upCat = S.cat || S.cats[0].id; const catDD = () => { $q('#ppCatW').innerHTML = wDD('ppcat', '', S.cats.map(c => ({ v: c.id, t: c.n })).concat([{ h: 'Autres choix' }, { v: '__new', t: 'Créer une nouvelle catégorie…' }, { v: '__auto', t: 'Classer automatiquement par date' }]), S.upCat, v => { S.upCat = v; catDD(); $q('#ppNewW').style.display = v === '__new' ? 'block' : 'none'; if (v === '__new') $q('#ppNew').focus(); }, 'pp-catdd'); }; catDD();
    S.pending.forEach((p, i) => p.f.slice(0, 256 * 1024).arrayBuffer().then(b => { try { Object.assign(p, exif(b)); } catch (x) { } $q('#ppT' + i).textContent = fmtD(p.t) + (p.lat ? ' · GPS' : ''); }));
  }
  $q('#ppDrop').onclick = () => $q('#ppFile').click();
  const Z = $q('#ppZone'); let dc = 0;
  Z.addEventListener('dragenter', e => { e.preventDefault(); dc++; Z.classList.add('drag'); }); Z.addEventListener('dragover', e => e.preventDefault());
  Z.addEventListener('dragleave', () => { if (--dc <= 0) { dc = 0; Z.classList.remove('drag'); } }); Z.addEventListener('drop', e => { e.preventDefault(); dc = 0; Z.classList.remove('drag'); openAdd(e.dataTransfer.files); });
  $q('#ppFile').onchange = e => { openAdd(e.target.files); e.target.value = ''; };
  $q('#ppQ').oninput = e => { S.q = e.target.value; render(); };
  $q('#ppSelB').onclick = () => { S.selMode = !S.selMode; S.sel.clear(); render(); };
  $q('#ppPlay').onclick = () => { const a = sorted(S.ph.filter(match)); if (a.length) PP.open(a[0].id, true); };

  let LB = [], LI = 0, LT = null;
  window.PP = {
    view: k => { S.view = k; S.cat = null; render(); }, cat: id => { S.cat = id; render(); },
    fav: id => { const p = S.ph.find(x => x.id === id); p.fav = !p.fav; render(); },
    tog: (id, on) => { on ? S.sel.add(id) : S.sel.delete(id); render(); }, selOff: () => { S.selMode = false; S.sel.clear(); render(); },
    rm: () => { if (!S.sel.size) return; S.ph = S.ph.filter(p => !S.sel.has(p.id)); S.sel.clear(); render(); },
    dl: () => alert('Aperçu : le téléchargement (fichier ZIP) sera disponible dans la version finale.'),
    ren: id => { const c = S.cats.find(x => x.id === id), n = prompt('Nouveau nom de la catégorie :', c.n); if (n && n.trim()) { c.n = n.trim(); render(); } },
    del: id => { const c = S.cats.find(x => x.id === id), k = S.ph.filter(p => p.cat === id).length; if (!confirm(`Supprimer la catégorie « ${c.n} » ?` + (k ? `\nSes ${k} photo(s) restent dans « Sans catégorie ».` : ''))) return; S.ph.forEach(p => { if (p.cat === id) p.cat = ''; }); S.cats = S.cats.filter(x => x.id !== id); render(); },
    newCat: () => { const n = prompt('Nom de la nouvelle catégorie :'); if (n && n.trim()) { S.cats.push({ id: 'c' + nid++, n: n.trim() }); render(); } },
    close: () => { mod.classList.remove('on'); },
    save: () => {
      let cat = S.upCat;
      if (cat === '__new') { const n = $q('#ppNew').value.trim(); if (!n) { $q('#ppNew').focus(); return; } cat = 'c' + nid++; S.cats.push({ id: cat, n }); }
      const lieu = $q('#ppLieu').value.trim(), cap = $q('#ppCap').value.trim(), by = $q('#ppBy').value.trim() || 'Invité', pr = $q('#ppProg'); pr.style.display = 'block';
      let i = 0; const step = () => { const p = S.pending[i];
        let c = cat; if (cat === '__auto') { const n = fmtD(p.t); let x = S.cats.find(z => z.n === n); if (!x) { x = { id: 'c' + nid++, n }; S.cats.push(x); } c = x.id; }
        S.ph.push({ id: 'x' + nid++, url: p.url, th: p.url, cat: c, t: p.t, lieu: lieu || (p.lat ? `GPS ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}` : ''), cap, by, fav: false, ok: AMD.admin, add: Date.now() + i });
        i++; pr.firstChild.style.width = (i / S.pending.length * 100) + '%'; if (i < S.pending.length) setTimeout(step, 120); else setTimeout(() => { mod.classList.remove('on'); S.view = 'cats'; S.cat = cat.startsWith('__') ? null : cat; render(); }, 300); };
      step();
    },
    open: (id, play) => { LB = sorted(S.ph.filter(match)); LI = Math.max(0, LB.findIndex(p => p.id === id)); lb.classList.add('on'); PP.show(); clearInterval(LT); if (play) LT = setInterval(() => PP.go(1), 4000); },
    show: () => { const p = LB[LI]; lb.innerHTML = `<button style="top:20px;right:20px" onclick="PP.lbX()" title="Fermer">✕</button><button style="left:20px;top:50%" onclick="PP.go(-1,1)" title="Photo précédente">‹</button><img src="${p.url}" alt=""><div class="c">${p.cap ? E(p.cap) + '<br>' : ''}${fmtD(p.t)}${p.lieu ? ' · ' + E(p.lieu) : ''} · ${E(catN(p.cat))}<br>Photo ${LI + 1} sur ${LB.length}</div><button style="right:20px;top:50%" onclick="PP.go(1,1)" title="Photo suivante">›</button>`; },
    go: (d, man) => { if (man) clearInterval(LT); LI = (LI + d + LB.length) % LB.length; PP.show(); }, lbX: () => { clearInterval(LT); lb.classList.remove('on'); }
  };
  render();

  /* ═══ ARBRE GÉNÉALOGIQUE (aperçu) ═══ */
  window.WNAVX.push({ v: 'famille', t: 'Notre famille' });
  const F = { p: [
      { id: 'p1', pn: 'Alain', nm: '', n: '', d: '', lieu: 'Rennes', ph: lbList()[0] ? lbList()[0].th : '', note: '', par: [], cj: 'p2' },
      { id: 'p2', pn: 'Evelyne', nm: '', n: '', d: '', lieu: 'Rennes', ph: '', note: '', par: [], cj: 'p1' } ], z: 1, q: '', sel: null };
  let fid = 3;
  const st2 = document.createElement('style'); st2.textContent = `
#wFamV .ft-bar{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:22px 0}
#wFamV .ft-z{display:inline-flex}#wFamV .ft-z button{width:48px;padding:0!important}#wFamV .ft-z button:first-child{border-radius:999px 0 0 999px}#wFamV .ft-z button:last-child{border-radius:0 999px 999px 0;margin-left:-1.5px}
#wFamV .ft-bar button,#wFamV .ft-bar input{height:48px;border-radius:999px;border:1.5px solid #e3e3e3;background:#fff;font:inherit;font-size:18px;font-weight:700;padding:0 20px;cursor:pointer}
#wFamV .ft-bar input{font-weight:400;min-width:260px;cursor:text}
#wFamV .ft-wrap{overflow:auto;background:var(--cream);border-top:1px solid #f1e9da;border-bottom:1px solid #f1e9da;padding:30px 0 50px;cursor:grab}
#wFamV .ft-in{position:relative;transform-origin:top center;margin:0 auto;width:max-content;min-width:100%}
#wFamV .ft-gen{display:flex;gap:70px;justify-content:center;margin:0 40px 90px;position:relative;z-index:1}
#wFamV .ft-genT{position:absolute;left:-10px;top:-34px;font-family:Caveat,cursive;font-size:28px;color:#9a6715}
#wFamV .ft-cpl{display:flex;gap:18px;align-items:center}
#wFamV .ft-cpl .rings{font-size:24px}
#wFamV .ft-p{width:190px;background:#fff;border:1px solid var(--cline);border-radius:18px;box-shadow:0 10px 24px rgba(0,0,0,.08);text-align:center;padding:16px 12px 14px;cursor:pointer;transition:transform .25s,box-shadow .25s}
#wFamV .ft-p:hover{transform:translateY(-4px);box-shadow:0 18px 34px rgba(0,0,0,.13)}
#wFamV .ft-p.hit{outline:4px solid #edb059;outline-offset:3px}
#wFamV .ft-p .av{width:96px;height:96px;border-radius:50%;margin:0 auto 10px;background:#f1ede6 center/cover no-repeat;border:4px solid #fff;box-shadow:0 0 0 2px #edb059;display:flex;align-items:center;justify-content:center;font-family:Caveat,cursive;font-size:42px;color:#9a6715}
#wFamV .ft-p b{display:block;font-size:19px;color:#1a1a1a;line-height:1.25}
#wFamV .ft-p span{display:block;font-size:16px;color:#666;margin-top:4px}
#wFamV svg.ft-l{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
#ftMod{position:fixed;inset:0;z-index:400;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:16px}
#ftMod.on{display:flex}
#ftMod .bx{background:#fff;border-radius:20px;width:min(640px,100%);max-height:92vh;overflow:auto;padding:26px;font-family:'Open Sans',Arial,sans-serif;font-size:18px;color:#444}
#ftMod h2{font-family:Caveat,cursive;font-size:42px;margin:0 0 6px;color:#1a1a1a}
#ftMod label{display:block;font-weight:700;margin:14px 0 6px}
#ftMod input,#ftMod textarea,#ftMod select{width:100%;box-sizing:border-box;min-height:50px;border:1.5px solid #ddd;border-radius:12px;padding:10px 14px;font:inherit;font-size:18px}
#ftMod .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#ftMod .av{width:110px;height:110px;border-radius:50%;background:#f1ede6 center/cover;margin:6px auto;border:4px solid #fff;box-shadow:0 0 0 2px #edb059}
#ftMod .pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;max-height:160px;overflow:auto;margin-top:8px}
#ftMod .pick img{width:100%;height:70px;object-fit:cover;border-radius:8px;cursor:pointer}
#ftMod .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
#ftMod .acts button{flex:1;min-height:52px;border-radius:999px;border:2px solid #edb059;background:#fff;color:#7a4d00;font:inherit;font-size:17px;font-weight:700;cursor:pointer;padding:0 14px}
#ftMod .acts .ok{background:#edb059;color:#fff}#ftMod .acts .rm{border-color:#e7b4b0;color:#b42318}
@media(max-width:760px){#wFamV .ft-p{width:150px}#wFamV .ft-gen{gap:30px}#ftMod .two{grid-template-columns:1fr}}`;
  document.head.appendChild(st2);
  const fv = document.createElement('section'); fv.className = 'w-view'; fv.dataset.v = 'famille'; fv.id = 'wFamV';
  fv.innerHTML = `<div class="w-ph"><div class="w-row"><h1 class="w-h1" tabindex="-1">Notre famille</h1><p class="w-sub">L'arbre de la famille, avec les photos de chacun. Touchez une personne pour voir sa fiche ou la modifier.</p><div class="ft-bar"><button id="ftAdd" class="pp-b pp-add">＋ Ajouter une personne</button><input type="search" id="ftQ" placeholder="Chercher un prénom…"><span class="ft-z"><button id="ftZm" title="Réduire">−</button><button id="ftZp" title="Agrandir">+</button></span><button id="ftPr">Imprimer</button></div></div></div>
    <div class="ft-wrap" id="ftWrap"><div class="ft-in" id="ftIn"></div></div>`;
  $q('#web .w-view[data-v="contact"]').before(fv);
  const fm = document.createElement('div'); fm.id = 'ftMod'; $q('#web').appendChild(fm);
  const P = id => F.p.find(x => x.id === id), full = p => (p.pn + ' ' + p.nm).trim() || 'Sans nom';
  const yrs = p => p.n || p.d ? (p.n || '?') + (p.d ? ' – ' + p.d : '') : '';
  function gens() { const g = {}, calc = (p, seen = new Set()) => { if (g[p.id] != null) return g[p.id]; if (seen.has(p.id)) return 0; seen.add(p.id); const ps = p.par.map(P).filter(Boolean); g[p.id] = ps.length ? Math.max(...ps.map(x => calc(x, seen))) + 1 : 0; return g[p.id]; };
    F.p.forEach(p => calc(p)); F.p.forEach(p => { if (p.cj && P(p.cj)) { const m = Math.max(g[p.id], g[p.cj]); g[p.id] = g[p.cj] = m; } }); return g; }
  function fRender() {
    const g = gens(), rows = []; F.p.forEach(p => { (rows[g[p.id]] = rows[g[p.id]] || []).push(p); });
    const names = ['Grands-parents et aînés', 'Parents', 'Enfants', 'Petits-enfants', 'Arrière-petits-enfants'], base = Math.min(...Object.values(g));
    const pc = p => `<div class="ft-p${F.q && full(p).toLowerCase().includes(F.q.toLowerCase()) ? ' hit' : ''}" data-id="${p.id}" onclick="FT.edit('${p.id}')"><div class="av" style="${p.ph ? `background-image:url('${p.ph}')` : ''}">${p.ph ? '' : E((p.pn || '?')[0])}</div><b>${E(full(p))}</b>${yrs(p) ? `<span>${E(yrs(p))}</span>` : ''}${p.lieu ? `<span>${E(p.lieu)}</span>` : ''}</div>`;
    $q('#ftIn').innerHTML = rows.map((r, i) => { if (!r) return ''; const done = new Set(), parts = [];
      r.forEach(p => { if (done.has(p.id)) return; done.add(p.id); const c = p.cj && P(p.cj) && r.includes(P(p.cj)) ? P(p.cj) : null; if (c) { done.add(c.id); parts.push(`<div class="ft-cpl">${pc(p)}<span class="rings">💍</span>${pc(c)}</div>`); } else parts.push(pc(p)); });
      return `<div class="ft-gen">${parts.join('')}</div>`; }).join('') + '<svg class="ft-l" id="ftSvg"></svg>';
    $q('#ftIn').style.transform = `scale(${F.z})`;
    requestAnimationFrame(lines);
  }
  function lines() {
    const box = $q('#ftIn'), svg = $q('#ftSvg'); if (!svg) return; const R = box.getBoundingClientRect(), s = F.z, pt = (el, top) => { const r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - R.left) / s, ((top ? r.top : r.bottom) - R.top) / s]; };
    let h = ''; F.p.forEach(ch => { const ps = ch.par.map(id => $q(`.ft-p[data-id="${id}"]`, box)).filter(Boolean); const ce = $q(`.ft-p[data-id="${ch.id}"]`, box); if (!ps.length || !ce) return;
      const pp = ps.map(e => pt(e, false)), x0 = pp.reduce((a, b) => a + b[0], 0) / pp.length, y0 = Math.max(...pp.map(b => b[1])), [x1, y1] = pt(ce, true), ym = (y0 + y1) / 2;
      pp.forEach(([x, y]) => h += `<path d="M${x},${y} V${y0 + 10}" stroke="#e0c08a" stroke-width="3" fill="none"/>`);
      h += `<path d="M${pp.length > 1 ? Math.min(...pp.map(b => b[0])) : x0},${y0 + 10} H${pp.length > 1 ? Math.max(...pp.map(b => b[0])) : x0} M${x0},${y0 + 10} V${ym} H${x1} V${y1}" stroke="#d9a650" stroke-width="3" fill="none" stroke-linecap="round"/>`; });
    svg.innerHTML = h; }
  function form(p, rel) {
    const ph = lbList().slice(0, 40).map(m => `<img src="${m.th || m.url}" onclick="FT.ph('${(m.th || m.url).replace(/'/g, "\\'")}')" alt="">`).join('');
    fm.innerHTML = `<div class="bx"><h2>${p ? 'Fiche de ' + E(full(p)) : 'Nouvelle personne'}</h2>${rel ? `<div style="color:#7a4d00">${E(rel)}</div>` : ''}
      <div class="av" id="ftAv" style="${p && p.ph ? `background-image:url('${p.ph}')` : ''}"></div>
      <div class="two"><div><label>Prénom(s)</label><input id="fPn" value="${E(p ? p.pn : '')}"></div><div><label>Nom de famille</label><input id="fNm" value="${E(p ? p.nm : '')}"></div></div>
      <div class="two"><div><label>Année de naissance</label><input id="fN" inputmode="numeric" placeholder="ex. 1955" value="${E(p ? p.n : '')}"></div><div><label>Année de décès (si besoin)</label><input id="fD" inputmode="numeric" value="${E(p ? p.d : '')}"></div></div>
      <label>Lieu (naissance ou vie)</label><input id="fL" value="${E(p ? p.lieu : '')}">
      <label>Souvenirs, métier, anecdotes…</label><textarea id="fNo" rows="3">${E(p ? p.note : '')}</textarea>
      <label>Photo : choisissez dans l'album ou sur l'appareil</label><input type="file" id="fFile" accept="image/*"><div class="pick">${ph}</div>
      <div class="acts"><button class="ok" onclick="FT.save()">Enregistrer</button><button onclick="FT.x()">Fermer</button></div>
      ${p ? `<div class="acts"><button onclick="FT.rel('enfant')">＋ Un enfant</button><button onclick="FT.rel('parent')">＋ Un parent</button><button onclick="FT.rel('conjoint')">＋ Conjoint(e)</button><button onclick="FT.rel('frere')">＋ Frère / sœur</button></div><div class="acts"><button class="rm" onclick="FT.rm()">Retirer de l'arbre</button></div>` : ''}</div>`;
    fm.classList.add('on'); F.sel = p ? p.id : null; F.tmpPh = p ? p.ph : '';
    $q('#fFile').onchange = e => { const f = e.target.files[0]; if (f) FT.ph(URL.createObjectURL(f)); };
  }
  window.FT = {
    edit: id => form(P(id)), x: () => fm.classList.remove('on'),
    ph: u => { F.tmpPh = u; $q('#ftAv').style.backgroundImage = `url('${u}')`; },
    save: () => { const v = { pn: $q('#fPn').value.trim(), nm: $q('#fNm').value.trim(), n: $q('#fN').value.trim(), d: $q('#fD').value.trim(), lieu: $q('#fL').value.trim(), note: $q('#fNo').value.trim(), ph: F.tmpPh };
      if (!v.pn && !v.nm) { $q('#fPn').focus(); return; }
      let p = P(F.sel); if (p) Object.assign(p, v); else { p = Object.assign({ id: 'p' + fid++, par: [], cj: '' }, v); F.p.push(p);
        if (F.link) { const [k, o] = F.link, O = P(o); if (k === 'enfant') { p.par = [o].concat(O.cj ? [O.cj] : []); } if (k === 'parent') { O.par.push(p.id); const oc = O.par.filter(x => x !== p.id)[0]; if (oc && !P(oc).cj) { p.cj = oc; P(oc).cj = p.id; } } if (k === 'conjoint') { p.cj = o; O.cj = p.id; } if (k === 'frere') p.par = O.par.slice(); } }
      F.link = null; fm.classList.remove('on'); fRender(); },
    rel: k => { const o = F.sel, O = P(o); if (k === 'parent' && O.par.length >= 2) return alert('Cette personne a déjà deux parents.'); if (k === 'conjoint' && O.cj) return alert('Cette personne a déjà un conjoint.'); if (k === 'frere' && !O.par.length) return alert("Ajoutez d'abord un parent, pour placer le frère ou la sœur au bon endroit.");
      F.link = [k, o]; form(null, { enfant: 'Enfant de ', parent: 'Parent de ', conjoint: 'Conjoint(e) de ', frere: 'Frère ou sœur de ' }[k] + full(O)); },
    rm: () => { const p = P(F.sel); if (!confirm(`Retirer ${full(p)} de l'arbre ?`)) return; F.p = F.p.filter(x => x !== p); F.p.forEach(x => { x.par = x.par.filter(i => i !== p.id); if (x.cj === p.id) x.cj = ''; }); fm.classList.remove('on'); fRender(); }
  };
  $q('#ftAdd').onclick = () => { F.link = null; form(null); };
  $q('#ftQ').oninput = e => { F.q = e.target.value; fRender(); const h = $q('#ftIn .ft-p.hit'); if (h) h.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); };
  $q('#ftZm').onclick = () => { F.z = Math.max(.5, F.z - .15); fRender(); }; $q('#ftZp').onclick = () => { F.z = Math.min(1.6, F.z + .15); fRender(); };
  $q('#ftPr').onclick = () => window.print();
  (() => { const w = $q('#ftWrap'); let d = null; w.addEventListener('pointerdown', e => { if (e.target.closest('.ft-p')) return; d = [e.clientX, e.clientY, w.scrollLeft, w.scrollTop]; }); addEventListener('pointermove', e => { if (d) { w.scrollLeft = d[2] - (e.clientX - d[0]); w.scrollTop = d[3] - (e.clientY - d[1]); } }); addEventListener('pointerup', () => d = null); })();
  const ov = window.webView; window.webView = function (v) { ov(v); if (v === 'famille') fRender(); };
  fRender();

  
})();

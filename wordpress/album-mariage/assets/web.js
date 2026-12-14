/* ═══ página web: diseño completo de Meta AI (2026-12-08) · 4 vistas en francés ═══ */
const WDEF={wt:'Mariage',n6:'Nous',n1:'Accueil',n2:'Mariage',n3:'Notre histoire',n4:'Contact',n5:'Nos amis',amt:'Nos amis',ams:'Ceux qui nous accompagnent depuis des années, et à peu près quand nous les avons connus.',amq:"Les amis sont la famille que l'on choisit.",
  kicker:'Notre grand jour',htitle:'Bienvenue dans notre album de mariage',hsub:'Revivez avec nous les plus beaux moments de notre journée.',
  intro:"Nous sommes Alain et Evelyne, et nous sommes très heureux de vous accueillir ici, à Rennes, pour revivre avec vous notre grand jour.\n\nVous y retrouverez les plus beaux moments de cette journée qui nous est si chère : la cérémonie, la fête, la famille et les amis, tous ces instants de joie, de tendresse et de rires.\n\nMerci d'avoir fait partie de cette histoire, de près ou de loin. Ce sont vos sourires qui l'ont rendue si belle, et nous espérons que ces photos vous rappelleront de doux souvenirs.",
  btn:'Voir toutes les photos',btn2:'Découvrir notre histoire',st1:'photos à découvrir',s2n:'1',st2:'journée à Rennes',s3n:'♥',st3:'Une vie à deux',
  favt:'Nos moments préférés',favs:'Six instants que nous aimons tout particulièrement.',q1:"Merci d'avoir fait partie de cette histoire.",q1b:'Alain & Evelyne',
  ctat:'Envie de tout revoir ?',ctas:'La galerie complète vous attend.',ctab:'Ouvrir la galerie',
  galt:'Mariage',gals:'Tous nos moments à revoir, sans se presser.',f0:'Toutes',c1:'La cérémonie',c2:'La fête',c3:'La famille et les amis',c4:'Les détails',empty:'Ajoutez des photos pour les voir ici',gcta1:"Retour à l'accueil",gcta2:'Découvrir notre histoire',
  hist:'Notre histoire',hsub2:'Une vie à deux, racontée en quelques moments.',hintro:"Nous nous sommes rencontrés il y a bien longtemps, et depuis, nous ne nous sommes plus vraiment quittés. Voici quelques moments qui ont compté, jusqu'à ce grand jour à Rennes.",hcap:'Alain et Evelyne',
  hk1:'Le début',ht1:'La rencontre',hx1:"Tout a commencé par une rencontre, simple et belle. Nous ne savions pas encore que ce jour-là allait changer toute notre vie.",
  hk2:'Les premiers temps',ht2:'Les premiers temps',hx2:"Les premiers rendez-vous, les longues conversations, les rires. Peu à peu, nous avons appris à nous connaître, et à nous aimer.",
  hk3:'La famille',ht3:"La famille s'agrandit",hx3:"Puis la famille s'est agrandie, avec ses joies, ses fêtes, ses souvenirs. Ce sont ces moments-là qui nous ont rendus plus forts, ensemble.",
  hk4:'Les années ensemble',ht4:'Les années ensemble',hx4:"Les années ont passé, avec leurs bonheurs et leurs épreuves. Nous avons traversé tout cela main dans la main, toujours avec tendresse.",
  hk5:'La demande',ht5:'La demande',hx5:"Et puis, un jour, Alain a demandé à Evelyne de l'épouser. Elle a dit oui, avec le cœur qui battait très fort.",
  hk6:'Rennes • 2026',ht6:'Le grand jour',hx6:"À Rennes, entourés de notre famille et de nos amis, nous nous sommes dit oui. Une journée pleine d'amour, de rires et de moments que nous n'oublierons jamais.",
  hq:"À 70 ans, on ne se marie pas pour commencer une histoire, mais pour la célébrer.",hctat:'Envie de revoir le grand jour ?',hctab:'Voir les photos du grand jour',
  ct:'Contact',cts:'Écrivez-nous un petit mot',cti:"Un souvenir à partager, une photo à nous envoyer, ou simplement envie de nous dire bonjour ? Écrivez-nous, nous lirons votre message avec joie.",
  fl1:'Votre prénom',fh1:'Par exemple : Marie',fl2:'Votre adresse e-mail',fh2:'Facultatif. Si vous souhaitez une réponse.',fl3:'Votre message',fbtn:'Envoyer le message',fok:'Merci beaucoup ! Votre message a bien été envoyé. Nous vous répondrons très vite.',
  cct:'Nous joindre autrement',cl1:'Par e-mail',cl2:'Par téléphone',cl3:'À Rennes',ccap:'Alain et Evelyne, à Rennes',cpriv:'Vos messages restent privés. Ils ne sont visibles que par Alain et Evelyne.',cret:"Revenir à l'accueil",
  f1:'Contact',f2:'Le mariage',f3:'Partager…',t2:'Mariage',mail:'',tel:'',d2:'Rennes, Bretagne',l1:'Accueil',l2:'Mariage',l3:'Contact'};
const WOLD={n1:'Inicio',n2:'La galería',n3:'Nuestra historia',n4:'Contacto',btn:'Ver todas las fotos',galt:'La galería',f1:'Contacto',f2:'La boda',f3:'Compartir…',l1:'Inicio',l2:'La galería',l3:'Contacto'};
const WCATS=['cer','fete','fam','det'],WSTG=[2,2,1,2,1,2],FXS=['fade','slide','rise','flip','fold','zoom','cube'];
const FXL=[['rand','Aléatoire'],['fade','Fondu'],['slide','Glissement'],['rise','Montée douce'],['flip','Rotation 3D'],['fold','Page qui tombe'],['zoom','Zoom doux'],['cube','Cube 3D']];
const FRL=[['arrondi','Arrondi'],['polaroid','Polaroid'],['dore','Doré'],['ombre','Ombre forte'],['simple','Simple'],['vintage','Vintage'],['coeur','Cœur pointillé']];
const STKS=['💍','💐','🌸','🌹','❤️','💕','🕊️','🥂','🎉','✨','🌿','🎂','📷','🎶','⭐','🦋','🌻','💒'];
const ODEF={spd:'normal',fx:'rand',frame:'arrondi',disp:'grille'};
const AMIS_DEF=[{y:'Vers 1970',n:'Prénoms de nos amis',t:'Racontez ici où et comment vous vous êtes rencontrés.'},{y:'Vers 1985',n:'Prénoms de nos amis',t:'Un souvenir, un voyage, une fête ensemble…'},{y:'Vers 2005',n:'Prénoms de nos amis',t:'Touchez « Modifier les textes » pour écrire votre histoire.'}];
window.WAPI=window.WAPI||{
  send:r=>MODE==='fb'?REF.child('msgs').push({j:JSON.stringify(r)}):new Promise(ok=>{try{const a=JSON.parse(localStorage.getItem('bu_marriage_msgs')||'[]');a.push(r);localStorage.setItem('bu_marriage_msgs',JSON.stringify(a))}catch(x){}ok()}),
  msgs:()=>MODE==='fb'?REF.child('msgs').once('value').then(s=>Object.values(s.val()||{}).map(x=>{try{return JSON.parse(x.j)}catch(e){return null}}).filter(Boolean)):Promise.resolve((()=>{try{return JSON.parse(localStorage.getItem('bu_marriage_msgs')||'[]')}catch(e){return[]}})())};
let WI=0,STO=null,WPLAY=true,CL=[],WEDIT=false,WV='home',WF='all',WL=[],WLI=0,WLP=null,WIO=null,WTILT=null,STK=null;
let PREF={};try{PREF=JSON.parse(localStorage.getItem('am_prefs')||'{}')}catch(e){}
function wOpt(k){const o=(COVER.web||{}).opt||{};if(k!=='frame'&&PREF[k])return PREF[k];return o[k]||ODEF[k]}
function setPref(k,v){PREF[k]=v;try{localStorage.setItem('am_prefs',JSON.stringify(PREF))}catch(e){}if(k==='disp')renderGal();renderCtl();stArm()}
/* menús desplegables propios (sin <select> nativo): misma forma en toda la web */
const WDD={};let WDDo=null;
function wDD(id,label,items,cur,cb,cls){WDD[id]={items,cur,cb};const it=items.find(i=>!i.h&&i.v===cur);return `<button type="button" class="w-dd ${cls||''}" aria-haspopup="listbox" onclick="event.stopPropagation();wDDopen(this,'${id}')">${label?`<span class="l">${esc(label)}</span>`:''}${it?`<span class="v">${esc(it.t)}</span>`:''}<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>`}
function wDDopen(btn,id){const same=WDDo&&WDDo.btn===btn;wDDclose();if(same)return;const d=WDD[id];if(!d)return;const m=document.createElement('div');m.className='w-ddm';m.setAttribute('role','listbox');
  const cur=[].concat(d.cur);m.innerHTML=d.items.map((it,i)=>it.h?`<div class="h">${esc(it.h)}</div>`:`<button type="button" role="option" class="${cur.includes(it.v)?'on':''}" data-i="${i}">${esc(it.t)}<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></button>`).join('');
  document.body.appendChild(m);const r=btn.getBoundingClientRect(),w=Math.max(m.offsetWidth,r.width),h=m.offsetHeight;m.style.minWidth=r.width+'px';
  m.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';m.style.top=(r.bottom+6+h>innerHeight&&r.top-6-h>0?r.top-6-h:r.bottom+6)+'px';
  m.onclick=e=>{e.stopPropagation();const b=e.target.closest('button[data-i]');if(!b)return;const it=d.items[+b.dataset.i];wDDclose();d.cb(it.v)};
  WDDo={m,btn};btn.classList.add('open');const f=m.querySelector('button.on')||m.querySelector('button');if(f)f.focus({preventScroll:true})}
function wDDclose(){if(WDDo){WDDo.m.remove();WDDo.btn.classList.remove('open');WDDo=null}}
document.addEventListener('click',()=>wDDclose());document.addEventListener('keydown',e=>{if(e.key==='Escape'&&WDDo){wDDclose();e.stopImmediatePropagation()}},true);addEventListener('resize',()=>wDDclose());
window.WNAVX=window.WNAVX||[];
function wNousItems(){return [{v:'hist',t:wv('n3')},{v:'amis',t:wv('n5')}].concat(WNAVX)}
function wNous(el){if(WEDIT&&el.querySelector('[contenteditable]')&&document.activeElement&&el.contains(document.activeElement))return;WDD.nous={items:wNousItems(),cur:WV,cb:v=>webView(v)};wDDopen(el,'nous')}
function wv(k){const W=COVER.web||{};if(k==='s')return COVER.s||'';if(k==='d')return COVER.d||'';
  if(W[k]!=null&&String(W[k]).toLowerCase()!==String(WOLD[k]||'').toLowerCase()&&!(k==='intro'&&/^Bienvenidos/.test(W[k])))return W[k];
  if(k==='legal2')return ['Album de mariage',COVER.s,COVER.d].filter(Boolean).join(' — ');return WDEF[k]||''}
function wPick(slot,def){const L=lbList(),pk=(COVER.web||{}).pk||{},id=pk[slot];if(id&&META[id]&&!META[id].del)return id;return L.length?L[((def%L.length)+L.length)%L.length].id:''}
function wCatOf(m,i,n){if(m.wcat&&WCATS.includes(m.wcat))return m.wcat;const f=i/Math.max(n,1);return f<18/67?'cer':f<38/67?'fete':f<56/67?'fam':'det'}
function amis(){const a=(COVER.web||{}).amis;return Array.isArray(a)?a:AMIS_DEF}
function fr(id,cls,pk,th){return id?`<div class="w-fr ${cls||''}" data-w="${id}"${pk?` data-pk="${pk}"`:''}${th?' data-th="1"':''}${cls&&cls.includes('w-tilt')?' data-tilt="4"':''}><img class="bg" alt=""><img class="fg" alt=""></div>`:''}
function frLoad(root){root.querySelectorAll('.w-fr[data-w]').forEach(f=>{const id=f.dataset.w;(f.dataset.th?getTh(id):getImg(id)).then(d=>{if(d&&f.dataset.w===id)f.querySelectorAll('img').forEach(im=>im.src=d)})})}
function webFonts(){if(loadedF.has('webF'))return;loadedF.add('webF');const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700&family=Caveat:wght@700&display=swap';document.head.appendChild(l)}
function openWeb(){webFonts();$('web').classList.add('on');if(MODE==='wp'&&$('wBack'))$('wBack').style.display='none';WEDIT=false;renderWeb();webView('home')}
function closeWeb(){saveWebTexts();wlClose();$('web').classList.remove('on');clearTimeout(STO);render()}
function renderWeb(){const W=$('web'),L=lbList(),n=L.length;W.classList.toggle('edit',WEDIT);
  FRL.forEach(([k])=>W.classList.remove('fr-'+k));W.classList.add('fr-'+wOpt('frame'));
  W.querySelectorAll('[data-wk]').forEach(el=>{const k=el.dataset.wk,k2=k==='t'?'wt':k;el.textContent=wv(k2);if(WEDIT)el.setAttribute('contenteditable','true');else el.removeAttribute('contenteditable');
    el.style.display=(!WEDIT&&!el.textContent&&!el.closest('.w-fi,.w-ci'))?'none':'';
    const fi=el.closest('.w-fi,.w-ci');if(fi&&(k==='mail'||k==='tel'))fi.style.display=(!WEDIT&&!el.textContent)?'none':''});
  $('wEdit').classList.toggle('on',WEDIT);$('wEdit').textContent=WEDIT?'Enregistrer les textes':'Modifier les textes';
  $('wCount').textContent=n;$('wGPill').textContent=n+(n===1?' photo':' photos');
  renderStage();
  $('wFavs').innerHTML=n?Array.from({length:Math.min(6,n)},(_,j)=>{const id=wPick('fav:'+j,Math.floor((j+.5)*n/6)),m=META[id]||{};return `<figure class="w-card w-tilt" data-tilt="6" onclick="wlOpenAll('${id}')">${fr(id,'','fav:'+j)}<figcaption>${esc(m.cap||'')}</figcaption></figure>`}).join(''):'';
  renderGal();
  $('wTl').innerHTML=WSTG.map((c,s)=>{const base=WSTG.slice(0,s).reduce((a,b)=>a+b,0);return `<article class="w-st w-rv"><div class="k" data-wk="hk${s+1}"></div><h3 data-wk="ht${s+1}"></h3><p data-wk="hx${s+1}"></p><div class="w-sp ${c>1?'two':'one'}">${n?Array.from({length:c},(_,j)=>{const i=base+j;return fr(wPick('hp:'+i,Math.floor((i+1)*n/11)),'w-tilt','hp:'+i)}).join(''):''}</div></article>`}).join('');
  $('wTl').querySelectorAll('[data-wk]').forEach(el=>{el.textContent=wv(el.dataset.wk);if(WEDIT)el.setAttribute('contenteditable','true');else if(!el.textContent)el.style.display='none'});
  W.querySelectorAll('.w-slot[data-slot]').forEach(sl=>{const s=sl.dataset.slot;sl.innerHTML=n?fr(wPick(s,s==='ct:0'?Math.floor(n*.75):0),'',s):''});
  renderAmis();renderXb();stkRender();renderDeco();
  frLoad(W);if(WEDIT)webMsgs();web3D()}
/* diaporama principal: foto completa, transiciones aleatorias, pausa y velocidad */
function spdMs(){return {lent:8000,normal:5000,rapide:3000}[wOpt('spd')]||5000}
function renderStage(){CL=lbList().map(m=>m.id);const st=$('wCar');
  if(!CL.length){st.innerHTML=`<div class="empty">${esc(wv('empty'))}</div>`;$('wCtl').innerHTML='';clearTimeout(STO);return}
  WI=Math.min(WI,CL.length-1);
  st.innerHTML=CL.map((id,i)=>`<div class="slide${i===WI?' on':''}" data-i="${i}" onclick="stageOpen(${i})"></div>`).join('')+(CL.length>1?'<span class="w-arr p" onclick="event.stopPropagation();webCar(-1)" title="Photo précédente"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></span><span class="w-arr n" onclick="event.stopPropagation();webCar(1)" title="Photo suivante"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></span>':'');
  stFill(WI);stFill(WI+1);renderCtl();stArm()}
function stFill(i){const n=CL.length;if(!n)return;i=((i%n)+n)%n;const s=$('wCar').querySelector(`.slide[data-i="${i}"]`);if(!s||s.dataset.f)return;s.dataset.f=1;s.innerHTML='<img class="bg" alt=""><img class="fg" alt="">';getImg(CL[i]).then(d=>{if(d)s.querySelectorAll('img').forEach(im=>im.src=d)})}
function renderCtl(){if(!CL.length)return;const sp=wOpt('spd'),fx=wOpt('fx');
  const SET=[{h:'Vitesse'},{v:'spd:lent',t:'Lente'},{v:'spd:normal',t:'Normale'},{v:'spd:rapide',t:'Rapide'},{h:'Effet'}].concat(FXL.map(([k,t])=>({v:'fx:'+k,t})));
  $('wCtl').innerHTML=`<div class="grp"><button onclick="webCar(-1)" title="Photo précédente" aria-label="Photo précédente">‹</button><button class="${WPLAY?'':'on'}" onclick="stTog()">${WPLAY?'❚❚ Pause':'▶ Lecture'}</button><button onclick="webCar(1)" title="Photo suivante" aria-label="Photo suivante">›</button><span class="cnt" id="wCnt">${WI+1} / ${CL.length}</span></div>`+
  wDD('ctlset','Réglages',SET,['spd:'+sp,'fx:'+fx],v=>{const [k,x]=v.split(':');setPref(k,x)})+
  `<button class="ico" onclick="stFull()" title="Plein écran" aria-label="Plein écran">⛶</button>`}
function webCar(d,abs){stageGo(d,abs,true)}
function stageGo(d,abs,manual){const n=CL.length;if(n<2)return;if(manual&&WPLAY){WPLAY=false;renderCtl()}const old=WI;WI=abs!=null?abs:(WI+d+n)%n;if(WI===old){stArm();return}
  const sl=$('wCar').querySelectorAll('.slide'),a=sl[old],b=sl[WI];let fx=wOpt('fx');if(fx==='rand')fx=FXS[Math.floor(Math.random()*FXS.length)];const dir=abs!=null?(WI>old?1:-1):(d>=0?1:-1);
  [a,b].forEach(x=>{clearTimeout(x._t);x.className='slide';x.style.setProperty('--dx',dir>0?'100%':'-100%');x.style.setProperty('--dd',dir)});
  stFill(WI);stFill(WI+1);a.classList.add('out','fx-'+fx);b.classList.add('on','in','fx-'+fx);
  a._t=setTimeout(()=>a.classList.remove('out','fx-'+fx),1150);b._t=setTimeout(()=>b.classList.remove('in','fx-'+fx),1150);
  const c=$('wCnt');if(c)c.textContent=(WI+1)+' / '+n;stArm()}
function stArm(){clearTimeout(STO);const p=$('wProg');if(!p)return;p.style.transition='none';p.style.width='0';
  if(!(WPLAY&&CL.length>1&&WV==='home'&&!WEDIT&&$('web').classList.contains('on')))return;const ms=spdMs();p.offsetWidth;p.style.transition=`width ${ms}ms linear`;p.style.width='100%';
  STO=setTimeout(()=>{if($('wLb').classList.contains('on'))return stArm();stageGo(1)},ms)}
function stTog(){WPLAY=!WPLAY;renderCtl();stArm()}
function stageOpen(i){if(WEDIT)return;WPLAY=false;renderCtl();stArm();wlOpen(i,0,CL)}
function stFull(){const s=$('wCar');try{(s.requestFullscreen||s.webkitRequestFullscreen).call(s)}catch(e){}}
function renderGal(){const L=lbList(),n=L.length,by={cer:[],fete:[],fam:[],det:[]},grid=wOpt('disp')!=='mosaique';L.forEach((m,i)=>by[wCatOf(m,i,n)].push(m));
  $('wFilt').innerHTML=[['all',wv('f0')]].concat(WCATS.map((c,i)=>[c,wv('c'+(i+1))])).map(([c,t])=>`<button class="${WF===c?'on':''}" onclick="webFilt('${c}')">${esc(t)}</button>`).join('')+wDD('gdisp','Affichage',[{v:'grille',t:'Grille'},{v:'mosaique',t:'Mosaïque'}],grid?'grille':'mosaique',v=>setPref('disp',v));
  $('wGDisp').innerHTML='';
  const CI=WCATS.map((c,i)=>({v:c,t:wv('c'+(i+1))}));
  const fig=(m,k)=>`<figure class="w-card w-tilt" data-tilt="6" onclick="wlOpenId('${m.id}')">${grid?fr(m.id,'','',1):`<img data-w="${m.id}" alt="" style="width:100%;height:auto;display:block">`}<figcaption>${esc(m.cap||'')}</figcaption>${WEDIT?wDD('cat_'+m.id,'Chapitre',CI,wCatOf(m,L.indexOf(m),n),v=>webCat(m.id,v),'w-cat'):''}</figure>`;
  $('wChap').innerHTML=WCATS.filter(c=>WF==='all'||WF===c).map(c=>{const a=by[c],i=WCATS.indexOf(c);return `<div class="w-chap"><h3>${esc(wv('c'+(i+1)))} <small>— ${a.length} ${a.length===1?'photo':'photos'}</small></h3>`+(a.length?`<div class="${grid?'w-gg':'w-mas'}">${a.map(fig).join('')}</div>`:`<div class="w-empty">${esc(wv('empty'))}</div>`)+'</div>'}).join('');
  WL=WCATS.filter(c=>WF==='all'||WF===c).flatMap(c=>by[c].map(m=>m.id));
  $('wChap').querySelectorAll('img[data-w]').forEach(im=>getTh(im.dataset.w).then(d=>{if(d)im.src=d}));frLoad($('wChap'))}
function webFilt(c){WF=c;renderGal()}
function webCat(id,c){const m=META[id];if(!m)return;snap();m.wcat=c;saveMeta(m);renderGal()}
function webView(v){WV=v;const W=$('web');W.querySelectorAll('.w-view').forEach(s=>s.classList.toggle('on',s.dataset.v===v));W.querySelectorAll('.w-nav a[data-v]').forEach(a=>a.classList.toggle('act',a.dataset.v===v));W.querySelectorAll('.w-navdd').forEach(a=>a.classList.toggle('act',wNousItems().some(i=>i.v===v)));wDDclose();
  W.scrollTop=0;stkSel(null);const h=W.querySelector('.w-view.on .w-h1');if(h&&!WEDIT)try{h.focus({preventScroll:true})}catch(e){}web3D();stArm()}
/* nos amis */
function renderAmis(){const L=lbList(),n=L.length,A=amis();
  $('wAmis').innerHTML=A.map((a,i)=>`<article class="w-ami w-rv"><div class="y" data-ak="${i}:y"></div><h3 data-ak="${i}:n"></h3><p data-ak="${i}:t"></p>${n?fr(a.p&&META[a.p]&&!META[a.p].del?a.p:L[Math.floor((i+.5)*n/Math.max(A.length,1))%n].id,'','am:'+i):''}<div class="ed"><button onclick="amiMove(${i},-1)" title="Monter">↑</button><button onclick="amiMove(${i},1)" title="Descendre">↓</button><button onclick="amiDel(${i})">× Supprimer</button></div></article>`).join('');
  $('wAmis').querySelectorAll('[data-ak]').forEach(el=>{const [i,f]=el.dataset.ak.split(':');el.textContent=(A[i]||{})[f]||'';if(WEDIT)el.setAttribute('contenteditable','true');else if(!el.textContent)el.style.display='none'})}
function amiSet(fn){saveWebTexts();snap();COVER.web=Object.assign({},COVER.web||{});const A=amis().map(x=>Object.assign({},x));fn(A);COVER.web.amis=A;saveCover();renderWeb()}
function amiAdd(){amiSet(A=>A.push({y:'Vers …',n:'Prénoms de nos amis',t:'Comment nous nous sommes rencontrés…'}))}
function amiDel(i){amiSet(A=>A.splice(i,1))}
function amiMove(i,d){amiSet(A=>{const j=i+d;if(j<0||j>=A.length)return;[A[i],A[j]]=[A[j],A[i]]})}
/* textos libres */
function renderXb(){const X=(COVER.web||{}).xb||{};document.querySelectorAll('#web .w-view').forEach(s=>{const v=s.dataset.v,a=X[v]||[],box=s.querySelector('.w-xbs');if(!box)return;
  box.innerHTML=a.map((t,i)=>`<div class="w-xb"><p data-xb="${v}:${i}" style="margin:0"${WEDIT?' contenteditable="true"':''}>${esc(t)}</p><button class="x" onclick="xbDel('${v}',${i})">× Supprimer</button></div>`).join('')})}
function xbSet(fn){saveWebTexts();snap();COVER.web=Object.assign({},COVER.web||{});const X=JSON.parse(JSON.stringify(COVER.web.xb||{}));fn(X);COVER.web.xb=X;saveCover();renderWeb()}
function xbAdd(){xbSet(X=>{(X[WV]=X[WV]||[]).push('Votre nouveau texte…')});setTimeout(()=>{const a=document.querySelectorAll('#web .w-view.on .w-xb p');const p=a[a.length-1];if(p){p.scrollIntoView({block:'center'});p.focus()}},50)}
function xbDel(v,i){xbSet(X=>{(X[v]||[]).splice(i,1)})}
/* stickers */
function stkList(v){return ((COVER.web||{}).stk||{})[v]||[]}
function stkRender(){document.querySelectorAll('#web .w-stk').forEach(e=>e.remove());document.querySelectorAll('#web .w-view').forEach(s=>{const v=s.dataset.v;stkList(v).forEach((k,i)=>{const e=document.createElement('span');e.className='w-stk';e.dataset.v=v;e.dataset.i=i;e.textContent=k.s;e.style.left=k.x+'%';e.style.top=k.y+'px';e.style.fontSize=(k.z||56)+'px';s.appendChild(e)})});stkSel(null)}
function stkSave(fn){snap();COVER.web=Object.assign({},COVER.web||{});const S=JSON.parse(JSON.stringify(COVER.web.stk||{}));fn(S);COVER.web.stk=S;saveCover()}
function stkAdd(ch){saveWebTexts();const W=$('web'),view=W.querySelector('.w-view.on');if(!view)return;const y=Math.max(40,W.scrollTop+W.clientHeight/2-view.offsetTop);stkSave(S=>{(S[WV]=S[WV]||[]).push({s:ch,x:50,y:Math.round(y),z:56})});stkRender();stkSel(view.querySelector(`.w-stk[data-i="${stkList(WV).length-1}"]`))}
function stkSel(el){document.querySelectorAll('#web .w-stk.sel').forEach(e=>e.classList.remove('sel'));const b=$('wStkB');if(!b)return;STK=el;if(!el){b.classList.remove('on');return}el.classList.add('sel');el.parentNode.appendChild(b);b.style.left=el.style.left;b.style.top=(el.offsetTop+el.offsetHeight/2+8)+'px';b.classList.add('on')}
function stkSize(d){if(!STK)return;const v=STK.dataset.v,i=+STK.dataset.i;stkSave(S=>{const k=S[v][i];k.z=Math.max(24,Math.min(200,(k.z||56)+d*12))});const z=stkList(v)[i].z;STK.style.fontSize=z+'px';stkSel(STK)}
function stkDel(){if(!STK)return;const v=STK.dataset.v,i=+STK.dataset.i;stkSave(S=>S[v].splice(i,1));stkRender()}
/* panel de decoración (solo en modo edición) */
function renderDeco(){const d=$('wDeco');if(!d)return;if(!WEDIT){d.innerHTML='';return}const o=(COVER.web||{}).opt||{},g=k=>o[k]||ODEF[k];
  const sel=(k,L)=>wDD('deco_'+k,'',L.map(([a,t])=>({v:a,t})),g(k),v=>setOpt(k,v));
  d.innerHTML=`<h4>Décorer la page<button onclick="$('wDeco').classList.toggle('min')" title="Plier / déplier" aria-label="Plier ou déplier">▾</button></h4><label>Cadre des photos</label>${sel('frame',FRL)}<label>Diaporama : vitesse</label>${sel('spd',[['lent','Lente'],['normal','Normale'],['rapide','Rapide']])}<label>Diaporama : effet</label>${sel('fx',FXL)}<label>Galerie</label>${sel('disp',[['grille','Grille'],['mosaique','Mosaïque']])}
  <label>Stickers (touchez pour ajouter)</label><div class="stks">${STKS.map(s=>`<button onclick="stkAdd('${s}')">${s}</button>`).join('')}</div>
  <div class="row"><button onclick="xbAdd()">+ Ajouter un texte ici</button></div>${typeof exportWP==='function'?'<div class="row"><button onclick="exportWP(this)">⬇ Exporter pour WordPress</button></div>':''}
  <div class="dhint">• Touchez une photo pour la remplacer par la suivante.<br>• Videz un texte pour le cacher.<br>• Faites glisser un sticker pour le placer ; − + × pour la taille ou le supprimer.</div>`}
function setOpt(k,v){saveWebTexts();snap();COVER.web=Object.assign({},COVER.web||{});COVER.web.opt=Object.assign({},COVER.web.opt||{},{[k]:v});delete PREF[k];try{localStorage.setItem('am_prefs',JSON.stringify(PREF))}catch(e){}saveCover();renderWeb()}
function webEdit(){if(WEDIT)saveWebTexts();WEDIT=!WEDIT;renderWeb();if(WEDIT&&innerWidth<760)$('wDeco').classList.add('min')}
function saveWebTexts(){if(!WEDIT)return;const W=JSON.parse(JSON.stringify(COVER.web||{}));let ch=false;const C={},seen={};
  $('web').querySelectorAll('[data-wk]').forEach(el=>{let k=el.dataset.wk;if(k==='t')k='wt';if(seen[k])return;const t=el.innerText.replace(/\n{3,}/g,'\n\n').trim();if(t===wv(k))return;seen[k]=1;ch=true;if(k==='s'||k==='d')C[k]=t;else W[k]=t});
  const A=amis().map(x=>Object.assign({},x));let ach=false;$('web').querySelectorAll('[data-ak]').forEach(el=>{const [i,f]=el.dataset.ak.split(':'),t=el.innerText.trim();if(A[i]&&A[i][f]!==t){A[i][f]=t;ach=true}});if(ach){W.amis=A;ch=true}
  $('web').querySelectorAll('[data-xb]').forEach(el=>{const [v,i]=el.dataset.xb.split(':'),t=el.innerText.trim();W.xb=W.xb||{};if(W.xb[v]&&W.xb[v][i]!==t){W.xb[v][i]=t;ch=true}});
  if(ch){snap();Object.assign(COVER,C);COVER.web=W;saveCover()}}
function webPickNext(slot){const L=lbList();if(!L.length)return;saveWebTexts();const f=document.querySelector(`#web [data-pk="${slot}"]`),cur=f?f.dataset.w:wPick(slot,0),i=L.findIndex(m=>m.id===cur),nx=L[(i+1)%L.length].id;
  if(slot.startsWith('am:')){const k=+slot.slice(3);return amiSet(A=>{if(A[k])A[k].p=nx})}
  snap();COVER.web=Object.assign({},COVER.web||{});COVER.web.pk=Object.assign({},COVER.web.pk||{});COVER.web.pk[slot]=nx;saveCover();renderWeb()}
function webShare(k){const u=location.href;if(k==='fb')window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(u),'_blank');else window.open('https://www.instagram.com/','_blank')}
function webSend(e){e.preventDefault();if(WEDIT)return false;const r={n:$('wfN').value.trim(),e:$('wfE').value.trim(),m:$('wfM').value.trim(),ts:Date.now()};if(!r.n||!r.m)return false;
  Promise.resolve(WAPI.send(r)).then(()=>{$('wOk').classList.add('on');$('wForm').reset()}).catch(()=>{const ml=wv('mail');if(ml)location.href='mailto:'+ml+'?subject='+encodeURIComponent('Message de '+r.n)+'&body='+encodeURIComponent(r.m);else alert("Le message n'a pas pu être envoyé. Réessayez plus tard.")});return false}
function webMsgs(){const box=$('wMsgs');Promise.resolve(WAPI.msgs()).catch(()=>[]).then(a=>{a=a||[];box.innerHTML=`<h3>Messages reçus (${a.length})</h3>`+(a.length?a.sort((x,y)=>y.ts-x.ts).map(r=>`<div class="m"><b>${esc(r.n)}</b>${r.e?' · '+esc(r.e):''} · ${new Date(r.ts).toLocaleString('fr-FR')}\n${esc(r.m)}</div>`).join(''):'<div class="m">Aucun message pour le moment.</div>')})}
/* visor de la web */
function wlOpenAll(id){const L=lbList().map(m=>m.id);wlOpen(Math.max(0,L.indexOf(id)),0,L)}
function wlOpenId(id){const i=WL.indexOf(id);wlOpen(i<0?0:i,0,WL)}
function wlOpen(i,play,list){if(WEDIT)return;WL=list||lbList().map(m=>m.id);if(!WL.length)return;WLI=i;$('wLb').classList.add('on');wlShow();clearInterval(WLP);WLP=null;if(play)WLP=setInterval(()=>wlGo(1),spdMs());wlPP()}
function wlPP(){const b=$('wlPP');if(b)b.innerHTML=WLP?'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'}
function wlTog(){if(WLP){clearInterval(WLP);WLP=null}else WLP=setInterval(()=>wlGo(1),spdMs());wlPP()}
function wlShow(){const id=WL[WLI],m=META[id]||{},im=$('wlImg');im.style.animation='none';im.offsetWidth;im.style.animation='';im.removeAttribute('src');getImg(id).then(d=>{if(WL[WLI]===id&&d)im.src=d});$('wlCap').textContent=m.cap||'';$('wlCnt').textContent='Photo '+(WLI+1)+' sur '+WL.length}
function wlGo(d,manual){if(!WL.length)return;if(manual&&WLP){clearInterval(WLP);WLP=null;wlPP()}WLI=(WLI+d+WL.length)%WL.length;wlShow()}
function wlClose(){clearInterval(WLP);WLP=null;$('wLb').classList.remove('on');stArm()}
/* 3D sutil (Meta AI): entrada de secciones + inclinación de tarjetas */
function web3D(){const W=$('web'),red=matchMedia('(prefers-reduced-motion: reduce)').matches,secs=W.querySelectorAll('.w-rv:not(.in)');
  if(red||!('IntersectionObserver' in window)){secs.forEach(s=>s.classList.add('in'));return}
  if(!WIO)WIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');WIO.unobserve(e.target)}}),{root:W,threshold:.12,rootMargin:'0px 0px -6% 0px'});
  secs.forEach(s=>WIO.observe(s))}
(function(){const W=$('web');if(!W)return;const reset=c=>{if(c){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}};
  W.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=e.target.closest('.w-tilt');if(c!==WTILT){reset(WTILT);WTILT=c}if(!c)return;const r=c.getBoundingClientRect(),mx=+c.dataset.tilt||6;
    c.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*mx).toFixed(2)+'deg');c.style.setProperty('--rx',(-((e.clientY-r.top)/r.height-.5)*mx).toFixed(2)+'deg')});
  W.addEventListener('pointerleave',()=>{reset(WTILT);WTILT=null});
  W.addEventListener('click',e=>{if(!WEDIT)return;const im=e.target.closest('[data-pk]');if(im){e.preventDefault();e.stopPropagation();webPickNext(im.dataset.pk)}},true);
  W.addEventListener('pointerdown',e=>{if(!WEDIT)return;const s=e.target.closest('.w-stk');if(!s){if(!e.target.closest('#wStkB'))stkSel(null);return}e.preventDefault();stkSel(s);const view=s.parentNode;let moved=false;
    const mv=ev=>{const r=view.getBoundingClientRect();moved=true;s.style.left=Math.max(0,Math.min(100,(ev.clientX-r.left)/r.width*100))+'%';s.style.top=Math.max(0,ev.clientY-r.top)+'px';stkSel(s)};
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!moved)return;const v=s.dataset.v,i=+s.dataset.i;stkSave(S=>{const k=S[v][i];k.x=+parseFloat(s.style.left).toFixed(2);k.y=Math.round(parseFloat(s.style.top))})};
    addEventListener('pointermove',mv);addEventListener('pointerup',up)})})();

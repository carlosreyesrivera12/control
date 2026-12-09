/* Album Mariage (WordPress): adaptador de datos para el módulo web compartido con BeUnifyT */
var AMD=window.AM_DATA||{photos:[],cfg:{}};
const $=id=>document.getElementById(id);
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
var MODE='wp',REF=null,META={},COVER=Object.assign({t:'Mariage',s:'',d:''},AMD.cfg||{});COVER.web=COVER.web||{};
(AMD.photos||[]).forEach((p,i)=>{META[p.id]={id:p.id,cap:p.cap||'',wcat:p.wcat||'',ts:i,url:p.full,th:p.th}});
const loadedF=new Set();
function lbList(){return Object.values(META).filter(m=>!m.del).sort((a,b)=>a.ts-b.ts)}
function getImg(id){return Promise.resolve(META[id]?META[id].url:'')}
function getTh(id){return Promise.resolve(META[id]?(META[id].th||META[id].url):'')}
function snap(){}function render(){}
function amApi(path,body){return fetch(AMD.rest+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-WP-Nonce':AMD.nonce},credentials:'same-origin',body:body?JSON.stringify(body):undefined}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})}
let AMSV=null;
function saveCover(){clearTimeout(AMSV);AMSV=setTimeout(()=>amApi('cfg',{cfg:{t:COVER.t,s:COVER.s,d:COVER.d,web:COVER.web}}).catch(()=>alert("L'enregistrement a échoué. Vérifiez la connexion.")),300);return Promise.resolve()}
function saveMeta(m){return amApi('photo',{id:m.id,cap:m.cap,wcat:m.wcat})}
window.WAPI={send:r=>amApi('msg',r),msgs:()=>amApi('msgs')};

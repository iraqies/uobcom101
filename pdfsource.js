/* PDF lectures: renders PDF pages to images in the browser (PDF.js, bundled in vendor/)
   and keeps the PDF + rendered slides in IndexedDB so reloads are instant and work offline. */
(function(){
const DBN='uobcom-lec-cache';
const dbp=new Promise(res=>{try{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('pdf');d.createObjectStore('page')};r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
const tx=(store,mode,fn)=>dbp.then(db=>db?new Promise(res=>{try{const t=db.transaction(store,mode),r=fn(t.objectStore(store));t.oncomplete=()=>res(r&&r.result);t.onerror=t.onabort=()=>res(null)}catch(e){res(null)}}):null);
const get=(s,k)=>tx(s,'readonly',o=>o.get(k));
const put=(s,k,v)=>tx(s,'readwrite',o=>o.put(v,k));
const keys=s=>tx(s,'readonly',o=>o.getAllKeys());
const del=(s,k)=>tx(s,'readwrite',o=>o.delete(k));

let libP=null;
function lib(){return libP||(libP=import('./vendor/pdfjs/pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=new URL('vendor/pdfjs/pdf.worker.min.mjs',document.baseURI).href;return m}))}

async function open(lec){
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
 const key=lec.pdf+'@'+(lec.v||'0');
 const url=lec.pdf.split('/').map(encodeURIComponent).join('/');
 let ent=await get('pdf',key),docP=null,closed=false;
 const getDoc=()=>docP||(docP=(async()=>{
  const L=await lib();let buf=ent&&ent.buf;
  if(!buf){const r=await fetch(url);if(!r.ok)throw new Error('Could not load the PDF (HTTP '+r.status+')');buf=await r.arrayBuffer()}
  const doc=await L.getDocument({data:new Uint8Array(buf.slice(0))}).promise;
  if(!ent){const p=await doc.getPage(1),vp=p.getViewport({scale:1});ent={buf,n:doc.numPages,aspect:Math.round(vp.width)+'/'+Math.round(vp.height)};await put('pdf',key,ent);cleanup()}
  return doc})());
 async function cleanup(){
  const pre=lec.pdf+'@';
  for(const s of ['pdf','page']){const ks=await keys(s)||[];for(const k of ks)if(String(k).startsWith(pre)&&!String(k).startsWith(key))await del(s,k)}
 }
 if(!ent)await getDoc();
 const Q=[[],[],[]];let running=false;
 async function pump(){if(running)return;running=true;while(!closed){const q=Q.find(a=>a.length);if(!q)break;try{await q.shift()()}catch(_){}}running=false}
 const memo=new Map();
 async function produce(kind,k){
  const ck=`${key}#${kind}${k}`;let blob=await get('page',ck);
  if(!blob){
   const doc=await getDoc(),pg=await doc.getPage(k),w0=pg.getViewport({scale:1}).width,vp=pg.getViewport({scale:(kind==='s'?1600:320)/w0});
   const c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
   await pg.render({canvasContext:c.getContext('2d'),viewport:vp,background:'#ffffff'}).promise;
   const q=kind==='s'?.85:.75;
   blob=await new Promise(r=>c.toBlob(r,'image/webp',q));
   if(!blob||blob.type!=='image/webp')blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));
   put('page',ck,blob);try{pg.cleanup()}catch(_){}
  }
  return URL.createObjectURL(blob);
 }
 function page(kind,k,prio){
  const mk=kind+k;let e=memo.get(mk);
  if(!e){e={};e.promise=new Promise((res,rej)=>{e.res=res;e.rej=rej});e.job=async()=>{if(e.done)return;e.done=true;try{e.res(await produce(kind,k))}catch(x){e.rej(x)}};memo.set(mk,e)}
  if(!e.done&&(e.prio===undefined||prio<e.prio)){e.prio=prio;Q[prio].push(e.job);pump()}
  return e.promise;
 }
 return{
  n:ent.n,aspect:ent.aspect,
  slide:(k,prio=0)=>page('s',k,prio),
  thumb:k=>page('t',k,1),
  prefetchAll(){for(let k=1;k<=ent.n;k++)page('s',k,2);for(let k=1;k<=ent.n;k++)page('t',k,2)},
  close(){closed=true;Q.forEach(a=>a.length=0);if(docP)docP.then(d=>d.destroy()).catch(()=>{})}
 };
}
async function clear(){for(const s of ['pdf','page']){const ks=await keys(s)||[];for(const k of ks)await del(s,k)}}
async function usage(){try{const e=await navigator.storage.estimate();const ks=await keys('pdf')||[];return{count:ks.length,bytes:e.usage||0}}catch(_){return{count:0,bytes:0}}}
window.PdfSource={open,clear,usage};
})();

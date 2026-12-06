/* 3D Study tab: lecture notes whose words highlight the structure in an interactive 3D body. */
import {LECTURES} from './study/content.js';
import {buildTerms,kindOf} from './study/terms.js';

const root=document.getElementById('studyRoot');
if(root){
const $=(s,r=root)=>r.querySelector(s);
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const store={get(k){try{return localStorage.getItem('uobcom-study-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('uobcom-study-'+k,v)}catch(e){}}};
let seen=new Set();try{seen=new Set(JSON.parse(store.get('seen')||'[]'))}catch(e){}
const saveSeen=()=>store.set('seen',JSON.stringify([...seen]));

let viewerP=null,viewer=null,T=null,stage=null,cur=null,active=null,termIds=[];
const KIND={real:'3D model',landmark:'Landmark pin',schematic:'Schematic',none:''};
const KIND_NOTE={
 real:'Real 3D model (BodyParts3D scan data).',
 landmark:'Pin placed on the real bone. Position is approximate.',
 schematic:'Schematic: simplified shape placed on the real bones and muscles. Not from a scan; shape and size are approximate.'};

function md(s){
  return esc(s)
   .replace(/\[\[([\w:-]+)\|([^\]]+)\]\]/g,(m,id,t)=>tm(id,t))
   .replace(/\[\[([\w:-]+)\]\]/g,(m,id)=>tm(id,id))
   .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
}
function tm(id,text){return `<button type="button" class="tm" data-t="${id}">${text}</button>`}

function showList(){
  teardownView();
  if(viewer)viewer.setActive(false);
  history.replaceState(null,'','#study');
  root.innerHTML=`<div class="pagehead lecs-head"><div><h2>3D Study</h2><div class="sub">Lecture notes where every underlined word lights up on a 3D body · دراسة ثلاثية الأبعاد</div></div></div>
  <div class="lecgroup"><div class="lecrows">${LECTURES.map(l=>{
    const n=countTerms(l);const s=l.sections.length;
    return `<button class="lecrow" data-id="${l.id}"><span><b>${esc(l.code)} · ${esc(l.title)}</b><small>${esc(l.subject)} · ${n} clickable terms<span class="vtag">3D</span></small></span><span class="go" aria-hidden="true">→</span></button>`}).join('')}</div></div>
  <p class="svcred">3D anatomy from <a href="https://lifesciencedb.jp/bp3d/?lng=en" target="_blank" rel="noopener">BodyParts3D</a> (© DBCLS, CC BY-SA 2.1 Japan). The lecture text is rebuilt from your slides; structures that BodyParts3D does not include (breast, axillary vessels, nerves, lymph nodes, fasciae) are drawn as labelled <em>schematic</em> shapes.</p>`;
  root.querySelectorAll('.lecrow').forEach(b=>b.onclick=()=>{openLecture(b.dataset.id);scrollTo({top:0})});
}
function idsIn(l){const out=new Set();const re=/\[\[([\w:-]+)[|\]]/g;JSON.stringify(l.sections).replace(re,(m,id)=>{out.add(id);return m});return out}
function countTerms(l){return idsIn(l).size}

async function ensureViewer(){
  if(viewer)return viewer;
  if(!viewerP){
    stage=document.createElement('div');stage.className='sv-3d';
    viewerP=import('./atlas/scene.js').then(m=>m.createViewer(stage,{base:'atlas/'})).then(v=>{viewer=v;stage.__v=v;T=buildTerms(v.meta);v.onLayers(syncLayers);return v});
  }
  return viewerP;
}

function teardownView(){document.removeEventListener('keydown',onKey)}
function onKey(e){if(e.key==='Escape'&&cur){clearSel()}}

async function openLecture(id){
  const L=LECTURES.find(x=>x.id===id);if(!L)return showList();
  cur=L;active=null;store.set('last',id);
  history.replaceState(null,'','#study/'+id);
  root.innerHTML=`<div class="lv-bar"><button class="lvbtn" id="svBack" type="button">‹ All</button><div><h2>${esc(L.title)}</h2><div class="sub">${esc(L.code)} · ${esc(L.subject)}</div></div></div><div class="lecload" role="status"><i class="spin"></i>Loading the 3D body… (about 3 MB, saved by your browser after the first time)</div>`;
  $('#svBack').onclick=()=>{showList();scrollTo({top:0})};
  let v;
  try{v=await ensureViewer()}catch(err){
    if(cur!==L)return;
    root.querySelector('.lecload').innerHTML=`3D view could not start here.<br><small>${esc(err&&err.message||err)}. It needs WebGL and the website opened over http(s) (not by double-clicking the file).</small>`;viewerP=null;return}
  if(cur!==L)return;
  termIds=[...idsIn(L)];
  root.innerHTML=`<div class="lv-bar"><button class="lvbtn" id="svBack" type="button">‹ All</button><div><h2>${esc(L.title)}</h2><div class="sub">${esc(L.code)} · ${esc(L.subject)} · <span id="svProg"></span></div></div></div>
  <div class="sv-grid">
   <div class="sv-side"><div class="sv-stage" id="svStage">
     <div class="sv-tools" role="toolbar" aria-label="3D view">
      <div class="sv-views">${['front','back','right','left'].map(n=>`<button type="button" class="svchip" data-view="${n}">${n[0].toUpperCase()+n.slice(1)}</button>`).join('')}<button type="button" class="svchip" id="svReset" title="Clear selection and reset view">Reset</button><button type="button" class="svchip lbtn" id="svLayersBtn" aria-expanded="false">Layers</button></div>
      <div class="sv-pick"><button type="button" class="svchip layer" id="svPick" aria-pressed="false" title="Tap bones in the 3D view, or choose from the list">Pick bones</button><button type="button" class="svchip layer" id="svIso" aria-pressed="false" disabled>Show only picked</button><button type="button" class="svchip" id="svPickClear" hidden>Clear</button></div>
      <div class="sv-bonelist" id="svBoneList" hidden></div>
      <div class="sv-layers">${[['bone','Bones'],['muscle','Muscles'],['vessel','Vessels'],['nerve','Nerves & nodes'],['soft','Fascia & breast']].map(([k,t])=>`<button type="button" class="svchip layer" data-layer="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
     </div>
     <div class="sv-info" id="svInfo" aria-live="polite"><span class="sv-hint">Tap an underlined word →</span></div>
   </div></div>
   <article class="sv-text">
     <p class="svintro">${esc(L.intro)}</p>
     <nav class="svnav" aria-label="Sections">${L.sections.map(s=>`<a href="#" data-sec="${s.id}">${esc(s.h.replace(/^\w/,c=>c))}</a>`).join('')}</nav>
     ${L.sections.map(s=>`<section id="sv-${s.id}" class="svsec"><h3>${esc(s.h)}</h3>${s.b.map(block).join('')}</section>`).join('')}
     <div class="svlegend"><b>Legend</b><span><i class="k real"></i>Real 3D model</span><span><i class="k landmark"></i>Landmark pin</span><span><i class="k schem"></i>Schematic (not a scan)</span></div>
     <p class="svcred">${esc(L.refs||'')}<br>3D anatomy: <a href="https://lifesciencedb.jp/bp3d/?lng=en" target="_blank" rel="noopener">BodyParts3D</a> © DBCLS, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 Japan</a> (simplified, right side only). Viewer: three.js (MIT). Always check against your lecturer's slides and textbook.</p>
   </article>
  </div>`;
  $('#svStage').prepend(stage);
  wire();v.select(null);v.resetLayers();v.setActive(true);v.setView('front');syncLayers(v.getLayers());paintSeen();
  document.addEventListener('keydown',onKey);
}
function block(b){
  if(b.p)return `<p>${md(b.p)}</p>`;
  if(b.ul)return `<ul>${b.ul.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`;
  if(b.ol)return `<ol>${b.ol.map(x=>`<li>${md(x)}</li>`).join('')}</ol>`;
  if(b.dl)return `<dl>${b.dl.map(([k,d])=>`<div><dt>${md(k)}</dt><dd>${md(d)}</dd></div>`).join('')}</dl>`;
  if(b.note)return `<div class="svnote ${b.note}"><span class="ni" aria-hidden="true">${b.note==='clin'?'✚':'✎'}</span><div>${md(b.t)}</div></div>`;
  if(b.mcq){const m=b.mcq;return `<div class="svmcq" data-ok="${m.o.findIndex(o=>o.ok)}"><p class="q">${md(m.q)}</p><div class="opts">${m.o.map((o,i)=>`<button type="button" class="opt" data-i="${i}" data-t="${o.term}">${String.fromCharCode(65+i)}. ${esc(o.t)}</button>`).join('')}</div><p class="why" hidden>${md(m.why)}</p></div>`}
  return '';
}
function wire(){
  $('#svBack').onclick=()=>{showList();scrollTo({top:0})};
  root.querySelectorAll('.tm').forEach(b=>b.onclick=()=>pick(b.dataset.t,b));
  root.querySelectorAll('.svmcq .opt').forEach(b=>b.onclick=()=>{
    const box=b.closest('.svmcq'),ok=+box.dataset.ok,i=+b.dataset.i;
    box.querySelectorAll('.opt').forEach((o,k)=>{o.classList.toggle('right',k===ok);o.classList.toggle('wrong',k===i&&k!==ok);o.disabled=false});
    box.classList.toggle('good',i===ok);box.classList.add('done');box.querySelector('.why').hidden=false;
    pick(b.dataset.t);
  });
  root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>viewer.setView(b.dataset.view));
  root.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{viewer.setLayers({[b.dataset.layer]:b.getAttribute('aria-pressed')!=='true'},true)});
  wirePick();
  $('#svLayersBtn').onclick=e=>{const t=$('.sv-tools');const o=t.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o)};
  $('#svReset').onclick=()=>{clearSel();viewer.clearPicks();viewer.setPickMode(false);viewer.resetLayers();viewer.setView('front')};
  root.querySelectorAll('.svnav a').forEach(a=>a.onclick=e=>{e.preventDefault();const el=$('#sv-'+a.dataset.sec);if(el)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
}
const BONE_GROUPS=[['Clavicle',['clavicle']],['Scapula',['scapula']],['Humerus',['humerus']],['Radius',['radius']],['Ulna',['ulna']],
  ['Carpals',['scaphoid','lunate','triquetrum','pisiform','trapezium','trapezoid','capitate','hamate']],
  ['Metacarpals',[1,2,3,4,5].map(i=>'mc'+i)],['Phalanges',[...[1,2,3,4,5].map(i=>'pp'+i),...[2,3,4,5].map(i=>'mp'+i),...[1,2,3,4,5].map(i=>'dp'+i)]],
  ['Ribs',Array.from({length:12},(_,i)=>'rib'+(i+1))],['Sternum',['manubrium','sternum-body','xiphoid']]];
function wirePick(){
  const list=$('#svBoneList'),btn=$('#svPick'),iso=$('#svIso'),clr=$('#svPickClear');
  list.innerHTML=BONE_GROUPS.map(([n],i)=>`<button type="button" class="svchip layer" data-bg="${i}" aria-pressed="false">${n}</button>`).join('');
  list.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>viewer.togglePick(BONE_GROUPS[+b.dataset.bg][1]));
  btn.onclick=()=>viewer.setPickMode(btn.getAttribute('aria-pressed')!=='true');
  iso.onclick=()=>viewer.setIsolate(iso.getAttribute('aria-pressed')!=='true');
  clr.onclick=()=>viewer.clearPicks();
  viewer.onPick(syncPick);syncPick(viewer.getPicks());
}
function syncPick(st){
  const list=$('#svBoneList');if(!list)return;
  const P=new Set(st.picked),n=P.size;
  $('#svPick').setAttribute('aria-pressed',st.pickMode);list.hidden=!st.pickMode;
  const iso=$('#svIso');iso.disabled=!n;iso.setAttribute('aria-pressed',st.isolate);iso.textContent=st.isolate?'Showing only picked':(n?`Show only picked (${n})`:'Show only picked');
  $('#svPickClear').hidden=!n;
  list.querySelectorAll('[data-bg]').forEach(b=>{const m=BONE_GROUPS[+b.dataset.bg][1];b.setAttribute('aria-pressed',m.every(x=>P.has(x)))});
  const h=$('#svInfo .sv-hint');if(h&&st.pickMode)h.textContent=n?'Tap more bones, then “Show only picked”':'Tap a bone in the 3D view or choose from the list';
}
function syncLayers(l){root.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',!!l[b.dataset.layer]))}
function clearSel(){active=null;viewer&&viewer.select(null);root.querySelectorAll('.tm[aria-pressed="true"]').forEach(x=>x.setAttribute('aria-pressed','false'));const i=$('#svInfo');if(i)i.innerHTML='<span class="sv-hint">Tap an underlined word →</span>'}
function flat(list){return [...new Set((list||[]).flatMap(c=>T[c]&&!viewer.meta.parts[c]?T[c].parts:[c]))]}
function pick(id,btn){
  const t=T&&T[id];if(!t||!viewer)return;
  active=id;
  root.querySelectorAll('.tm[aria-pressed="true"]').forEach(x=>x.setAttribute('aria-pressed','false'));
  root.querySelectorAll(`.tm[data-t="${id}"]`).forEach(x=>x.setAttribute('aria-pressed','true'));
  viewer.select({parts:t.parts,sketch:t.sketch,pins:t.pins,ctx:flat(t.ctx),label:t.label,view:t.view});
  const k=kindOf(t);
  $('#svInfo').innerHTML=`<b>${esc(t.label)}</b><span class="kb ${k}">${KIND[k]}</span><small>${KIND_NOTE[k]}</small>`;
  if(!seen.has(id)){seen.add(id);saveSeen();paintSeen()}
}
function paintSeen(){
  if(!cur)return;
  root.querySelectorAll('.tm').forEach(b=>b.classList.toggle('seen',seen.has(b.dataset.t)));
  const n=termIds.filter(x=>seen.has(x)).length;const p=$('#svProg');if(p)p.textContent=`explored ${n} of ${termIds.length} terms`;
}

function enter(){
  const m=location.hash.match(/^#study\/(\w+)/);
  if(cur&&root.querySelector('.sv-grid')){viewer&&viewer.setActive(true)}
  else if(m&&LECTURES.some(l=>l.id===m[1]))openLecture(m[1]);
  else showList();
}
document.addEventListener('tabchange',e=>{if(e.detail==='study')enter();else if(viewer)viewer.setActive(false)});
addEventListener('hashchange',()=>{
  if(!location.hash.startsWith('#study')||root.closest('.hidden'))return;
  const m=location.hash.match(/^#study\/(\w+)/);
  if(m&&LECTURES.some(l=>l.id===m[1])){if(!cur||cur.id!==m[1]||!root.querySelector('.sv-grid'))openLecture(m[1])}
  else if(root.querySelector('.sv-grid'))showList();
});
if(location.hash.startsWith('#study'))enter();else showList();
}

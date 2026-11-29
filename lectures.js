/* Lectures: slide viewer with optional YouTube video that follows the slides. */
(function(){
const root=document.getElementById('lecRoot');if(!root)return;
let data=window.LECTURES||[];let openTok=0;
const $=(s,r=root)=>r.querySelector(s);
const pad=n=>String(n).padStart(3,'0');
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=s=>{s=Math.max(0,s|0);const h=s/3600|0,m=(s%3600)/60|0,x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const store={get(k){try{return localStorage.getItem('uobcom-lec-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('uobcom-lec-'+k,v)}catch(e){}}};
const BASE='https://www.youtube-nocookie.com/embed/';
let teardown=null, post=()=>{};

function setHash(h){try{history.replaceState(null,'',h)}catch(e){}}

function showList(){
 if(teardown){teardown();teardown=null}
 post=()=>{};
 const groups=[];data.forEach(l=>{let g=groups.find(x=>x.s===l.subject);if(!g)groups.push(g={s:l.subject,items:[]});g.items.push(l)});
 root.innerHTML=`<div class="pagehead lecs-head"><div><h2>Lectures</h2><div class="sub">Slides with video, right in your browser · المحاضرات</div></div></div>`+
 (groups.length?groups.map(g=>`<div class="lecgroup"><h3>${esc(g.s)}</h3><div class="lecrows">${g.items.map(l=>`<button class="lecrow" data-id="${esc(l.id)}"><span><b>${esc(l.title)}</b><small>${l.slides?l.slides+' slides':'PDF'}${l.video?'<span class="vtag">Video</span>':''}</small></span><span class="go" aria-hidden="true">→</span></button>`).join('')}</div></div>`).join(''):'<div class="lecempty">No lectures yet. They will appear here.</div>')+'<div class="lecsaved" id="lecSaved"></div>';
 paintSaved();
 root.querySelectorAll('.lecrow').forEach(b=>b.onclick=()=>{open(b.dataset.id);scrollTo({top:0})});
 if(location.hash.startsWith('#lectures/'))setHash('#lectures');
}

async function paintSaved(){
 const el=$('#lecSaved');if(!el||!window.PdfSource||!data.some(l=>l.pdf))return;
 const u=await PdfSource.usage();if(!u.count||!$('#lecSaved'))return;
 el.innerHTML=`Saved on this device: ${u.count} lecture${u.count>1?'s':''} · ${(u.bytes/1048576).toFixed(0)} MB <button type="button" id="lecClear">Clear</button>`;
 $('#lecClear').onclick=async()=>{await PdfSource.clear();paintSaved();el.textContent='Cleared.'};
}

async function open(id,startSlide){
 const lec=data.find(l=>l.id===id);if(!lec)return showList();
 if(teardown){teardown();teardown=null}
 const tok=++openTok;
 if(lec.pdf){
  root.innerHTML=`<div class="lv-bar"><button class="lvbtn" id="lvBack" type="button">‹ All lectures</button><div><h2>${esc(lec.title)}</h2><div class="sub">${esc(lec.subject)}</div></div></div><div class="lecload" role="status"><i class="spin"></i>Loading lecture…</div>`;
  $('#lvBack').onclick=()=>{openTok++;showList();scrollTo({top:0})};
  try{lec._src=await PdfSource.open(lec)}catch(err){
   if(tok!==openTok)return;
   root.querySelector('.lecload').innerHTML=`Could not load this lecture. Check your connection and try again.<br><small>${esc(err&&err.message||err)}</small>`;return;
  }
  if(tok!==openTok){lec._src.close();return}
  lec.slides=lec._src.n;lec.aspect=lec._src.aspect;
 }
 const src=lec.pdf?lec._src:null;
 const n=lec.slides,dir=`lectures/${lec.id}/`;
 const sync=(lec.sync||[]).map(a=>({slide:+a[0],t:+a[1],label:a[2]||''})).sort((a,b)=>a.slide-b.slide);
 const clamp=v=>Math.min(n,Math.max(1,v|0||1));
 let i=clamp(startSlide||store.get(id)||1);
 root.innerHTML=`
 <div class="lv-bar"><button class="lvbtn" id="lvBack" type="button">‹ All lectures</button><div><h2>${esc(lec.title)}</h2><div class="sub">${esc(lec.subject)} · ${n} slides</div></div></div>
 <div class="lv-grid ${lec.video?'has-video':''}">
  <div class="lv-main">
   <div class="stage" id="stage" role="group" aria-label="Slide viewer" style="aspect-ratio:${lec.aspect||'16/9'}">
    <img id="slide" alt="">
    <button class="nb prev" id="nbPrev" type="button" aria-label="Previous slide">‹</button>
    <button class="nb next" id="nbNext" type="button" aria-label="Next slide">›</button>
    <span class="badge-n tnum" id="badge"></span>
    <div class="fsbar" id="fsbar"><button class="lvbtn" id="fPrev" type="button" aria-label="Previous slide">‹</button><span class="cnt" id="fCnt"></span><button class="lvbtn" id="fNext" type="button" aria-label="Next slide">›</button><button class="lvbtn" id="fZoom" type="button" aria-label="Zoom">1×</button><button class="lvbtn" id="fClose" type="button" aria-label="Exit full screen">✕</button></div>
   </div>
   <div class="ctrl">
    <button class="lvbtn" id="cPrev" type="button" aria-label="Previous slide">‹</button>
    <span class="cnt" id="cnt" aria-live="polite"></span>
    <button class="lvbtn" id="cNext" type="button" aria-label="Next slide">›</button>
    <input class="scrub" id="scrub" type="range" min="1" max="${n}" value="${i}" aria-label="Slide number">
    <button class="lvbtn" id="zoomBtn" type="button" aria-label="Zoom">1×</button>
    <button class="lvbtn" id="fs" type="button" aria-label="Full screen">⛶</button>
   </div>
   <div class="thumbs" id="thumbs">${Array.from({length:n},(_,k)=>`<button class="thumb" type="button" data-n="${k+1}" aria-label="Go to slide ${k+1}"><img loading="lazy" decoding="async" alt="" ${src?'':`src="${dir}t-${pad(k+1)}.webp"`}><i>${k+1}</i></button>`).join('')}</div>
   <p class="hint"><span class="h-key">Arrow keys to move · F full screen · +/− zoom</span><span class="h-touch">Swipe or tap the sides · double-tap the middle to zoom · pinch to zoom</span></p>
  </div>
  ${lec.video?`<aside class="lv-video"><div class="vwrap"><iframe id="yt" title="Lecture video" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="${BASE}${esc(lec.video)}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1"></iframe></div>
   ${sync.length?`<label class="follow"><input type="checkbox" id="follow" checked> Video follows slides</label>
   <ul class="chapters" id="chapters">${sync.map((s,k)=>`<li><button type="button" data-k="${k}"><time>${fmt(s.t)}</time><span class="ch-label">Slide ${s.slide}${s.label?' · '+esc(s.label):''}</span></button></li>`).join('')}</ul>`:''}
  </aside>`:''}
 </div>`;
 const img=$('#slide'),stage=$('#stage'),yt=$('#yt'),follow=$('#follow');
 let ready=false,lastEntry=null,dirn='next',first=true,paintTok=0,io=null;
 if(yt)yt.addEventListener('load',()=>{ready=true});
 post=(func,args=[])=>{if(yt&&ready&&yt.contentWindow)yt.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'*')};
 const entryFor=s=>{let e=null;for(const x of sync)if(x.slide<=s)e=x;return e};
 function seek(force){if(!follow||!follow.checked||!sync.length)return;const e=entryFor(i);if(e&&(force||e!==lastEntry)){lastEntry=e;post('seekTo',[e.t,true])}}
 function paintChapters(){const e=entryFor(i);root.querySelectorAll('#chapters button').forEach((b,k)=>b.setAttribute('aria-current',sync[k]===e))}
 function paint(){
  img.classList.remove('in-next','in-prev');void img.offsetWidth;
  if(!first)img.classList.add(dirn==='next'?'in-next':'in-prev');
  img.alt=`Slide ${i} of ${n}`;
  if(src){const t=++paintTok;stage.classList.add('busy');src.slide(i,0).then(u=>{if(t===paintTok){img.src=u;stage.classList.remove('busy')}}).catch(()=>{if(t===paintTok)stage.classList.remove('busy')})}
  else img.src=`${dir}s-${pad(i)}.webp`;
  z=1;tx=ty=0;applyZ();$('#fCnt').textContent=`${i} / ${n}`;$('#cnt').textContent=`${i} / ${n}`;$('#badge').textContent=`${i} / ${n}`;$('#scrub').value=i;
  [$('#nbPrev'),$('#cPrev')].forEach(b=>b.disabled=i<=1);[$('#nbNext'),$('#cNext')].forEach(b=>b.disabled=i>=n);
  root.querySelectorAll('.thumb').forEach(t=>t.setAttribute('aria-current',+t.dataset.n===i));
  const th=root.querySelector(`.thumb[data-n="${i}"]`);if(th&&th.scrollIntoView)th.scrollIntoView({inline:'center',block:'nearest',behavior:first?'auto':'smooth'});
  [i-1,i+1].forEach(k=>{if(k>=1&&k<=n){if(src)src.slide(k,1).catch(()=>{});else{const p=new Image();p.src=`${dir}s-${pad(k)}.webp`}}});
  store.set(id,i);setHash(`#lectures/${id}/${i}`);paintChapters();first=false;
 }
 function go(k,force){k=clamp(k);if(k===i&&!force)return;dirn=k>i?'next':'prev';i=k;paint();seek(false)}
 $('#lvBack').onclick=()=>{showList();scrollTo({top:0})};
 ['#nbPrev','#cPrev'].forEach(s=>$(s).onclick=()=>go(i-1));
 ['#nbNext','#cNext'].forEach(s=>$(s).onclick=()=>go(i+1));
 $('#scrub').oninput=e=>go(+e.target.value);
 root.querySelectorAll('.thumb').forEach(t=>t.onclick=()=>go(+t.dataset.n));
  if(follow)follow.onchange=()=>{if(follow.checked)seek(true)};
 root.querySelectorAll('#chapters button').forEach(b=>b.onclick=()=>{const s=sync[+b.dataset.k];lastEntry=null;go(s.slide,true);lastEntry=s;post('seekTo',[s.t,true]);post('playVideo')});

 if(src){
  io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);const im=en.target.querySelector('img');src.thumb(+en.target.dataset.n).then(u=>{im.src=u}).catch(()=>{})}),{root:$('#thumbs'),rootMargin:'0px 400px'});
  root.querySelectorAll('.thumb').forEach(t=>io.observe(t));
  setTimeout(()=>src.prefetchAll(),600);
 }
 // ---- zoom, gestures, full screen (touch + mouse) ----
 let z=1,tx=0,ty=0,pfs=false,hideT=null,lastTap=0,lastType='mouse';
 const zbs=[$('#zoomBtn'),$('#fZoom')];
 function applyZ(){
  const w=stage.clientWidth,h=stage.clientHeight,mx=(z-1)*w/2,my=(z-1)*h/2;
  tx=Math.max(-mx,Math.min(mx,tx));ty=Math.max(-my,Math.min(my,ty));
  img.style.transform=z===1?'':`translate(${tx}px,${ty}px) scale(${z})`;
  stage.classList.toggle('zoomed',z>1);
  const t=(Math.round(z*10)/10)+'×';zbs.forEach(b=>b.textContent=t);
 }
 function zoomAt(nz,cx,cy){
  nz=Math.max(1,Math.min(4,nz));const r=stage.getBoundingClientRect();
  const px=cx-(r.left+r.width/2),py=cy-(r.top+r.height/2);
  tx=px-(px-tx)*nz/z;ty=py-(py-ty)*nz/z;z=nz;if(z===1){tx=ty=0}applyZ();
 }
 function stepZoom(){const r=stage.getBoundingClientRect();const nz=z<1.5?2:z<2.5?3:1;zoomAt(nz,r.left+r.width/2,r.top+r.height/2)}
 zbs.forEach(b=>b.onclick=stepZoom);
 const isFs=()=>document.fullscreenElement===stage||pfs;
 function poke(){stage.classList.remove('idle');clearTimeout(hideT);if(isFs())hideT=setTimeout(()=>stage.classList.add('idle'),2800)}
 function syncFs(){stage.classList.toggle('is-fs',isFs());applyZ();poke()}
 function pseudo(on){pfs=on;stage.classList.toggle('pfs',on);document.documentElement.classList.toggle('lock',on);syncFs()}
 function setFs(on){
  if(on){
   if(stage.requestFullscreen){Promise.resolve(stage.requestFullscreen()).catch(()=>pseudo(true))}else pseudo(true);
  }else{
   if(document.fullscreenElement)document.exitFullscreen();
   if(pfs)pseudo(false);
  }
 }
 $('#fs').onclick=()=>setFs(!isFs());$('#fClose').onclick=()=>setFs(false);
 [$('#fPrev'),$('#fNext')].forEach((b,k)=>b.onclick=()=>go(i+(k?1:-1)));
 $('#fsbar').addEventListener('pointerdown',poke);
 document.addEventListener('fullscreenchange',syncFs);
 // pointer gestures: swipe, tap zones, double-tap zoom, pinch, pan
 const ptrs=new Map();let g=null;
 stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return;
  lastType=e.pointerType;try{stage.setPointerCapture(e.pointerId)}catch(_){}
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1)g={x0:e.clientX,y0:e.clientY,t0:performance.now(),moved:0,type:e.pointerType};
  else if(ptrs.size===2){const [p,q]=[...ptrs.values()];g={pinch:true,d0:Math.hypot(p.x-q.x,p.y-q.y)||1,z0:z,mx:(p.x+q.x)/2,my:(p.y+q.y)/2}}
  poke();
 });
 stage.addEventListener('pointermove',e=>{
  const p=ptrs.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(g&&g.pinch&&ptrs.size===2){
   const [a,c]=[...ptrs.values()];const d=Math.hypot(a.x-c.x,a.y-c.y),mx=(a.x+c.x)/2,my=(a.y+c.y)/2;
   tx+=mx-g.mx;ty+=my-g.my;g.mx=mx;g.my=my;zoomAt(g.z0*d/g.d0,mx,my);
  }else if(g&&!g.pinch){g.moved+=Math.abs(dx)+Math.abs(dy);if(z>1){tx+=dx;ty+=dy;applyZ()}}
  if(e.pointerType!=='mouse'||isFs())poke();
 });
 function tapAt(e){
  const r=stage.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,now=performance.now();
  if(z>1){if(fx>.3&&fx<.7&&now-lastTap<320){zoomAt(1,e.clientX,e.clientY);lastTap=0}else lastTap=now;return}
  if(fx<.3){go(i-1);lastTap=0}else if(fx>.7){go(i+1);lastTap=0}
  else if(now-lastTap<320){zoomAt(2.5,e.clientX,e.clientY);lastTap=0}else lastTap=now;
 }
 function endPtr(e){
  if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
  if(g&&!g.pinch&&ptrs.size===0&&e.type==='pointerup'){
   const dx=e.clientX-g.x0,dy=e.clientY-g.y0,dt=performance.now()-g.t0;
   if(z===1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(i+(dx<0?1:-1));
   else if(g.moved<12&&dt<400&&g.type!=='mouse')tapAt(e);
  }
  if(g&&g.pinch&&ptrs.size<2){if(z<1.05)zoomAt(1,0,0);g=null}
  if(ptrs.size===0)g=null;
 }
 stage.addEventListener('pointerup',endPtr);stage.addEventListener('pointercancel',endPtr);
 stage.addEventListener('dblclick',e=>{if(lastType==='mouse')z>1?zoomAt(1,e.clientX,e.clientY):zoomAt(2.5,e.clientX,e.clientY)});
 stage.addEventListener('wheel',e=>{if(e.ctrlKey||z>1){e.preventDefault();if(e.ctrlKey)zoomAt(z*(1-e.deltaY*.01),e.clientX,e.clientY);else{tx-=e.deltaX;ty-=e.deltaY;applyZ()}}},{passive:false});
 // keyboard
 const key=e=>{
  if(document.getElementById('lectures').classList.contains('hidden'))return;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''))&&e.target.type!=='range')return;
  const k=e.key;
  if(k==='ArrowRight'){e.preventDefault();go(i+1)}else if(k==='ArrowLeft'){e.preventDefault();go(i-1)}
  else if(k==='Home')go(1);else if(k==='End')go(n);
  else if(k==='f'||k==='F')setFs(!isFs());
  else if(k==='Escape'&&pfs)setFs(false);
  else if(k==='+'||k==='='){const r=stage.getBoundingClientRect();zoomAt(z+.5,r.left+r.width/2,r.top+r.height/2)}
  else if(k==='-'){const r=stage.getBoundingClientRect();zoomAt(z-.5,r.left+r.width/2,r.top+r.height/2)}
  else if(k==='0')zoomAt(1,0,0);
 };
 document.addEventListener('keydown',key);
 // keep the screen awake while studying
 let wl=null;
 const wake=async()=>{try{if('wakeLock' in navigator&&document.visibilityState==='visible'&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}catch(_){}};
 document.addEventListener('visibilitychange',wake);wake();
 teardown=()=>{
  document.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',syncFs);document.removeEventListener('visibilitychange',wake);
  clearTimeout(hideT);if(document.fullscreenElement)document.exitFullscreen();document.documentElement.classList.remove('lock');
  try{wl&&wl.release()}catch(_){}
  if(io)io.disconnect();if(src){src.close();lec._src=null}
 };
 paint();
}

// pause video when leaving the Lectures tab
document.addEventListener('tabchange',e=>{if(e.detail!=='lectures')post('pauseVideo')});

// pick up PDFs added to pdfs/ even before the index was regenerated (GitHub Pages sites only)
async function discover(){
 if(!/\.github\.io$/.test(location.hostname))return;
 const user=location.hostname.split('.')[0],repo=location.pathname.split('/')[1];if(!repo)return;
 let tree;try{tree=JSON.parse(sessionStorage.getItem('uobcom-tree')||'null')}catch(_){}
 if(!tree||Date.now()-tree.t>6e5){
  try{const r=await fetch(`https://api.github.com/repos/${user}/${repo}/git/trees/main?recursive=1`);if(!r.ok)return;const j=await r.json();tree={t:Date.now(),f:(j.tree||[]).filter(x=>x.type==='blob'&&/^pdfs\/.+\.pdf$/i.test(x.path)).map(x=>[x.path,x.sha.slice(0,8)])};try{sessionStorage.setItem('uobcom-tree',JSON.stringify(tree))}catch(_){}}catch(_){return}
 }
 let added=false;
 tree.f.forEach(([path,v])=>{
  const ex=data.find(l=>l.pdf===path);if(ex){ex.v=ex.v||v;return}
  const parts=path.split('/').slice(1);const file=parts.pop().replace(/\.pdf$/i,'').replace(/_/g,' ');
  let h=5381;for(let c=0;c<path.length;c++)h=((h<<5)+h+path.charCodeAt(c))>>>0;
  data.push({id:'p'+h.toString(36),subject:parts.join(' / ')||'Lectures',title:file,slides:0,pdf:path,v});added=true;
 });
 if(added&&!teardown){const mm=location.hash.match(/^#lectures\/([\w-]+)(?:\/(\d+))?/);if(mm&&data.some(l=>l.id===mm[1]))open(mm[1],+mm[2]||0);else if(!location.hash.startsWith('#lectures/'))showList()}
}

const m=location.hash.match(/^#lectures\/([\w-]+)(?:\/(\d+))?/);
if(m&&data.some(l=>l.id===m[1]))open(m[1],+m[2]||0);else showList();
discover();
})();

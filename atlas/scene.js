import * as THREE from '../vendor/three/three.module.min.js';
import {OrbitControls} from '../vendor/three/OrbitControls.js';
import {loadAtlas} from './loader.js';

const COL={bone:0xe9dfcc,muscle:0xb4403f,artery:0xe0293b,vein:0x3b6cff,nerve:0xf2c84b,fascia:0x9fc3ff,breast:0xf0b9a1,line:0xffffff};
const NODE=[0x7ee081,0x4fd1c5,0xf6ad55,0xd6bcfa,0xfc8181];
const QUAD={UO:0xf6ad55,UI:0x63b3ed,LO:0x9ae6b4,LI:0xfbb6ce};
const HI=0xffcf5a;
const LAYER_OF={bone:'bone',muscle:'muscle',artery:'vessel',vein:'vessel',nerve:'nerve',node:'nerve',fascia:'soft',breast:'soft',line:'soft'};

export async function createViewer(host,{base='atlas/'}={}){
  const {meta,geos}=await loadAtlas(base);
  const canvas=document.createElement('canvas');canvas.className='gl';host.appendChild(canvas);
  const labels=document.createElement('div');labels.className='gl-labels';host.appendChild(labels);
  const r=new THREE.WebGLRenderer({canvas,antialias:!matchMedia('(pointer: coarse)').matches&&(devicePixelRatio||1)<2,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff,0x5a3a3a,1.25));
  const key=new THREE.DirectionalLight(0xffffff,1.5);key.position.set(60,120,180);scene.add(key);
  const rim=new THREE.DirectionalLight(0xffc9c9,.6);rim.position.set(-80,40,-120);scene.add(rim);
  const cam=new THREE.PerspectiveCamera(32,1,1,2500);
  const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.rotateSpeed=.7;ctl.panSpeed=.7;ctl.zoomSpeed=.8;ctl.minDistance=6;ctl.maxDistance=400;
  const world=new THREE.Group();scene.add(world);

  // ---------- registry of drawable things: key -> {group, layer, kind, mats[]}
  const items=new Map();
  const mkMat=(color,extra={})=>{const m=new THREE.MeshLambertMaterial({color,transparent:true,side:extra.side??THREE.FrontSide,emissive:extra.emissive??0x000000});m.forceSinglePass=true;return m};
  function register(id,obj,group,kind,baseColor,opts={}){
    const mats=[];obj.traverse(o=>{if(o.material)mats.push(o.material)});
    items.set(id,{id,obj,group,layer:LAYER_OF[group]||'soft',kind,baseColor,hiColor:opts.hiColor,mats,opacity:opts.opacity??1,label:opts.label||id,schematic:kind==='sketch'});
    world.add(obj);return items.get(id);
  }
  for(const [k,p] of Object.entries(meta.parts)){
    const m=new THREE.Mesh(geos[k],mkMat(COL[p.group]||0xffffff,{side:p.group==='muscle'?THREE.DoubleSide:THREE.FrontSide}));
    m.matrixAutoUpdate=false;
    register(k,m,p.group,'mesh',COL[p.group],{label:p.label});
  }
  // ---------- sketch builders
  const V=a=>new THREE.Vector3(a[0],a[1],a[2]);
  const tube=(pts,rad,mat)=>{const c=new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal');return new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(10,pts.length*8),rad,10,false),mat)};
  const sketch=meta.sketch||{};
  for(const [id,s] of Object.entries(sketch)){
    const col=s.t==='patch'?0xff7a1a:s.group==='node'?NODE[s.hue||0]:COL[s.group];
    const mat=mkMat(col,{side:['quad','grid','disc','ring'].includes(s.t)?THREE.DoubleSide:THREE.FrontSide});const g=new THREE.Group();
    const op=s.opacity??1;
    if(s.t==='tube')g.add(tube(s.pts,s.r||.2,mat));
    else if(s.t==='tubes')s.paths.forEach(p=>g.add(tube(p,s.r||.15,mat)));
    else if(s.t==='spheres')s.pts.forEach(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s.r||.5,16,12),mat);m.position.copy(V(p));g.add(m)});
    else if(s.t==='quad'){const q=s.pts.map(V),geo=new THREE.BufferGeometry().setFromPoints([q[0],q[1],q[2],q[0],q[2],q[3]]);geo.computeVertexNormals();g.add(new THREE.Mesh(geo,mat))}
    else if(s.t==='grid'){
      const pos=[],z=s.z;
      for(let j=0;j<z.length-1;j++)for(let i=0;i<z[j].length-1;i++){
        const a=z[j][i],b=z[j][i+1],c=z[j+1][i],d=z[j+1][i+1];if([a,b,c,d].some(v=>v==null))continue;
        const P=(ii,jj,zz)=>new THREE.Vector3(s.x0+ii*s.dx,s.y0+jj*s.dy,zz);
        const A=P(i,j,a),B=P(i+1,j,b),C=P(i,j+1,c),D=P(i+1,j+1,d);pos.push(A,B,C,B,D,C);
      }
      const geo=new THREE.BufferGeometry().setFromPoints(pos);geo.computeVertexNormals();g.add(new THREE.Mesh(geo,mat));
    }
    else if(s.t==='disc'){
      const m=new THREE.Mesh(new THREE.CircleGeometry(1,48),mat);
      if(s.flat){m.rotation.x=-Math.PI/2;m.scale.set(s.rx,s.ry,1);m.position.copy(V(s.c))}
      else{m.scale.set(s.rx,s.ry,1);m.position.set(s.c[0]+(s.shift?s.shift[0]:0),s.c[1]+(s.shift?s.shift[1]:0),s.c[2])}
      g.add(m);
    }
    else if(s.t==='ring'){const m=new THREE.Mesh(new THREE.TorusGeometry(s.R,s.tube,12,48),mat);m.position.copy(V(s.c));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),V(s.n).normalize());g.add(m)}
    else if(s.t==='line'){const m=mkMat(0xffffff,{emissive:0x666666});g.add(tube(s.pts,.07,m))}
    else if(s.t==='dome'){
      const sub={};
      // right breast: outer = patient-right (-X). quadrants by sphere phi range (see build notes)
      [['LO',0],['LI',1],['UI',2],['UO',3]].forEach(([q,k])=>{
        const geo=new THREE.SphereGeometry(1,28,14,k*Math.PI/2,Math.PI/2,0,Math.PI/2);geo.rotateX(Math.PI/2);
        const sx=q[1]==='O'?s.out:s.inn,sy=q[0]==='U'?s.up:s.down;
        const m=new THREE.Mesh(geo,mkMat(COL.breast,{side:THREE.DoubleSide}));m.scale.set(sx,sy,s.h);m.position.copy(V(s.c));
        const gg=new THREE.Group();gg.add(m);sub[q]=gg;
        register(`${id}:${q}`,gg,'breast','sketch',COL.breast,{hiColor:QUAD[q],label:`${s.label} – ${({UO:'upper outer',UI:'upper inner',LO:'lower outer',LI:'lower inner'})[q]} quadrant`,opacity:1});
      });
    }
    else if(s.t==='patch'){
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(s.v.flat(),3));geo.setIndex(s.ix);geo.computeVertexNormals();
      mat.polygonOffset=true;mat.polygonOffsetFactor=-3;mat.polygonOffsetUnits=-3;g.add(new THREE.Mesh(geo,mat));
    }
    else if(s.t==='nipple'){
      const n=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),mkMat(0xc9776a));n.position.set(s.c[0],s.c[1],s.c[2]+s.h-.05);
      const a=new THREE.Mesh(new THREE.CircleGeometry(1.7,32),mkMat(0xd89484));a.position.set(s.c[0],s.c[1],s.c[2]+s.h-.02);
      const ge=new THREE.Group();ge.add(a,n);g.add(ge);
    }
    const it=register(id,g,s.group,'sketch',col,{opacity:op,label:s.label});if(s.t==='patch')it.onlySel=true;
    if(s.t==='dome'){it.children=['UO','UI','LO','LI'].map(q=>`${id}:${q}`)}
  }
  // ---------- pins are DOM elements (CSS pulse) so the 3D scene is not redrawn every frame
  // normals at pins (for choosing a camera side)
  function pinNormal(id){
    const p=meta.pins[id];const k=pinBone(id);const g=k&&geos[k];if(!g)return new THREE.Vector3(0,0,1);
    const pos=g.attributes.position,nor=g.attributes.normal;let bi=0,bd=1e9;const t=V(p.p);
    for(let i=0;i<pos.count;i++){const d=(pos.getX(i)-t.x)**2+(pos.getY(i)-t.y)**2+(pos.getZ(i)-t.z)**2;if(d<bd){bd=d;bi=i}}
    return new THREE.Vector3(nor.getX(bi),nor.getY(bi),nor.getZ(bi));
  }
  const PB={sc:'scapula',cl:'clavicle',hu:'humerus',ra:'radius',ul:'ulna',st:'manubrium'};
  const pinBone=id=>PB[id.split('-')[0]];

  // ---------- state
  let layers={bone:true,muscle:false,vessel:false,nerve:false,soft:false};
  let manual=false;
  let sel=null;                                  // {parts,sketch,pins,label}
  const selSet=new Set(),selDirect=new Set(),ctxSet=new Set();
  let active=true;
  const picked=new Set();let isolate=false,pickMode=false,onPick=null;
  const ghostOp={bone:.32,muscle:.12,vessel:.2,nerve:.2,soft:.1};
  function styleAll(){
    hidden=[];
    for(const it of items.values()){
      const on=!!layers[it.layer];
      const sub=it.children&&it.children.length;
      const chosen=selSet.has(it.id);
      const auto=sel&&!manual;
      let vis=on||chosen, opacity=it.opacity, hi=false;
      if(auto&&it.layer!=='bone'&&!chosen&&!ctxSet.has(it.id))vis=false;
      if(it.onlySel&&!chosen)vis=false;
      const iso=isolate&&picked.size>0;
      if(iso){vis=chosen||(it.kind==='mesh'&&it.layer==='bone'&&picked.has(it.id))}
      if(sel&&sel.dim!==false){
        if(chosen){opacity=(it.group==='fascia')?Math.min(.9,it.opacity+.32):1;hi=true}
        else if(ctxSet.has(it.id)){vis=true}
        else if(vis){opacity=Math.min(it.opacity,ghostOp[it.layer]??.15)}
      }
      if(sub){it.obj.visible=false;continue}
      it.obj.visible=vis&&!(sel&&sel.hideOthers&&!chosen);
      it.obj.renderOrder=hi?10:(sel&&vis?1:3);
      for(const m of it.mats){
        m.opacity=opacity;m.depthWrite=opacity>.6;m.transparent=opacity<.999;
        if(hi){
          if(it.kind==='mesh'){m.color.setHex(HI);m.emissive.setHex(0x6b4300);m.emissiveIntensity=1}
          else{const c=(it.hiColor&&selDirect.has(it.id))?it.hiColor:it.baseColor;m.color.setHex(c);m.emissive.setHex(c);m.emissiveIntensity=.6}
        }else if(picked.has(it.id)){m.color.setHex(0xbcd6ff);m.emissive.setHex(0x16356b);m.emissiveIntensity=1}
        else{m.color.setHex(it.baseColor);m.emissive.setHex(0x000000);m.emissiveIntensity=0}
      }
    }
    // dome children (quadrants) are registered as their own items; the parent hides
    invalidate();
  }
  // quadrant items need a parent-like selection: selecting "breast" selects its 4 quadrants
  const expand=id=>{const it=items.get(id);return it&&it.children?it.children:[id]};

  // ---------- camera tween
  let tween=null;
  const tmp=new THREE.Vector3();
  function boundsOf(ids,pins){
    const box=new THREE.Box3();
    ids.forEach(id=>{const it=items.get(id);if(it)box.expandByObject(it.obj)});
    pins.forEach(id=>{const p=meta.pins[id];if(p)box.expandByPoint(V(p.p))});
    return box;
  }
  // while the camera travels, skip the faded background muscles (pop back in when it stops)
  let hidden=[];
  const restoreHidden=()=>{if(hidden.length){hidden.forEach(o=>o.visible=true);hidden=[];invalidate()}};
  function hideGhosts(){
    restoreHidden();if(!sel)return;
    for(const it of items.values())if(it.obj.visible&&it.kind==='mesh'&&it.layer!=='bone'&&!selSet.has(it.id)&&!ctxSet.has(it.id)){it.obj.visible=false;hidden.push(it.obj)}
  }
  function flyTo(center,radius,dir){
    const dist=Math.max(14,radius/Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*1.25*(host.clientWidth<host.clientHeight?1.15:1));
    const d=dir?dir.clone().normalize():cam.position.clone().sub(ctl.target).normalize();
    tween={t0:performance.now(),dur:480,fromP:cam.position.clone(),fromT:ctl.target.clone(),toT:center.clone(),toP:center.clone().add(d.multiplyScalar(dist))};
    hideGhosts();invalidate();
  }
  function setView(name){
    const dirs={front:[0,.05,1],back:[0,.05,-1],right:[-1,.05,0],left:[1,.05,0],top:[0,1,.05]};
    const c=ctl.target.clone(),b=new THREE.Box3();let n=0;
    for(const it of items.values())if(it.obj.visible&&it.kind==='mesh'){b.expandByObject(it.obj);n++}
    flyTo(n?b.getCenter(tmp).clone():c,n?b.getSize(new THREE.Vector3()).length()/2.4:30,V(dirs[name]||dirs.front));
  }
  function select(s){
    if(!s){sel=null;selSet.clear();selDirect.clear();ctxSet.clear();clearLabels();styleAll();return}
    sel={parts:s.parts||[],sketch:s.sketch||[],pins:s.pins||[],label:s.label||'',dim:s.dim,hideOthers:s.hideOthers,view:s.view};
    selSet.clear();selDirect.clear();ctxSet.clear();(s.ctx||[]).forEach(x=>expand(x).forEach(y=>ctxSet.add(y)));
    [...sel.parts,...sel.sketch].forEach(x=>selDirect.add(x));
    [...sel.parts,...sel.sketch].forEach(id=>expand(id).forEach(x=>selSet.add(x)));
    // automatic layers: bones + whatever layers the selection needs (unless the user set layers by hand)
    if(!manual){
      const need={bone:true,muscle:false,vessel:false,nerve:false,soft:false};
      for(const id of [...selSet,...ctxSet]){const it=items.get(id);if(it)need[it.layer]=true}
      layers=need;onLayers&&onLayers({...layers});
    }else for(const id of selSet){const it=items.get(id);if(it&&!layers[it.layer]){layers[it.layer]=true;onLayers&&onLayers({...layers})}}
    styleAll();
    const ids=[...selSet],box=boundsOf(ids,sel.pins);
    if(!box.isEmpty()){
      const c=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
      let rad=Math.max(size.length()/2,s.pins&&s.pins.length&&!ids.length?8:0,5.5);
      let dir=null;
      if(s.view)dir=V({front:[0,.08,1],back:[0,.08,-1],right:[-1,.1,0],left:[1,.1,0],top:[0,1,.1]}[s.view]||[0,.08,1]);
      else if(sel.pins.length===1&&!ids.length){dir=pinNormal(sel.pins[0]);dir.y+=.15;dir.z+=.25;if(dir.lengthSq()<.01)dir.set(0,.1,1)}
      else if(!tween&&cam.position.distanceTo(ctl.target)>350)dir=new THREE.Vector3(0,.1,1);
      flyTo(c,Math.min(rad*1.1,60),dir);
    }
    setLabels();
  }
  // ---------- labels (DOM overlay)
  let labelEls=[];
  function clearLabels(){labels.textContent='';labelEls=[]}
  function setLabels(){
    clearLabels();if(!sel)return;
    const add=(text,pos,cls='')=>{const d=document.createElement('div');if(cls==='pin'){d.className='gl-pin';d.innerHTML='<i></i><span></span>';d.lastChild.textContent=text}else{d.className='gl-label '+cls;d.textContent=text}labels.appendChild(d);labelEls.push({d,pos,pin:cls==='pin'})};
    if(sel.pins.length){sel.pins.forEach(id=>add(meta.pins[id].label,V(meta.pins[id].p),'pin'))}
    else if(sel.label){
      const ids=[...selSet];const box=boundsOf(ids,[]);
      if(!box.isEmpty())add(sel.label,box.getCenter(new THREE.Vector3()),'part');
    }
  }
  const sp=new THREE.Vector3();
  function placeLabels(){
    const w=host.clientWidth,h=host.clientHeight;
    for(const l of labelEls){
      sp.copy(l.pos).project(cam);
      const x=(sp.x+1)/2*w,y=(1-sp.y)/2*h,vis=sp.z<1;
      l.d.style.display=vis?'':'none';
      l.d.style.transform=l.pin?`translate(${x}px,${y}px)`:`translate(${Math.min(w-8,Math.max(8,x))}px,${Math.min(h-8,Math.max(8,y))}px) translate(-50%,-135%)`;
    }
  }
  // ---------- loop
  let need=true,raf=0,onLayers=null;
  const invalidate=()=>{need=true;if(!raf&&active)raf=requestAnimationFrame(loop)};
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();invalidate();
  }
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let warmStop=()=>{};
  let curPR=Math.min(devicePixelRatio||1,1.5);
  function loop(now){
    raf=0;
    if(tween){
      const k=reduce?1:Math.min(1,(performance.now()-tween.t0)/tween.dur),e=ease(k);
      cam.position.lerpVectors(tween.fromP,tween.toP,e);ctl.target.lerpVectors(tween.fromT,tween.toT,e);
      if(k>=1){tween=null;restoreHidden()}
    }
    const moved=ctl.update();
    const pr=tween?Math.min(.6,Math.min(devicePixelRatio||1,1.5)):Math.min(devicePixelRatio||1,1.5);if(pr!==curPR){curPR=pr;r.setPixelRatio(pr);r.setSize(host.clientWidth,host.clientHeight,false)}
    r.render(scene,cam);placeLabels();
    if(tween||moved||pr!==Math.min(devicePixelRatio||1,1.5))raf=requestAnimationFrame(loop);else need=false;
  }
  ctl.addEventListener('change',invalidate);ctl.addEventListener('start',()=>{tween=null;restoreHidden()});
  new ResizeObserver(resize).observe(host);
  // initial pose: anterior view of the right shoulder girdle and arm
  cam.position.set(-20,125,150);ctl.target.set(-22,118,0);ctl.update();
  styleAll();resize();setView('front');
  // pre-upload every mesh/program to the GPU in small idle slices so the first click on a part does not stall
  (function warm(){
    const rt=new THREE.WebGLRenderTarget(1,1);rt.texture.colorSpace=THREE.SRGBColorSpace;
    const list=[...items.values()].filter(it=>!(it.children&&it.children.length));let i=0,dead=false;
    const step=()=>{
      if(dead||!list.length)return;
      const t0=performance.now();
      const saved=list.map(it=>it.obj.visible);
      const batch=list.slice(i,i+3);i+=3;
      if(!batch.length)return;
      list.forEach(it=>it.obj.visible=false);batch.forEach(it=>it.obj.visible=true);
      r.setRenderTarget(rt);
      try{r.render(scene,cam)}catch(e){}
      r.setRenderTarget(null);
      list.forEach((it,k)=>it.obj.visible=saved[k]);
      (window.requestIdleCallback||setTimeout)(step,{timeout:200});
    };
    warmStop=()=>{dead=true;rt.dispose()};
    setTimeout(step,300);
  })();
  // ---------- bone picking: tap bones (or use the list) to collect them, then show only those
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
  const bonesVisible=()=>[...items.values()].filter(it=>it.kind==='mesh'&&it.layer==='bone'&&it.obj.visible).map(it=>it.obj);
  canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,t:performance.now()}});
  canvas.addEventListener('pointerup',e=>{
    if(!pickMode||!down)return;const d=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=performance.now()-down.t;down=null;
    if(d>6||dt>600)return;
    const rc=canvas.getBoundingClientRect();ndc.set((e.clientX-rc.left)/rc.width*2-1,-((e.clientY-rc.top)/rc.height)*2+1);
    ray.setFromCamera(ndc,cam);const hit=ray.intersectObjects(bonesVisible(),false)[0];if(!hit)return;
    const id=[...items.values()].find(it=>it.obj===hit.object)?.id;if(id)togglePick([id]);
  });
  function togglePick(ids,force){
    const on=force!==undefined?force:!ids.every(i=>picked.has(i));
    ids.forEach(i=>on?picked.add(i):picked.delete(i));
    if(!picked.size)isolate=false;
    styleAll();onPick&&onPick({picked:[...picked],isolate,pickMode});
  }
  function setIsolate(on){
    isolate=!!on&&picked.size>0;styleAll();onPick&&onPick({picked:[...picked],isolate,pickMode});
    if(isolate){const box=boundsOf([...picked],[]);if(!box.isEmpty())flyTo(box.getCenter(new THREE.Vector3()),Math.max(box.getSize(new THREE.Vector3()).length()/2*1.05,6),null)}
    else setView('front');
  }
  function setPickMode(on){pickMode=!!on;canvas.style.cursor=on?'crosshair':'';onPick&&onPick({picked:[...picked],isolate,pickMode})}
  function clearPicks(){picked.clear();isolate=false;styleAll();onPick&&onPick({picked:[],isolate:false,pickMode})}
  const api={togglePick,setIsolate,setPickMode,clearPicks,onPick(f){onPick=f},getPicks:()=>({picked:[...picked],isolate,pickMode}),select,setLayers(l,user){layers={...layers,...l};if(user)manual=true;styleAll();onLayers&&onLayers({...layers})},resetLayers(){manual=false;layers={bone:true,muscle:false,vessel:false,nerve:false,soft:false};styleAll();onLayers&&onLayers({...layers})},getLayers:()=>({...layers}),setView,
    onLayers(f){onLayers=f},setActive(on){active=on;if(on){resize();invalidate()}else if(raf){cancelAnimationFrame(raf);raf=0}},meta,items,THREE,cam,ctl,invalidate,render(){r.render(scene,cam)},dispose(){warmStop();r.dispose()}};
  return api;
}

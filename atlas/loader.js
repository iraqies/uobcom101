import * as THREE from '../vendor/three/three.module.min.js';
/* Reads atlas.json + atlas.bin (16-bit quantised positions + uint16 indices per part). */
export async function loadAtlas(base='atlas/'){
  const [meta,buf]=await Promise.all([fetch(base+'atlas.json').then(r=>r.json()),fetch(base+'atlas.bin').then(r=>r.arrayBuffer())]);
  const geos={};
  for(const [key,p] of Object.entries(meta.parts)){
    const q=new Uint16Array(buf,p.off,p.nv*3),idx=new Uint16Array(buf,p.off+p.nv*6+((p.nv*6)%4?0:0),p.nf*3);
    const pos=new Float32Array(p.nv*3);
    for(let i=0;i<p.nv;i++)for(let a=0;a<3;a++)pos[i*3+a]=p.min[a]+q[i*3+a]/65535*(p.max[a]-p.min[a]);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx),1));
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
    geos[key]=g;
  }
  return {meta,geos,THREE};
}

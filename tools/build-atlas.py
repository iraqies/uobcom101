#!/usr/bin/env python3
"""Build atlas/atlas.bin + atlas/atlas.json for the 3D study view from BodyParts3D STL meshes.

BodyParts3D (c) The Database Center for Life Science, CC BY-SA 2.1 Japan.
Source: https://github.com/Kevin-Mattheus-Moerman/BodyParts3D  (assets/BodyParts3D_data/stl)
Usage:  python3 tools/build-atlas.py /path/to/BodyParts3D/assets/BodyParts3D_data
Meshes are welded, simplified by vertex clustering, converted to three.js axes (X=patient left,
Y=up, Z=anterior; centimetres) and quantised to 16 bit.
"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from _stl import load_stl, weld
from _landmarks import Geo, pins
from _sketch import build as build_sketch

OUT = Path(__file__).resolve().parent.parent / "atlas"
# id -> (key, label, group, target faces)
DETAIL_BONE = 0.9
DETAIL = 0.6   # global mesh-detail factor for parts over 3000 faces (keeps the viewer smooth on phones)
PARTS = {
 # bones
 "FMA13322": ("clavicle", "Clavicle", "bone", 5200),
 "FMA13395": ("scapula", "Scapula", "bone", 16000),
 "FMA23130": ("humerus", "Humerus", "bone", 12000),
 "FMA23464": ("radius", "Radius", "bone", 7000),
 "FMA23467": ("ulna", "Ulna", "bone", 8000),
 "FMA24435": ("scaphoid", "Scaphoid", "bone", 1500),
 "FMA24437": ("lunate", "Lunate", "bone", 1500),
 "FMA24439": ("triquetrum", "Triquetrum", "bone", 1500),
 "FMA24441": ("pisiform", "Pisiform", "bone", 1200),
 "FMA24443": ("trapezium", "Trapezium", "bone", 1500),
 "FMA23725": ("trapezoid", "Trapezoid", "bone", 1500),
 "FMA24446": ("capitate", "Capitate", "bone", 1800),
 "FMA24448": ("hamate", "Hamate", "bone", 1800),
 "FMA24464": ("mc1", "1st metacarpal", "bone", 1500),
 "FMA24466": ("mc2", "2nd metacarpal", "bone", 1500),
 "FMA24468": ("mc3", "3rd metacarpal", "bone", 1500),
 "FMA24470": ("mc4", "4th metacarpal", "bone", 1500),
 "FMA24472": ("mc5", "5th metacarpal", "bone", 1500),
 "FMA24450": ("pp1", "Proximal phalanx of thumb", "bone", 900),
 "FMA24451": ("pp2", "Proximal phalanx of index", "bone", 900),
 "FMA24452": ("pp3", "Proximal phalanx of middle", "bone", 900),
 "FMA24453": ("pp4", "Proximal phalanx of ring", "bone", 900),
 "FMA24454": ("pp5", "Proximal phalanx of little", "bone", 900),
 "FMA24455": ("mp2", "Middle phalanx of index", "bone", 700),
 "FMA24456": ("mp3", "Middle phalanx of middle", "bone", 700),
 "FMA24457": ("mp4", "Middle phalanx of ring", "bone", 700),
 "FMA24458": ("mp5", "Middle phalanx of little", "bone", 700),
 "FMA24459": ("dp1", "Distal phalanx of thumb", "bone", 700),
 "FMA24460": ("dp2", "Distal phalanx of index", "bone", 700),
 "FMA24461": ("dp3", "Distal phalanx of middle", "bone", 700),
 "FMA24462": ("dp4", "Distal phalanx of ring", "bone", 700),
 "FMA24463": ("dp5", "Distal phalanx of little", "bone", 700),
 "FMA7857": ("rib1", "1st rib", "bone", 3500),
 "FMA7882": ("rib2", "2nd rib", "bone", 3000),
 "FMA7909": ("rib3", "3rd rib", "bone", 3000),
 "FMA7957": ("rib4", "4th rib", "bone", 3000),
 "FMA8066": ("rib5", "5th rib", "bone", 3000),
 "FMA8175": ("rib6", "6th rib", "bone", 3000),
 "FMA8229": ("rib7", "7th rib", "bone", 2800),
 "FMA8283": ("rib8", "8th rib", "bone", 2500),
 "FMA8364": ("rib9", "9th rib", "bone", 2200),
 "FMA8445": ("rib10", "10th rib", "bone", 2000),
 "FMA8531": ("rib11", "11th rib", "bone", 1500),
 "FMA8533": ("rib12", "12th rib", "bone", 1500),
 "FMA7875": ("cc1", "1st costal cartilage", "bone", 1200),
 "FMA7886": ("cc2", "2nd costal cartilage", "bone", 1200),
 "FMA7913": ("cc3", "3rd costal cartilage", "bone", 1200),
 "FMA7976": ("cc4", "4th costal cartilage", "bone", 1200),
 "FMA8070": ("cc5", "5th costal cartilage", "bone", 1200),
 "FMA8194": ("cc6", "6th costal cartilage", "bone", 1200),
 "FMA8248": ("cc7", "7th costal cartilage", "bone", 1200),
 "FMA7486": ("manubrium", "Manubrium", "bone", 3000),
 "FMA7487": ("sternum-body", "Body of sternum", "bone", 3500),
 "FMA7488": ("xiphoid", "Xiphoid process", "bone", 900),
 # muscles
 "FMA34690": ("pecmaj-clav", "Pectoralis major (clavicular head)", "muscle", 5000),
 "FMA79979": ("pecmaj-sc", "Pectoralis major (sternocostal head)", "muscle", 12000),
 "FMA45874": ("pecmaj-abd", "Pectoralis major (abdominal part)", "muscle", 3000),
 "FMA13375": ("pecmin", "Pectoralis minor", "muscle", 9000),
 "FMA13412": ("subclavius", "Subclavius", "muscle", 2500),
 "FMA13398": ("serratus", "Serratus anterior", "muscle", 34000),
 "FMA13358": ("latdorsi", "Latissimus dorsi", "muscle", 30000),
 "FMA32551": ("teresmaj", "Teres major", "muscle", 4500),
 "FMA32553": ("teresmin", "Teres minor", "muscle", 3500),
 "FMA32544": ("supraspin", "Supraspinatus", "muscle", 4500),
 "FMA32547": ("infraspin", "Infraspinatus", "muscle", 5500),
 "FMA13414": ("subscap", "Subscapularis", "muscle", 7000),
 "FMA37665": ("coracobr", "Coracobrachialis", "muscle", 3500),
 "FMA37684": ("biceps-short", "Biceps brachii (short head)", "muscle", 4500),
 "FMA37686": ("biceps-long", "Biceps brachii (long head)", "muscle", 5000),
 "FMA37668": ("brachialis", "Brachialis", "muscle", 4500),
 "FMA34680": ("delt-clav", "Deltoid (clavicular part)", "muscle", 4500),
 "FMA34682": ("delt-acr", "Deltoid (acromial part)", "muscle", 5500),
 "FMA34684": ("delt-spin", "Deltoid (spinal part)", "muscle", 4500),
 "FMA37695": ("triceps-med", "Triceps (medial head)", "muscle", 4000),
 "FMA37697": ("triceps-lat", "Triceps (lateral head)", "muscle", 4000),
 "FMA37699": ("triceps-long", "Triceps (long head)", "muscle", 5000),
 # vessels
 "FMA3953": ("subclavian-a", "Subclavian artery", "artery", 1500),
 "FMA4755": ("subclavian-v", "Subclavian vein", "vein", 1000),
 "FMA4751": ("brachiocephalic-v", "Brachiocephalic vein", "vein", 1500),
}

def cluster(v, f, target):
    """Vertex-clustering simplification; binary-search the cell size to reach ~target faces."""
    if len(f) <= target: return v, f
    ext = (v.max(0) - v.min(0)).max()
    lo, hi = ext / 2000, ext / 4
    best = None
    for _ in range(16):
        h = (lo * hi) ** 0.5
        k = np.floor((v - v.min(0)) / h).astype(np.int64)
        key = (k[:, 0] * 7919 + k[:, 1]) * 104729 + k[:, 2]
        u, inv = np.unique(key, return_inverse=True)
        cnt = np.bincount(inv)
        nv = np.stack([np.bincount(inv, v[:, i]) / cnt for i in range(3)], 1)
        nf = inv[f]
        ok = (nf[:, 0] != nf[:, 1]) & (nf[:, 1] != nf[:, 2]) & (nf[:, 0] != nf[:, 2])
        nf = nf[ok]
        # drop duplicate faces
        s = np.sort(nf, 1); _, ix = np.unique(s, axis=0, return_index=True); nf = nf[np.sort(ix)]
        best = (nv.astype(np.float32), nf)
        if len(nf) > target: lo = h
        else: hi = h
    nv, nf = best
    used = np.unique(nf); remap = -np.ones(len(nv), np.int64); remap[used] = np.arange(len(used))
    return nv[used], remap[nf]

def to_three(v):  # BP3D (x,y,z mm) -> three (X,Y,Z cm)
    return np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1) / 10.0

def main():
    src = Path(sys.argv[1]) / "stl"
    OUT.mkdir(exist_ok=True)
    blob = bytearray(); index = {}; V = {}; FC = {}
    for fid, (key, label, group, target) in PARTS.items():
        tri = load_stl(src / f"{fid}.stl")
        v, f = weld(tri)
        n0 = len(f)
        if target > 3000: target = max(3000, int(target * (DETAIL_BONE if group == 'bone' else DETAIL)))
        v, f = cluster(v, f, target)
        v = to_three(v)
        V[key] = v; FC[key] = f
        mn, mx = v.min(0), v.max(0)
        q = np.round((v - mn) / np.maximum(mx - mn, 1e-6) * 65535).astype("<u2")
        assert len(v) < 65536
        off = len(blob)
        blob += q.tobytes()
        blob += f.astype("<u2").tobytes()
        if len(blob) % 4: blob += b"\0" * (4 - len(blob) % 4)
        index[key] = {"label": label, "group": group, "fma": fid, "off": off, "nv": int(len(v)), "nf": int(len(f)),
                      "min": [round(float(x), 3) for x in mn], "max": [round(float(x), 3) for x in mx]}
        print(f"{key:14s} {n0:7d} -> {len(f):6d} faces")
    (OUT / "atlas.bin").write_bytes(bytes(blob))
    old = {}
    p = OUT / "atlas.json"
    if p.exists(): old = json.loads(p.read_text())
    old["parts"] = index
    G = Geo(V); G.FC = FC
    old["pins"] = pins(G)
    G.pins_cache = {k: np.array(v["p"]) for k, v in old["pins"].items()}
    old["sketch"] = build_sketch(G)
    p.write_text(json.dumps(old, separators=(",", ":"), default=lambda o: o.item() if hasattr(o, "item") else o.tolist()))
    print("bin", len(blob) // 1024, "KB")

if __name__ == "__main__": main()

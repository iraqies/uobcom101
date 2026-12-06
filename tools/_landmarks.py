"""Landmark pins computed from the bone geometry (three.js axes, cm).
u: 0 = patient-right (lateral for right limb) ... 1 = patient-left (medial); v: 0 bottom ... 1 top; w: 0 posterior ... 1 anterior."""
import numpy as np

class Geo:
    def __init__(self, V): self.V = V
    def F(self, key):
        v = self.V[key]; mn, mx = v.min(0), v.max(0)
        return v, (v - mn) / np.maximum(mx - mn, 1e-6)
    def pick(self, key, score, mask=None, top=0.006):
        v, f = self.F(key); u, w_, w = f[:, 0], f[:, 1], f[:, 2]
        env = dict(u=u, v=w_, w=w, np=np)
        s = eval(score, env).astype(float)
        if mask: s = np.where(eval(mask, env), s, -1e9)
        assert (s > -1e8).any(), 'empty mask: ' + score + ' ' + str(mask)
        n = max(3, int((s > -1e8).sum() * top))
        c = v[np.argsort(-s)[:n]].mean(0)
        return self.snap(key, c)
    def snap(self, key, p):
        v = self.V[key]; return v[np.argmin(((v - np.array(p)) ** 2).sum(1))]
    def centroid(self, key, mask):
        v, f = self.F(key); u, w_, w = f[:, 0], f[:, 1], f[:, 2]
        m = eval(mask, dict(u=u, v=w_, w=w, np=np))
        return v[m].mean(0)
    def mid(self, key, a, b): return self.snap(key, (np.array(a) + np.array(b)) / 2)

# --- distal humerus frame (shaft axis, epicondylar axis, antero-posterior axis) and fossa regions
FOSSAE = {  # id: (label, side(+1 anterior/-1 posterior), A cm above lowest point along shaft, E cm along epicondylar axis (+ = lateral), semi-axes (A,E))
    "hu-coronoid-fossa": ("Coronoid fossa", 1, 2.3, -0.40, (1.1, 0.9)),
    "hu-radial-fossa": ("Radial fossa", 1, 2.1, 0.85, (0.9, 0.75)),
    "hu-olecranon-fossa": ("Olecranon fossa", -1, 2.3, -0.45, (1.1, 1.3)),
}
def hu_frame(G):
    v = G.V["humerus"]; c = v.mean(0)
    ax = np.linalg.svd(v - c, full_matrices=False)[2][0]
    if ax[1] < 0: ax = -ax
    t = (v - c) @ ax; d = v[t < t.min() + 7]; cd = d.mean(0)
    dd = d - cd; dd = dd - (dd @ ax)[:, None] * ax
    e = np.linalg.svd(dd, full_matrices=False)[2][0]; e = e - (e @ ax) * ax; e /= np.linalg.norm(e)
    ap = np.cross(ax, e); ap /= np.linalg.norm(ap)
    if ap[2] < 0: ap = -ap
    e = np.cross(ap, ax)
    if e[0] > 0: e = -e   # +E = lateral (patient-right is -X)
    P = v - c
    return dict(c=c, ax=ax, e=e, ap=ap, tip=float((P @ ax).min()), A=P @ ax - float((P @ ax).min()), E=P @ e, Z=P @ ap)

def fossa_mask(G, fid):
    """vertices (bool) of the humerus surface belonging to fossa `fid`, plus the frame."""
    F = hu_frame(G); _, side, a0, e0, (ra, re) = FOSSAE[fid]
    near = (np.abs(F["A"] - a0) < 1.2) & (np.abs(F["E"] - e0) < 1.2)
    zmid = (F["Z"][near].max() + F["Z"][near].min()) / 2
    m = ((F["A"] - a0) / ra) ** 2 + ((F["E"] - e0) / re) ** 2 < 1
    m &= (F["Z"] - zmid) * side > 0
    return m, F

def pins(G):
    P = {}
    def add(i, label, p): P[i] = {"label": label, "p": [round(float(x), 2) for x in p]}
    pk, ct = G.pick, G.centroid
    # --- scapula
    add("sc-inferior-angle", "Inferior angle", pk("scapula", "-v"))
    add("sc-superior-angle", "Superior angle", pk("scapula", "v", "u>0.6"))
    add("sc-glenoid", "Glenoid cavity", pk("scapula", "-u", "(v>0.3)&(v<0.62)"))
    add("sc-acromion", "Acromion", pk("scapula", "v-u", "v>0.7"))
    add("sc-coracoid", "Coracoid process", pk("scapula", "w", "(u<0.55)&(v>0.5)"))
    add("sc-spine", "Spine of scapula", pk("scapula", "-w", "(u>0.25)&(u<0.65)&(v>0.6)&(v<0.88)"))
    add("sc-medial-border", "Medial (vertebral) border", pk("scapula", "u", "(v>0.35)&(v<0.65)"))
    add("sc-lateral-border", "Lateral (axillary) border", pk("scapula", "-u", "(v>0.12)&(v<0.3)"))
    add("sc-superior-border", "Superior border", pk("scapula", "v", "(u>0.35)&(u<0.7)"))
    add("sc-lateral-angle", "Lateral angle", P["sc-glenoid"]["p"])
    add("sc-notch", "Suprascapular notch", G.mid("scapula", P["sc-coracoid"]["p"], P["sc-superior-border"]["p"]))
    add("sc-supraspinous", "Supraspinous fossa", pk("scapula", "-w", "(u>0.5)&(u<0.78)&(v>0.8)&(v<0.9)", 0.02))
    add("sc-infraspinous", "Infraspinous fossa", pk("scapula", "-w", "(u>0.45)&(u<0.7)&(v>0.3)&(v<0.5)", 0.02))
    add("sc-subscapular", "Subscapular fossa", pk("scapula", "w", "(u>0.4)&(u<0.65)&(v>0.35)&(v<0.55)", 0.02))
    g = np.array(P["sc-glenoid"]["p"])
    add("sc-supraglenoid", "Supraglenoid tubercle", G.snap("scapula", g + [0, 1.9, 0]))
    add("sc-infraglenoid", "Infraglenoid tubercle", G.snap("scapula", g + [0, -1.9, 0]))
    # --- clavicle
    add("cl-acromial-end", "Acromial (lateral) end", ct("clavicle", "u<0.06"))
    add("cl-sternal-end", "Sternal (medial) end", ct("clavicle", "u>0.94"))
    add("cl-shaft", "Shaft of clavicle", ct("clavicle", "(u>0.45)&(u<0.55)"))
    add("cl-medial", "Medial two-thirds (convex anteriorly)", pk("clavicle", "w", "(u>0.55)&(u<0.8)"))
    add("cl-lateral", "Lateral one-third (concave anteriorly)", pk("clavicle", "-w", "(u>0.08)&(u<0.3)"))
    add("cl-conoid", "Conoid tubercle", pk("clavicle", "-v-0.6*w", "(u>0.22)&(u<0.36)"))
    add("cl-trapezoid", "Trapezoid line", pk("clavicle", "-v", "(u>0.1)&(u<0.22)"))
    add("cl-subclavian", "Subclavian groove", pk("clavicle", "-v", "(u>0.42)&(u<0.6)"))
    add("cl-costal", "Costal tuberosity", pk("clavicle", "-v", "(u>0.86)&(u<0.97)"))
    # --- humerus
    add("hu-head", "Head of humerus", pk("humerus", "v+u", "(v>0.85)&(u>0.45)"))
    add("hu-greater", "Greater tubercle", pk("humerus", "-u+0.3*v", "v>0.85"))
    add("hu-lesser", "Lesser tubercle", pk("humerus", "w", "(v>0.75)&(v<0.92)&(u>0.2)"))
    add("hu-anat-neck", "Anatomical neck", G.mid("humerus", P["hu-head"]["p"], P["hu-greater"]["p"]) if False else pk("humerus", "-w", "(v>0.84)&(v<0.9)&(u>0.35)"))
    add("hu-surg-neck", "Surgical neck", pk("humerus", "-u", "(v>0.74)&(v<0.79)"))
    add("hu-groove", "Intertubercular (bicipital) groove", G.mid("humerus", P["hu-greater"]["p"], P["hu-lesser"]["p"]))
    add("hu-deltoid-tub", "Deltoid tuberosity", pk("humerus", "-u", "(v>0.4)&(v<0.55)"))
    add("hu-radial-groove", "Radial (spiral) groove", pk("humerus", "-w", "(v>0.45)&(v<0.6)"))
    add("hu-med-epicondyle", "Medial epicondyle", pk("humerus", "u", "v<0.14"))
    add("hu-lat-epicondyle", "Lateral epicondyle", pk("humerus", "-u", "v<0.14"))
    add("hu-capitulum", "Capitulum", pk("humerus", "-v+w", "(v<0.1)&(u>0.2)&(u<0.5)"))
    add("hu-trochlea", "Trochlea", pk("humerus", "-v+w", "(v<0.1)&(u>0.5)&(u<0.8)"))
    for fid, (lab, *_r) in FOSSAE.items():
        m, F = fossa_mask(G, fid); assert m.sum() > 8, fid
        vv = G.V["humerus"]; add(fid, lab, G.snap("humerus", vv[m].mean(0)))
    # --- radius / ulna
    add("ra-head", "Head of radius", pk("radius", "v", "v>0.9"))
    add("ra-neck", "Neck of radius", ct("radius", "(v>0.84)&(v<0.88)"))
    add("ra-tuberosity", "Radial tuberosity", pk("radius", "u", "(v>0.72)&(v<0.86)"))
    add("ra-styloid", "Styloid process of radius", pk("radius", "-u-v", "v<0.12"))
    add("ra-ulnar-notch", "Ulnar notch", pk("radius", "u", "v<0.1"))
    add("ul-olecranon", "Olecranon", pk("ulna", "v", "v>0.9"))
    add("ul-coronoid", "Coronoid process", pk("ulna", "w", "(v>0.76)&(v<0.95)"))
    add("ul-trochlear-notch", "Trochlear notch", G.mid("ulna", P["ul-olecranon"]["p"], P["ul-coronoid"]["p"]))
    add("ul-radial-notch", "Radial notch of ulna", pk("ulna", "-u", "(v>0.78)&(v<0.92)"))
    add("ul-tuberosity", "Ulnar tuberosity", pk("ulna", "w", "(v>0.64)&(v<0.78)"))
    add("ul-head", "Head of ulna", ct("ulna", "v<0.07"))
    add("ul-styloid", "Styloid process of ulna", pk("ulna", "u-v", "v<0.08"))
    # --- sternum / surface landmarks
    add("st-jugular", "Jugular notch", pk("manubrium", "v", "(u>0.35)&(u<0.65)"))
    add("st-angle", "Sternal angle (angle of Louis)", pk("manubrium", "w-v", "(v<0.12)&(u>0.35)&(u<0.65)"))
    return P

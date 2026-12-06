"""Schematic (not scanned) structures positioned from the real meshes. three.js axes, cm.
X: patient left (+) / right (-); Y: up; Z: anterior."""
import numpy as np

def build(G):
    V = G.V; S = {}
    A = np.array
    def r2(p): return [round(float(x), 2) for x in p]
    def add(i, label, group, typ, **kw):
        d = {"label": label, "group": group, "t": typ}; d.update(kw); S[i] = d
    def surf_z(x, y, keys, rad=1.3):
        best = None
        for k in keys:
            v = V[k]; m = (abs(v[:, 0] - x) < rad) & (abs(v[:, 1] - y) < rad)
            if m.any():
                z = v[m, 2].max(); best = z if best is None else max(best, z)
        return best
    CH = ["pecmaj-clav", "pecmaj-sc", "pecmaj-abd", "clavicle", "sternum-body", "manubrium", "delt-clav"] + [f"cc{i}" for i in range(1, 8)] + [f"rib{i}" for i in range(1, 9)]
    def lerp(a, b, t): return a + (b - a) * t
    def rib_y(n, x):  # height of rib n's anterior part near x
        v = V[f"rib{n}"]; m = abs(v[:, 0] - x) < 2.5; m &= v[:, 2] > v[:, 2].max() - 4
        return float(v[m, 1].mean()) if m.any() else float(V[f"cc{min(n,7)}"][:, 1].mean())

    # ---------- anchors
    sa = V["subclavian-a"]; Sa = sa[np.argmin(sa[:, 0])]                    # lateral end of subclavian artery
    sv = V["subclavian-v"]; Sv = sv[np.argmin(sv[:, 0])]
    pm = V["pecmin"]; C = pm[np.argmax(-pm[:, 0] + pm[:, 1])]                # coracoid insertion of pec minor
    tm = V["teresmaj"]; lat = tm[tm[:, 0] < tm[:, 0].min() + 0.35 * (tm[:, 0].max() - tm[:, 0].min())]
    yE = float(lat[:, 1].min())                                              # lower border of teres major (near humerus)
    hu = V["humerus"]; hm = np.abs(hu[:, 1] - yE) < 0.6
    xh, zh = float(hu[hm, 0].mean()), float(hu[hm, 2].mean())
    xhm = float(hu[hm, 0].max())
    E = A([xhm + 0.5, yE + 0.3, zh + 0.4])
    S0 = A(Sa)
    # artery path: straight S->E, z set between the back of pec minor and the front of subscapularis
    ts = np.linspace(0, 1, 9); pts = []
    ss = V["subscap"]
    for t in ts:
        p = lerp(S0, E, t)
        a = pm[(abs(pm[:, 0] - p[0]) < 3) & (abs(pm[:, 1] - p[1]) < 3)]
        b = ss[(abs(ss[:, 0] - p[0]) < 3) & (abs(ss[:, 1] - p[1]) < 3)]
        if len(a) and len(b):
            zt = (a[:, 2].min() + b[:, 2].max()) / 2
            p[2] = 0.5 * p[2] + 0.5 * zt
        pts.append(p)
    pts = np.array(pts)
    # smooth z
    pts[:, 2] = np.convolve(np.pad(pts[:, 2], 1, mode="edge"), [.25, .5, .25], "valid")
    def at(t):
        i = np.interp(t, ts, np.arange(len(ts))); i0 = int(np.floor(i)); i1 = min(i0 + 1, len(ts) - 1)
        return lerp(pts[i0], pts[i1], i - i0)
    def seg(t0, t1, n=6): return [r2(at(t)) for t in np.linspace(t0, t1, n)]
    T1, T2 = 0.30, 0.56
    add("ax-a-1", "Axillary artery – 1st part", "artery", "tube", pts=seg(0, T1), r=0.42)
    add("ax-a-2", "Axillary artery – 2nd part", "artery", "tube", pts=seg(T1, T2), r=0.42)
    add("ax-a-3", "Axillary artery – 3rd part", "artery", "tube", pts=seg(T2, 1), r=0.42)
    off = lambda p, d: A(p) + A(d)
    # branches
    chest_x = float(V["rib3"][:, 0].min()); 
    add("br-sup-thoracic", "Superior (highest) thoracic artery", "artery", "tube",
        pts=[r2(at(.2)), r2(off(at(.2), [1.2, -1.0, .6])), r2(off(at(.2), [2.2, -2.6, 1.0]))], r=0.22)
    p2 = at(.40)
    pa = A(p2) + [0, 0, 0]
    tap = A(p2) + [0.3, 0.6, 2.4]
    add("br-thoracoacromial", "Thoracoacromial artery", "artery", "tube", pts=[r2(p2), r2(A(p2) + [-0.2, .3, 1.3]), r2(tap)], r=0.24)
    for nm, d in [("acromial", [-3.0, 1.2, .8]), ("clavicular", [1.2, 2.2, .6]), ("deltoid", [-2.6, -.2, .9]), ("pectoral", [.4, -2.6, .8])]:
        add(f"br-ta-{nm}", f"Thoracoacromial – {nm} branch", "artery", "tube", pts=[r2(tap), r2(tap + A(d))], r=0.15)
    pl = at(.5)
    lt = [r2(pl)]
    for k in range(1, 5):
        x = pl[0] + 1.0 + 0.5 * k; y = pl[1] - 2.2 * k
        zz = surf_z(x, y, ["serratus", "pecmin"], 1.5)
        lt.append([round(float(x), 2), round(float(y), 2), round(float((zz if zz is not None else pl[2]) + 0.2), 2)])
    add("br-lat-thoracic", "Lateral thoracic artery", "artery", "tube", pts=lt, r=0.24)
    p3 = at(.72); sb = [r2(p3)]
    for k in range(1, 5):
        sb.append([round(float(p3[0] + 0.5 * k), 2), round(float(p3[1] - 2.0 * k), 2), round(float(p3[2] - 1.0 * k), 2)])
    add("br-subscapular", "Subscapular artery", "artery", "tube", pts=sb, r=0.26)
    # circumflex humerals: arcs round the surgical neck (y of surgical neck)
    ySN = float(hu[:, 1].min() + 0.76 * (hu[:, 1].max() - hu[:, 1].min()))
    hm2 = np.abs(hu[:, 1] - ySN) < 0.6; cx2, cz2 = float(hu[hm2, 0].mean()), float(hu[hm2, 2].mean())
    rr = float(max(hu[hm2, 0].max() - hu[hm2, 0].min(), hu[hm2, 2].max() - hu[hm2, 2].min()) / 2) + 0.35
    def arc(a0, a1, n=9, y=ySN):
        return [r2([cx2 + rr * np.cos(a), y + 0.0, cz2 + rr * np.sin(a)]) for a in np.linspace(a0, a1, n)]
    pe = at(.9)
    # medial side of humerus is +X (angle 0); anterior is +Z (angle pi/2)
    add("br-ant-circumflex", "Anterior circumflex humeral artery", "artery", "tube",
        pts=[r2(pe)] + arc(0.0, np.pi * 0.95, 8)[0:], r=0.2)
    add("br-post-circumflex", "Posterior circumflex humeral artery", "artery", "tube",
        pts=[r2(pe)] + arc(0.0, -np.pi * 0.95, 8)[0:], r=0.24)
    add("ax-sheath", "Axillary sheath", "fascia", "tube", pts=seg(0, 1, 9), r=1.5, opacity=0.18)
    # veins
    offv = np.array([1.1, 0.0, 0.2])
    vp = [r2(Sv)] + [r2(at(t) + offv) for t in np.linspace(.04, 1, 8)]
    add("ax-vein", "Axillary vein", "vein", "tube", pts=vp, r=0.55)
    pF = at(0.22) + [0, 0, 1.6]
    ce = [r2(A([xh - 1.5, float(hu[:, 1].max()) - 6.5, zh + 3.4])), r2(A([float(C[0]) - 0.5, float(C[1]) + 1.2, float(C[2]) + 2.2])), r2(pF), r2(at(0.22) + offv)]
    add("cephalic-v", "Cephalic vein", "vein", "tube", pts=ce, r=0.3)
    add("lat-thoracic-v", "Lateral thoracic vein", "vein", "tube", pts=[r2(A(p) + [0.8, 0, 0]) for p in lt], r=0.22)
    # internal thoracic a./v. beside the sternum (behind costal cartilages)
    sb_ = V["sternum-body"]; xs = float(sb_[:, 0].min()) - 1.3; zs = float(sb_[:, 2].min()) + 0.4
    ysub = float(sa[:, 1].min())
    ity = [ysub] + [rib_y(n, xs) - 0.9 for n in (2, 3, 4, 5, 6)]
    ita = [[round(xs, 2), round(float(y), 2), round(zs, 2)] for y in ity]
    ita[0] = r2(A([float(sa[np.argmin(sa[:, 1])][0]), ysub, float(sa[np.argmin(sa[:, 1])][2])]))
    add("internal-thoracic-a", "Internal thoracic artery", "artery", "tube", pts=ita, r=0.26)
    add("internal-thoracic-v", "Internal thoracic vein", "vein", "tube", pts=[[p[0] + 0.55, p[1], p[2]] for p in ita], r=0.22)
    perf = []
    for n in (2, 3, 4):
        y = (rib_y(n, xs) + rib_y(n + 1, xs)) / 2
        zf = surf_z(xs - 1.8, y, CH, 1.5)
        perf.append([[round(xs, 2), round(y, 2), round(zs, 2)], [round(xs - 0.8, 2), round(y, 2), round((zf if zf is not None else zs + 2) - 0.4, 2)], [round(xs - 1.9, 2), round(y - .2, 2), round((zf if zf is not None else zs + 2) + 0.35, 2)]])
    add("itn-perforators", "Perforating branches of internal thoracic a.", "artery", "tubes", paths=perf, r=0.16)
    # lateral branches of posterior intercostal arteries
    lic = []
    for n in (3, 4, 5):
        rv = V[f"rib{n}"]; lp = rv[np.argmin(rv[:, 0])]
        lic.append([r2(lp + [0, -0.3, -0.2]), r2(lp + [-0.25, -0.5, 1.6]), r2(lp + [-0.3, -0.5, 3.2])])
    add("post-intercostal-a", "Lateral branches of posterior intercostal arteries", "artery", "tubes", paths=lic, r=0.16)

    # ---------- lymph nodes
    def cluster(path_pts, n, off_, jitter=0.35):
        out = []
        for t in np.linspace(0, 1, n):
            i = t * (len(path_pts) - 1); i0 = int(np.floor(i)); i1 = min(i0 + 1, len(path_pts) - 1)
            q = lerp(A(path_pts[i0]), A(path_pts[i1]), i - i0) + off_ + np.array([np.sin(t * 9) * jitter, np.cos(t * 7) * jitter, np.sin(t * 5) * jitter])
            out.append(r2(q))
        return out
    add("ln-pectoral", "Pectoral (anterior) nodes", "node", "spheres", pts=cluster(lt, 6, A([0.3, 0, 0.9])), r=0.5, hue=0)
    add("ln-subscapular", "Subscapular (posterior) nodes", "node", "spheres", pts=cluster(sb, 5, A([0.4, 0, -0.5])), r=0.5, hue=1)
    hpts = [at(t) for t in np.linspace(.72, .95, 4)]
    add("ln-humeral", "Humeral (lateral) nodes", "node", "spheres", pts=cluster(hpts, 5, A([1.6, 0.4, 0.0])), r=0.5, hue=2)
    cpts = [at(t) for t in np.linspace(.42, .62, 3)]
    add("ln-central", "Central nodes", "node", "spheres", pts=cluster(cpts, 4, A([0.8, -1.6, 0.1]), 0.5), r=0.6, hue=3)
    apts = [at(t) for t in np.linspace(.04, .24, 3)]
    add("ln-apical", "Apical nodes", "node", "spheres", pts=cluster(apts, 4, A([0.6, 0.9, 0.9]), 0.3), r=0.5, hue=4)

    # ---------- nerves
    p35 = at(.36); pm_c = pm.mean(0)
    pmj = V["pecmaj-sc"]; pmj_c = pmj.mean(0)
    add("n-lat-pectoral", "Lateral pectoral nerve", "nerve", "tube",
        pts=[r2(p35 + [-0.7, 0, 0.2]), r2(p35 + [-0.4, .2, 1.8]), r2([pmj_c[0] + 1, pmj_c[1] + 2, float(pmj[:, 2].max()) - 1.2])], r=0.17)
    add("n-med-pectoral", "Medial pectoral nerve", "nerve", "tube",
        pts=[r2(at(.4) + [0.7, 0, -0.3]), r2(at(.4) + [1.2, -.8, .2]), r2([pm_c[0], pm_c[1], pm_c[2]]), r2([pmj_c[0] + 1, pmj_c[1] - 2, float(pmj[:, 2].max()) - 1.5])], r=0.17)
    sc = V["subclavius"]; scc = sc.mean(0)
    add("n-subclavius", "Nerve to subclavius", "nerve", "tube", pts=[r2(at(.05) + [0, .4, .4]), r2(A([scc[0], scc[1] - 0.2, scc[2] - 0.2]))], r=0.14)
    sr = V["serratus"]; ltn = [r2(at(.08) + [0.8, -0.3, -0.5])]
    for y in np.arange(float(at(.08)[1]) - 2.0, float(sr[:, 1].min()) + 6, -2.5):
        b = sr[np.abs(sr[:, 1] - y) < 0.8]
        if len(b): q = b[np.argmin(b[:, 0])]; ltn.append(r2(q + [-0.3, 0, 0]))
    add("n-long-thoracic", "Long thoracic nerve", "nerve", "tube", pts=ltn, r=0.2)
    cl = V["clavicle"]; clm = G.pins_cache["cl-medial"]
    n0 = A(clm) + [0, 2.0, -0.4]
    ends = [("medial", [xs - 0.5, rib_y(2, xs) + 0.5]), ("intermediate", [float(cl[:, 0].mean()), rib_y(2, float(cl[:, 0].mean()))]), ("lateral", [float(cl[:, 0].min()) + 1.0, rib_y(2, float(cl[:, 0].mean())) + 1.5])]
    paths = []
    for nm, (ex, ey) in ends:
        z0 = surf_z(clm[0] + (ex - clm[0]) * .25, clm[1] + 0.8, CH, 2.0) or clm[2]
        z1 = surf_z(ex, ey, CH, 1.8) or clm[2]
        paths.append([r2(n0), r2([clm[0] + (ex - clm[0]) * .3, clm[1] + 1.2, z0 + 0.5]), r2([ex, ey, z1 + 0.35])])
    add("n-supraclavicular", "Supraclavicular nerves", "nerve", "tubes", paths=paths, r=0.15)
    # intercostal nerves along the lower border of ribs 2-6: anterior + lateral cutaneous branches
    ic = []; latc = []; antc = []
    for n in (2, 3, 4, 5, 6):
        rv = V[f"rib{n}"]; cz = (rv[:, 2].min() + rv[:, 2].max()) / 2
        th = np.arctan2(rv[:, 2] - cz, rv[:, 0] + 3.0)  # angle about the thorax axis
        order = np.argsort(th); bins = np.array_split(order, 14)
        pth = [rv[b].mean(0) + [0, -0.55, 0] for b in bins if len(b)]
        ic.append([r2(p) for p in pth])
        i = len(pth) // 2 + 1
        latc.append([r2(pth[i]), r2(pth[i] + [-0.4, -0.2, 1.4])])
    add("n-intercostal", "Intercostal nerves (2nd–6th)", "nerve", "tubes", paths=ic, r=0.13)
    add("n-intercostal-cut", "Lateral cutaneous branches of intercostal nerves", "nerve", "tubes", paths=latc, r=0.12)

    # ---------- breast
    xmc = float(cl[:, 0].mean())                                    # midclavicular line X
    yn = (rib_y(4, xmc) + rib_y(5, xmc)) / 2                        # 4th intercostal space
    y2, y6 = rib_y(2, xmc), rib_y(6, xmc)
    xst = float(sb_[:, 0].min())                                    # lateral border of sternum
    ribs = np.vstack([V[f"rib{i}"] for i in range(4, 9)]); xmal = float(ribs[:, 0].min()) - 0.3
    zb = surf_z(xmc, yn, ["pecmaj-sc", "pecmaj-clav", "pecmaj-abd"], 2.0) or 8
    base = [round(xmc, 2), round(yn, 2), round(zb - 1.0, 2)]
    add("breast", "Breast (mammary gland)", "breast", "dome", c=base, up=round(y2 - yn + 0.8, 2), down=round(yn - y6 + 0.8, 2),
        inn=round(xmc - (xst - 0.3), 2) if xmc < xst else round(abs(xst - 0.3 - xmc), 2), out=round(xmc - xmal, 2), h=5.2)
    # right breast: patient-right = -X; "inner" = toward sternum (+X), "outer" = toward axilla (-X)
    add("nipple", "Nipple–areola complex", "breast", "nipple", c=base, h=5.2, up=round(y2 - yn + 0.8, 2), down=round(yn - y6 + 0.8, 2),
        inn=round(abs(xst - 0.3 - xmc), 2), out=round(xmc - xmal, 2))
    add("retromammary", "Retromammary space", "fascia", "disc", c=[base[0], base[1], round(zb - 0.15, 2)],
        rx=round((xmc - xmal) * 0.95, 2), ry=round((y2 - y6) / 2 + 0.6, 2), shift=[-round(((xmc - xmal) - abs(xst - 0.3 - xmc)) / 2, 2), round((y2 + y6) / 2 - yn, 2)], opacity=0.55)
    # axillary tail towards the pectoral nodes
    tail0 = A([xmc - (xmc - xmal) * 0.75, yn + (y2 - yn) * 0.55, zb + 2.2])
    tail1 = A(S["ln-pectoral"]["pts"][0]) + [0.4, 0.5, 0.7]
    add("axillary-tail", "Axillary tail of Spence", "breast", "tube", pts=[r2(tail0), r2(lerp(tail0, tail1, .5) + [0, 0.2, 0.4]), r2(tail1)], r=0.85)
    # fascias
    # pectoral fascia: grid over pec major
    grid = []
    xs_ = np.arange(xst - 0.5, xst - 16.5, -1.0); ys_ = np.arange(y2 + 3.5, y6 - 6.5, -1.0)
    zrows = []
    for y in ys_:
        row = []
        for x in xs_:
            z = surf_z(x, y, ["pecmaj-clav", "pecmaj-sc", "pecmaj-abd"], 0.75)
            row.append(None if z is None else round(z + 0.12, 2))
        zrows.append(row)
    add("pectoral-fascia", "Pectoral fascia", "fascia", "grid", x0=round(float(xs_[0]), 2), dx=-1.0, y0=round(float(ys_[0]), 2), dy=-1.0, z=zrows, opacity=0.4)
    A_ = A([float(sc[:, 0].min()), scc[1] - 0.3, scc[2] - 0.2]); B_ = A([float(sc[:, 0].max()), scc[1] - 0.3, scc[2] - 0.2])
    Cm = pm[(pm[:, 0] > pm[:, 0].mean()) & (pm[:, 1] > np.percentile(pm[:, 1], 85))]; Cm = Cm[np.argmax(Cm[:, 1])]
    add("clavipectoral-fascia", "Clavipectoral fascia", "fascia", "quad", pts=[r2(A_), r2(B_), r2(Cm + [0, 0.1, 0.2]), r2(C + [0, 0.1, 0.2])], opacity=0.5)
    # axilla base + apex
    cwx = float(V["rib4"][:, 0].min())
    bc = A([(xhm + cwx) / 2, yE - 0.6, zh - 0.2])
    base_y = yE - 0.6
    ap = (G.pins_cache["cl-lateral"] + G.pins_cache["sc-superior-border"] + V["rib1"][np.argmin(V["rib1"][:, 0])]) / 3
    nrm = (bc - ap); nrm = nrm / np.linalg.norm(nrm)
    add("axilla-apex", "Apex of axilla (cervico-axillary canal)", "fascia", "ring", c=r2(ap), n=r2(nrm), R=2.1, tube=0.28)
    # axilla as a four-sided pyramid (truncated): apex above, base below, 4 walls
    zr = V["rib4"][:, 2]; zc = float(zr.mean())
    hz = 4.6
    xl, xm = xhm - 0.6, cwx + 0.2
    bLA, bLP = A([xl, base_y, zh + hz]), A([xl, base_y, zh - hz])
    bMA, bMP = A([xm, base_y, zh + hz - 1.2]), A([xm, base_y, zh - hz + 1.0])
    aLA, aLP = ap + [-1.6, 0, 2.0], ap + [-1.6, 0, -2.0]
    aMA, aMP = ap + [1.6, 0, 1.6], ap + [1.6, 0, -1.8]
    add("axilla-base", "Base of axilla (skin & axillary fascia)", "fascia", "quad", pts=[r2(bLA), r2(bMA), r2(bMP), r2(bLP)], opacity=0.5)
    add("axilla-w-ant", "Anterior wall of axilla", "fascia", "quad", pts=[r2(aLA), r2(aMA), r2(bMA), r2(bLA)], opacity=0.4)
    add("axilla-w-post", "Posterior wall of axilla", "fascia", "quad", pts=[r2(aLP), r2(aMP), r2(bMP), r2(bLP)], opacity=0.4)
    add("axilla-w-med", "Medial wall of axilla", "fascia", "quad", pts=[r2(aMA), r2(aMP), r2(bMP), r2(bMA)], opacity=0.4)
    add("axilla-w-lat", "Lateral wall of axilla", "fascia", "quad", pts=[r2(aLA), r2(aLP), r2(bLP), r2(bLA)], opacity=0.4)
    ed = [[aLA, aMA, aMP, aLP, aLA], [bLA, bMA, bMP, bLP, bLA], [aLA, bLA], [aMA, bMA], [aMP, bMP], [aLP, bLP]]
    add("axilla-edges", "Axilla outline (pyramid)", "fascia", "tubes", paths=[[r2(q) for q in e] for e in ed], r=0.14, opacity=1)
    # highlighted surface patches for the fossae of the distal humerus (taken from the real mesh triangles)
    from _landmarks import FOSSAE, fossa_mask
    hv, hf = G.V["humerus"], G.FC["humerus"]
    for fid, (lab, side, *_r) in FOSSAE.items():
        m, F = fossa_mask(G, fid)
        tri = m[hf].all(1); used = np.unique(hf[tri]); remap = -np.ones(len(hv), int); remap[used] = np.arange(len(used))
        off = F["ap"] * side * 0.05
        add("patch-" + fid, lab + " (highlight)", "fascia", "patch", v=[r2(x) for x in (hv[used] + off)], ix=remap[hf[tri]].ravel().tolist(), opacity=0.95)
    # surface lines
    ml = []
    for y in np.arange(float(G.pins_cache["cl-shaft"][1]) + 0.2, y6 - 4.5, -1.0):
        z = surf_z(xmc, y, CH + ["serratus"], 1.2)
        if z is not None: ml.append([round(xmc, 2), round(float(y), 2), round(z + 0.35, 2)])
    add("midclavicular-line", "Midclavicular line", "line", "line", pts=ml)
    mal = []
    for y in np.arange(float(at(.45)[1]) - 0.5, float(sr[:, 1].min()) + 2, -1.0):
        b = sr[np.abs(sr[:, 1] - y) < 0.7]
        if len(b): q = b[np.argmin(b[:, 0])]; mal.append(r2(q + [-0.35, 0, 0]))
    add("midaxillary-line", "Midaxillary line", "line", "line", pts=mal)
    return S

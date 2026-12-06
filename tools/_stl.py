import numpy as np
def load_stl(path):
    b=open(path,'rb').read()
    if b[:5]==b'solid' and b'facet' in b[:400]:
        import re
        v=np.array(re.findall(rb'vertex\s+(\S+)\s+(\S+)\s+(\S+)',b),dtype=np.float64).reshape(-1,3)
        tri=v.reshape(-1,3,3).astype(np.float32)
    else:
        n=int.from_bytes(b[80:84],'little')
        dt=np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')])
        tri=np.frombuffer(b,dtype=dt,count=n,offset=84)['v'].copy()
    return tri  # (T,3,3)
def weld(tri,dec=3):
    v=tri.reshape(-1,3)
    q=np.round(v,dec)
    u,inv=np.unique(q,axis=0,return_inverse=True)
    f=inv.reshape(-1,3)
    keep=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])
    return u.astype(np.float32),f[keep]

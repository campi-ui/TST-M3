# La souris : corps, salopette, bras, pieds et six têtes, en volumes fondus (pieds à y=0, nez vers +z).
import numpy as np,base64,json,sys
from skimage.measure import marching_cubes
def ell(p,c,r):
    q=p-np.array(c,float);r=np.array(r,float);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/r**2,axis=-1)+1e-9;return k0*(k0-1)/k1
def cap(p,a,b,r0,r1,ap=1):
    a=np.array(a,float);b=np.array(b,float);t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);q=p-a-t[...,None]*(b-a);return np.linalg.norm(q*np.array([1,1,ap]),axis=-1)-(r0+(r1-r0)*t)
def boite(p,c,r,k):
    q=np.abs(p-np.array(c,float))-np.array(r,float)+k;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-k
def u(k,*d):
    m=d[0]
    for x in d[1:]:h=np.maximum(k-abs(m-x),0)/k;m=np.minimum(m,x)-h*h*k/4
    return m
S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))

b64=lambda a,y:base64.b64encode(np.ascontiguousarray(a.astype(y)).tobytes()).decode()
def sculpte(f,lo,hi,h,poil=None,qu=None):
    ax=[np.arange(a,b,h) for a,b in zip(lo,hi)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1);v,F,_,_=marching_cubes(f(g),0,spacing=(h,)*3);v=v+np.array(lo);e=.04
    N=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);F=F if (c*N[F[:,0]]).sum()>0 else F[:,::-1]
    o=dict(pos=b64(np.round(v*500),'i2'),nor=b64(np.round(N*127),'i1'),ix=b64(F.reshape(-1),'u2'))
    if poil is not None:o['poil']=b64(np.clip(poil(v),0,1)*255,'u1')
    if qu is not None:o['qu']=b64(np.clip(qu(v),0,1)*255,'u1')
    print(len(v),len(F));assert len(v)<65536;return o
sy=lambda p,k=.05:np.concatenate([np.sqrt(p[...,:1]**2+k),p[...,1:]],-1)
# Petit corps, cou fin
def torse(p):return u(2.5,ell(p,(0,12.0,0),(4.7,4.3,4.2)),ell(p,(0,15.2,0),(3.9,3.3,3.0)),cap(p,(0,17,0),(0,24,0),1.9,1.7))
def jambe(p):return cap(sy(p),(2.3,9.9,.0),(3.0,4.7,.1),2.3,2.0)
def zone(p): # < 0 là où il y a du tissu
    x=np.abs(p[...,0]);y=p[...,1];z=p[...,2]
    bas=y-12.4-.2*np.cos(p[...,0]*.6);bav=np.maximum.reduce([x-3.0+(y-13)*.16,y-16.6,.3-z]);bre=np.maximum(np.abs(x-2.15-.08*(18-y))-.62,11.5-y)
    return u(.6,bas,bav,bre)
def tissu(p):
    t=torse(p);co=np.maximum.reduce([t-.62,zone(p),6.6-p[...,1]]);j=np.maximum(jambe(p)-.3,4.7-p[...,1]);d=u(.8,co,j)
    q=sy(p);r=np.hypot(q[...,0]-3.0,q[...,2]-.1);rev=np.maximum(np.abs(r-2.15)-.30,np.abs(p[...,1]-5.25)-.72)-.18
    creux=np.maximum(cap(q,(3.0,3,.1),(3.0,6.2,.1),1.85,1.7),p[...,1]-6.4)
    po=np.maximum.reduce([np.abs(p[...,0])-1.55,np.abs(p[...,1]-13.7)-1.2,t-.88,-p[...,2]])
    return np.maximum(u(.22,d,rev,po),-creux)
corps=sculpte(torse,(-6,5,-6),(6,25.5,6),.34,poil=lambda v:S(.15,.7,zone(v))*S(24.5,21.5,v[:,1]))
salo=sculpte(tissu,(-7,3.5,-6),(7,20.5,6),.22,qu=lambda v:np.where(v[:,1]<8,1,-zone(v)/2.0))
# Bras droit en bâtonnet, petite main ouverte
EP=(2.6,17.0,0);CO=(6.3,13.9,.3);PO=(8.9,11.4,1.7)
def bras(p):return u(1.0,cap(p,EP,CO,1.35,1.12),cap(p,CO,PO,1.12,.78))
def main(p):
    m=ell(p,(9.5,10.9,2.1),(1.05,.95,.8));D=[((9.9,10.7,2.2),(11.7,10.5,2.9)),((9.8,10.5,2.1),(11.0,9.2,2.6)),((9.3,11.3,2.4),(9.9,12.6,3.2))]
    return u(.4,m,*[cap(p,a,b,.48,.36) for a,b in D])
br=sculpte(lambda p:u(.6,bras(p),main(p)),(0,7.5,-3),(13.5,20,5),.2,poil=lambda v:S(9.4,7.6,v[:,0])*.9,qu=lambda v:S(8.2,9.6,v[:,0]))
def pied(p):
    q=p-np.array([3.0,0,0]);a=.22;x=q[...,0]*np.cos(a)-q[...,2]*np.sin(a);z=q[...,0]*np.sin(a)+q[...,2]*np.cos(a);q=np.stack([x,p[...,1],z],-1)
    d=u(.9,cap(q,(0,.75,0),(0,7,0),.78,.85),ell(q,(0,.72,1.7),(1.15,.72,2.5)))
    return np.maximum(u(.35,d,*[cap(q,(k*.65,.6,3.4),(k*.95,.5,4.7-abs(k)*.4),.48,.42) for k in(-1,0,1)]),.08-p[...,1])
pi=sculpte(pied,(.2,-.3,-2.5),(6.5,8.3,6.5),.2)
# Têtes : larges aux joues, elles s'affinent vers le cou. cr crâne, jx/jy/jr joues, me menton, mz avancée du museau, ex/ey/W/H yeux
B=dict(cr=(9.7,8.5,7.9),jx=6.3,jy=27.4,jr=(4.6,3.5,4.9),me=1.0,mz=1.6,my=26.4,ex=4.75,ey=30.6,W=2.55,H=3.25)
T=[B,
   dict(B,cr=(10.0,8.0,8.0),jx=8.0,jy=26.6,jr=(4.9,3.9,5.2),ex=4.9,ey=30.2,W=2.4,H=2.95),
   dict(B,cr=(9.3,8.9,7.9),jx=5.6,mz=3.6,my=26.0,ex=4.6,ey=30.9,W=2.4,H=3.2),
   dict(B,cr=(9.1,8.0,7.5),jx=5.9,ex=4.5,ey=30.4,W=2.45,H=3.1),
   dict(B,ex=4.7,ey=30.4,W=2.6,H=3.2),
   dict(B,cr=(10.2,9.4,8.3),jx=5.9,mz=1.1,my=25.7,ex=5.0,ey=30.2,W=3.2,H=4.05)]
TT=[]
for t in T:
    cx,cy,cz=t['cr'];ze=cz*np.sqrt(1-(t['ex']/cx)**2-((t['ey']-31)/cy)**2);zn=6.6+t['mz']
    def f(p):
        q=sy(p,.12);d=u(4.5,ell(q,(0,31,0),t['cr']),ell(q,(t['jx'],t['jy'],.6),t['jr']));d=u(4.2,d,ell(q,(0,25.4,1.2),(5.2,3.6,4.8)))
        d=u(2.6,d,cap(q,(0,24.5,.3),(0,20.6,0),2.5,1.7));d=u(3.0,d,ell(q,(0,t['my'],zn-3.2),(3.3,2.7,3.2)))
        pj=cap(q,(t['jx']+2.8,t['jy']-.2,.8),(t['jx']+5.6,t['jy']+.9,-.6),1.5,.2);d=u(1.2,d,pj,cap(q,(t['jx']+2.4,t['jy']-1.5,.8),(t['jx']+4.7,t['jy']-1.6,-.4),1.3,.2))     # deux pointes de poil par joue
        return u(1.2,d,ell(q,(t['ex'],t['ey'],ze-1.1),(t['W']*1.15,t['H']*1.12,1.75)))
    def poil(v,t=t,zn=zn):
        q=np.abs(v[:,0]);e=np.hypot((q-t['ex'])/(t['W']+.55),(v[:,1]-t['ey'])/(t['H']+.55));oe=np.where(v[:,2]>2,S(1.0,1.2,e),1);mu=S(1.6,4.6,np.linalg.norm(v-np.array([0,t['my']-.2,zn]),axis=1));return oe*mu*S(20.8,22.6,v[:,1])
    o=sculpte(f,(-15.5,19.4,-9.5),(15.5,41.5,zn+3),.36,poil=poil);o.update(zn=zn,my=t['my'],ex=t['ex'],ey=t['ey'],W=t['W'],H=t['H'],ze=round(float(ze),2));TT.append(o)
s='// La souris, sculptée pour ce projet (outils/sculpter-souris.py)\nwindow.SOURIS='+json.dumps(dict(corps=corps,salo=salo,bras=br,pied=pi,tetes=TT),separators=(',',':'))+';\n';open('/home/user/TST-M3/personnages/souris-modele.js','w').write(s);print(len(s)//1024,'Ko')

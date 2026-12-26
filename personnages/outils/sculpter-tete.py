# Têtes « manga » du renard, sculptées en volumes fondus (repère : celui du corps au repos, nez vers +z).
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
# ml largeur museau, mL longueur, mh hauteur, ma largeur mâchoire, jo joues, pi longueur des pointes, me mèche, cr largeur crâne
T=[dict(ml=6.0,mL=12,mh=4.4,ma=8.6,jo=1.06,pi=6.5,me=.9,cr=13.4,ch=12.4),
   dict(ml=7.9,mL=16.5,mh=5.3,ma=12.2,jo=1.20,pi=4.5,me=.25,cr=13.2,ch=10.2),
   dict(ml=5.6,mL=15,mh=4.1,ma=9.2,jo=.94,pi=13,me=1.7,cr=12.8,ch=12.2)]
sort=[]
for n,t in enumerate(T):
    zn=57+t['mL']
    def f(p):
        q=p.copy();q[...,0]=np.sqrt(q[...,0]**2+.04)
        crane=ell(q,(0,63.5,46),(t['cr'],t['ch'],12.6))
        joue=ell(q,(7.4,55.8,49),(7.3*t['jo'],7.2,8.2))
        mus=boite(q,(0,55.6,57+t['mL']*.32),(t['ml'],t['mh'],t['mL']*.68),t['mh']*.92)                    # museau de chien : une boîte arrondie
        mach=boite(q,(0,50.6,52.5+t['mL']*.20),(t['ma']*.86,2.8,t['mL']*.58),2.6)                           # mâchoire large
        ment=ell(q,(0,51.2,zn-6),(t['ml']*.66,2.2,4.2))
        d=u(4.6,crane,joue);d=u(3.4,d,u(2.0,mus,u(3,mach,ment)))
        d=u(3,d,ell(q,(5.6,66.5,55.5),(4.4,2.3,3)))                                                      # arcades
        h=np.maximum(2.6-abs(d+ell(q,(6.9,61.6,59.8),(3.9,3.7,2.6))),0)/2.6;d=np.maximum(d,-ell(q,(6.9,61.6,59.8),(3.9,3.7,2.6)))+h*h*2.6/4 # orbites
        L=t['pi'];pts=[cap(q,(10.5,y,z),(10.5+L*a,y+L*b,z-L*.45),r,.25,.8) for y,z,a,b,r in((59.5,46,.86,.10,4.2),(54.5,47,.88,-.36,4.3),(50.2,47,.62,-.72,3.9))]
        d=u(1.6,d,*pts)
        M=t['me'];return u(1.3,d,cap(p,(0,74,49),(1.8,78.5+3*M,55+2.5*M),3.2,.25),cap(p,(-2.8,73.8,48),(-4.2,77+2.4*M,54+2*M),2.7,.25),cap(p,(2.8,74,46),(4.6,78+2.8*M,49.5+M),2.7,.25))
    lo=np.array([-28.,40,30]);h=.72;ax=[np.arange(a,b,h) for a,b in zip(lo,(28.,88,zn+4))];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    v,F,_,_=marching_cubes(f(g),0,spacing=(h,)*3);v+=lo;e=.05;N=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);N/=np.linalg.norm(N,axis=1,keepdims=True)
    c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);F=F if (c*N[F[:,0]]).sum()>0 else F[:,::-1];nb=len(v)
    # touffes : nuque, joues, sous la mâchoire ; visage laissé lisse
    r=np.random.default_rng(3+n);VV=[v];NN=[N];BB=[v];AL=[np.zeros(nb)];FF=[F];ar=np.linalg.norm(c,axis=1);pris=[];k=nb
    for i in r.choice(len(F),6000,p=ar/ar.sum()):
        p=v[F[i]].mean(0);m=N[F[i]].mean(0);m/=np.linalg.norm(m);X=abs(p[0])
        if p[2]>52-(S(56,50,p[1])*3) or (p[1]>66 and p[2]>47) or p[1]>73:continue
        l=r.uniform(4,6.4)
        if any((p-o)@(p-o)<(l*.42)**2 for o in pris):continue
        pris.append(p);fl=np.array([.45*np.sign(p[0]),-.35,-.8])+r.normal(0,.15,3);fl-=m*(fl@m);fl/=np.linalg.norm(fl);co=np.cross(m,fl);la=l*r.uniform(.3,.44);H=l*r.uniform(.08,.24)
        P=np.array([p+fl*l*a+co*la*b+m*(H*cc-.2) for a,b,cc in((0,-.35,-.05),(0,.35,-.05),(.42,-.52,.35),(.36,.54,.35),(.74,-.36,.7),(.7,.2,.62),(1,.05,1))]);A=np.array([[0,1,2],[1,3,2],[2,3,4],[3,5,4],[4,5,6]])
        VV.append(P);NN.append(np.tile(m,(7,1)));BB.append(np.tile(p+fl*l*.25,(7,1)));AL.append(np.full(7,1+r.random()*254));FF.append(A+k);k+=7
    V,N,B,AL,F=map(np.concatenate,(VV,NN,BB,AL,FF));b64=lambda a,y:base64.b64encode(np.ascontiguousarray(a.astype(y)).tobytes()).decode()
    m=v[(abs(v[:,0])<.7)&(v[:,1]>53)&(v[:,1]<62)];nez=m[m[:,2].argmax()]
    sort.append(dict(pos=b64(np.round(V*100),'i2'),nor=b64(np.round(N*127),'i1'),base=b64(np.round(B*100),'i2'),al=b64(AL,'u1'),ix=b64(F.reshape(-1),'u2'),zn=round(float(nez[2]),2),yn=round(float(nez[1]),2)));print(n,len(V),len(F),nez.round(1),'touffes',len(pris))
s='// Têtes manga du renard, sculptées pour ce projet (outils/sculpter-tete.py)\nwindow.TETES3D='+json.dumps(sort,separators=(',',':'))+';\n';open('/home/user/TST-M3/personnages/tetes-modele.js','w').write(s);print(len(s)//1024,'Ko')

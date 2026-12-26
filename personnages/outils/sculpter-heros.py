# Le héros et ses variantes, sculptées en volumes fondus (repère : celui du corps au repos, nez vers +z).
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
H0=dict(ml=5.6,mL=15,mh=4.1,ma=9.2,jo=.94,pi=13,me=1.7,cr=12.8,ch=12.2,ex=6.9,ey=61.6,style='meche',pointes=3)
T=[H0,
   dict(H0,pi=15,me=1.9,ma=9.8,ch=11.2),                                     # le rusé
   dict(H0,ex=5.2,ey=62.6,mL=13,pi=10,jo=1.02,ch=13),                         # grands yeux
   dict(H0,ml=7.4,mL=16,mh=5,ma=12.4,jo=1.14,pi=9,me=1.3,ch=11.4),            # la brute
   dict(H0,style='vague',me=2,pi=11),                                         # la grande mèche
   dict(H0,style='crete',me=1.7,pi=12,pointes=5),                             # l'ébouriffé
   dict(H0,mL=22,ml=4.9,mh=3.8,ma=8.4,pi=12,jo=.9,cr=12.2),                   # le long museau
   dict(H0,mL=9.5,ml=5.6,mh=4,ma=8.6,jo=1.10,pi=8,me=1.2,cr=13.8,ch=13.4,ey=60.8), # le gamin
   dict(H0,style='rien',pi=7.5,jo=.98,pointes=2)]                             # l'épuré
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
        d=u(3,d,ell(q,(5.6,66.5+(t['ey']-61.6)*2.2,55.5),(4.4,2.3,3)))                                                      # arcades
        h=np.maximum(2.6-abs(d+ell(q,(t['ex'],t['ey'],59.8),(3.9,3.7,2.6))),0)/2.6;d=np.maximum(d,-ell(q,(t['ex'],t['ey'],59.8),(3.9,3.7,2.6)))+h*h*2.6/4 # orbites
        L=t['pi'];P5=[(59.5,46,.86,.10,4.2,1),(54.5,47,.88,-.36,4.3,1),(50.2,47,.62,-.72,3.9,1),(64.5,44,.80,.42,3.4,.8),(47.6,45,.25,-.95,3.2,.8)]
        if t['pointes']==2:P5=[(57.5,46,.88,-.12,4.6,1),(51.5,47,.74,-.62,4.2,1)]
        elif t['pointes']==3:P5=P5[:3]
        pts=[cap(q,(10.5 if y>49 else 7.5,y,z),((10.5 if y>49 else 7.5)+L*k*a,y+L*k*b,z-L*k*.45),r,.25,.8) for y,z,a,b,r,k in P5];d=u(1.6,d,*pts)
        M=t['me'];sty=t['style']
        if sty=='meche':m=[((0,74,49),(1.8,78.5+3*M,55+2.5*M),3.2),((-2.8,73.8,48),(-4.2,77+2.4*M,54+2*M),2.7),((2.8,74,46),(4.6,78+2.8*M,49.5+M),2.7)]
        elif sty=='vague':                                                                               # mèche qui balaie le front
            w=cap(p,(5,73.5,50),(-.5,75.6,54.5),3.0,3.0);w=u(2.2,w,cap(p,(-.5,75.6,54.5),(-6.5,72.2,58),3.0,2.1));w=u(1.6,w,cap(p,(-6.5,72.2,58),(-11.5,65.6,58.5),2.1,.2));w=u(1.4,w,cap(p,(-1.5,74.6,56),(-4.6,67.2,60.4),2.5,.2));w=u(1.4,w,cap(p,(3,74.4,54),(2.2,68.6,60),2.4,.2));w=u(1.4,w,cap(p,(5,74,47),(8.5,80,47.5),2.4,.2));return u(1.0,d,w)
        elif sty=='crete':m=[((x*.55,74-abs(x)*.12,z),(x*1.25,77.5+k*M,z-3.5),2.7) for x,z,k in((0,55,4.6),(-4.6,52.5,3.2),(4.6,52.5,3.6),(-1.5,48,5.4),(2,43,4.8),(-1,37.5,3.8))]
        else:return d
        return u(1.3,d,*[cap(p,a,b,r,.25) for a,b,r in m])
    lo=np.array([-28.,30,26]);h=.84;ax=[np.arange(a,b,h) for a,b in zip(lo,(28.,92,zn+4))];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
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
s='// Têtes manga du renard, sculptées pour ce projet (outils/sculpter-tete.py)\nwindow.TETES3D='+json.dumps(sort,separators=(',',':'))+';\n';open('/home/user/TST-M3/personnages/heros-modele.js','w').write(s);print(len(s)//1024,'Ko')

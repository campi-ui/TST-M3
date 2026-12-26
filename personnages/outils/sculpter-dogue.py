# Le dogue noir : une seule peau lisse, du museau aux pattes (sol à y=0, nez vers +z), exportée en deux morceaux qui se recouvrent (tête fine, corps plus large).
import numpy as np,json
exec(open('/home/user/TST-M3/personnages/outils/sculpter-souris.py').read().split('# Corps. b1 ventre')[0])
RAC='/home/user/TST-M3/personnages/'
def moins(k,a,b):h=np.maximum(k-abs(a+b),0)/k;return np.maximum(a,-b)+h*h*k/4
HS=1.24;H0=np.array([0,85.5,33.]);cr=(6.2,5.7,7.6);ml,mw,mh=13.6,3.35,2.95;ch,ep,rc=8.4,1.55,-.2;oe=(3.75,1.75,1.8);zb=5+ml;ym=-1.6;xb=mw+ep*.30;yb=ym-mh*.35;OZ=0
def cav(p):
    z=p[...,2];w=mw-.55;k=1-.42*S(zb-6,zb-1.2,z);Q=np.stack([p[...,0]/k,p[...,1],z],-1)
    return np.minimum(boite(Q,(0,ym-mh-1.6,(3+zb-1.7)/2),(w,2.55,(zb-1.7-3)/2),.7),boite(Q,(0,ym-mh-7.6,(5.6+zb+4)/2),(w,6.6,(zb+4-5.6)/2),.7))*.8
def crane(p):
    q=sy(p,.06);z=q[...,2];d=ell(q,(0,0,0),cr);d=u(2.4,d,ell(q,(4.0,-2.8,1.0),(2.7,4.3,4.4)))
    d=u(1.7,d,cap(q,(oe[0]-1.9,oe[1]+1.35,6.9),(oe[0]+.9,oe[1]+2.35,4.5),.95,.50))
    Q=np.stack([q[...,0]/(1-(z-9)*.010),(q[...,1]-ym+(z-5)*.02)/(1-(z-9)*.006),z-5-ml/2+1.5],-1);d=u(2.2,d,boite(Q,(0,0,0),(mw,mh,ml/2+1.5),1.5)*.93)
    z0=zb-4.2+rc;F=u(1.3,ell(q,(xb-.55,yb-ch*.36,z0+.7),(ep*1.05,ch*.52+.8,3.9)),ell(q,(xb+.10,yb-ch*.56,z0-3.6),(ep*1.05,ch*.56+.6,3.4)),ell(q,(xb+.60,yb-ch*.42,z0-7.6),(ep*1.15,ch*.46,3.3)))
    d=u(1.0,d,F);d=u(1.0,d,ell(q,(mw*.42,ym-mh*.72,zb-.7),(mw*.62,1.55,1.5)))
    d=u(.7,d,cap(q,(3.2,-4.4,5.0),(4.9,-9.0,2.6),.75,.9))                                                        # pli de la joue
    return d
def corps(p):
    s=np.sign(p[...,0]);q=sy(p,.25);x,y,z=q[...,0],q[...,1],q[...,2]
    d=u(5,ell(q,(0,49.5,5),(10.4,16,17.5)),ell(q,(0,50.5,18.5),(8.8,11.5,8)));d=u(6,d,ell(q,(0,61,5),(4.6,6.2,11)))
    d=u(6,d,cap(q,(0,56.5,0),(0,56.8,-25),8.8,7.8),cap(q,(0,49.5,-4),(0,54,-24),7.6,5.8));d=u(5,d,ell(q,(0,54.8,-28),(8.0,9.0,9.2)))
    d=u(6.5,d,cap(q,(0,58,11),(0,83,29.5),9.6,6.9));d=u(4,d,cap(q,(0,52,20),(0,74,32),4.6,3.0))                   # encolure et gorge
    d=u(1.6,d,cap(q,(4.2,55,21),(5.2,77,29),2.4,2.2))                                                       # muscle du cou
    a=np.stack([x,y,z-s*S(48,18,y)*2.2],-1);b=np.stack([x,y,z+s*S(48,16,y)*5.0],-1)                              # pattes un peu décalées
    d=u(1.9,d,cap(a,(6.6,60,8),(8.0,45,17.5),4.4,4.7));d=u(1.7,d,cap(a,(8.0,46,16.5),(8.1,37,9.5),4.5,3.6))      # épaule, bras
    av=u(1.6,cap(a,(7.9,38.5,10.2),(7.3,27,12.4),3.7,3.0),cap(a,(7.3,27,12.4),(6.9,15,13.0),2.9,2.25),ell(a,(6.9,14.4,13.3),(2.45,3.0,2.45)),cap(a,(6.9,13,13.2),(6.9,4,14.3),2.05,2.15))
    d=u(1.8,d,av)
    d=u(3.6,d,cap(b,(6.0,53,-28.5),(7.3,38,-23),7.6,5.2));cu=cap(b,(6.4,47,-33),(6.8,34,-29),4.6,2.8);d=u(2.4,d,cu)  # cuisse
    ar=u(1.7,cap(b,(7.0,37.5,-22.5),(7.0,20,-34.6),4.2,2.1),cap(b,(6.9,30,-31),(6.9,19.5,-36.6),2.0,1.15),ell(b,(6.9,19.3,-35.6),(1.9,2.8,2.5)),cap(b,(6.9,18.5,-35.4),(6.9,4,-33.6),2.0,1.85))
    d=u(1.8,d,ar)
    for r,(X,Z) in((a,(6.9,14.6)),(b,(6.9,-33.2))):
        pt=ell(r,(X,2.9,Z+.8),(2.9,2.9,3.3));dg=u(.35,*[cap(r,(X+k*1.15,3.1,Z+2.2),(X+k*1.38,1.5,Z+4.6-abs(k)*.8),1.25,1.22) for k in(-1.5,-.5,.5,1.5)]);d=u(1.3,d,pt);d=u(.6,d,dg)
    d=moins(1.6,d,cap(np.stack([p[...,0],y,z],-1),(0,57,27.0),(0,41,27.4),.55,.55))                              # sillon du poitrail
    return np.maximum(d,.05-y)
def tout(p):
    q=p-H0;q=q/HS;d=u(3.4,corps(p),crane(q)*HS);d=moins(.5,d,cav(q)*HS)
    if OZ:d=moins(.7,d,np.linalg.norm(sy(q,.06)-np.array([oe[0],oe[1],OZ]),axis=-1)*HS-oe[2]*.98*HS)
    return d
z=np.linspace(0,12,2401);k=np.where(tout(H0+HS*np.stack([z*0+oe[0],z*0+oe[1],z],-1))<0)[0].max();OZ=float(z[k])-oe[2]*.66
gen=lambda v:S(.45,.05,np.abs(cav((v-H0)/HS)))
def garde(o,f):                                                                                                  # ne garde que les triangles du bon côté de la coupe
    import base64 as B
    P=np.frombuffer(B.b64decode(o['pos']),'i2').reshape(-1,3)/500*ECH;I=np.frombuffer(B.b64decode(o['ix']),'u2').reshape(-1,3);I=I[f(P[I].mean(1))];U,J=np.unique(I,return_inverse=True)
    for k,t,n in(('pos','i2',3),('nor','i1',3),('qu','u1',1),('poil','u1',1)):
        if k in o:o[k]=b64(np.frombuffer(B.b64decode(o[k]),t).reshape(-1,n)[U],t)
    o['ix']=b64(J.reshape(-1),'u2');print('  garde',len(U));return o
def attache(v):                                                                                                  # à quel point chaque point de peau suit la patte plutôt que le tronc
    s=np.sign(v[:,0]);q=sy(v,.25);x,y,z=q[:,0],q[:,1],q[:,2];a=np.stack([x,y,z-s*S(48,18,y)*2.2],-1);b=np.stack([x,y,z+s*S(48,16,y)*5.0],-1)
    dt=np.minimum.reduce([ell(q,(0,49.5,5),(10.4,16,17.5)),ell(q,(0,50.5,18.5),(8.8,11.5,8)),cap(q,(0,56.5,0),(0,56.8,-25),8.8,7.8),cap(q,(0,49.5,-4),(0,54,-24),7.6,5.8),ell(q,(0,54.8,-28),(8,9,9.2))])
    da=np.minimum.reduce([cap(a,(8,46,16.5),(8.1,37,9.5),4.5,3.6),cap(a,(7.9,38.5,10.2),(7.3,27,12.4),3.7,3.),cap(a,(7.3,27,12.4),(6.9,2,14),2.9,2.2)]);db=np.minimum.reduce([cap(b,(6,53,-28.5),(7.3,38,-23),7.6,5.2),cap(b,(7,37.5,-22.5),(7,20,-34.6),4.2,2.1),cap(b,(6.9,18.5,-35.4),(6.9,2,-33),2,1.9)])
    return np.where(z>-9,S(-1.5,3.5,dt-da)*S(55,41,y),S(-3,3,dt-db)*S(59,43,y))
# positions sur 16 bits : on travaille au tiers de l'échelle
ECH=3;N=np.array([0,.78,.62]);C=lambda v:v@N
c0=float(C(np.array([0,71.,23.])))
def sc(f,lo,hi,h,**k):return sculpte(lambda p:f(p*ECH)/ECH,np.array(lo)/ECH,np.array(hi)/ECH,h/ECH,**{a:(lambda v,g=g:g(v*ECH)) for a,g in k.items()})
o=dict(tete=garde(sc(tout,(-12.5,58,12),(12.5,97,61),.42,qu=gen),lambda v:C(v)>c0-.5),corps=garde(sc(tout,(-16,-.6,-44),(16,84,44),.62,poil=attache),lambda v:C(v)<c0+.5))
yj=ym-mh-1.9;zj=zb-3.0
def creux(p):return boite(p,(0,yj+.9,(2+zj-1.0)/2),(mw-1.55,1.25,(zj-1.0-2)/2),.6)
def mach(p):q=sy(p,.05);d=boite(q,(0,yj-.75,(1+zj)/2),(mw-.72,1.35,(zj-1)/2),1.0);d=u(1.2,d,ell(q,(0,yj-1.0,zj-1.1),(mw-.55,1.75,1.9)));return moins(.4,d,creux(p))
o['mach']=sculpte(mach,(-6,yj-4,-1.5),(6,yj+3,zj+2.5),.26,qu=lambda v:np.maximum(S(.4,.05,np.abs(creux(v))),S(yj-.1,yj+.4,v[:,1])))
b0=np.array([3.9,3.7,-2.6]);bt=b0+np.array([1.7,14.8,-.6]);L=2.75;ax=(bt-b0)/np.linalg.norm(bt-b0);LL=np.linalg.norm(bt-b0);Ux=np.array([ax[1],-ax[0],0]);Ux/=np.linalg.norm(Ux);W=np.cross(Ux,ax);W*=np.sign(W[2])
def rep(p):q=p-b0;s=q@ax;h=np.clip(s/LL,-.2,1.05);x=q@Ux+2.3*h**4*(h>0)-.9*np.sin(np.clip(h,0,1)*np.pi);zz=q@W-1.0*h**3;w=L*(np.clip(1-h,0,1)**.80)*(1+.34*np.sin(np.clip(h,0,1)*np.pi))*S(-.35,.05,h)+.02;return s,h,x,zz,w,.34*w+.30      # pointes recourbées vers l'intérieur
def oreille(p):
    s,h,x,zz,w,D=rep(p);d=(np.hypot(x/w,(zz+.10*x*x/L)/D)-1)*np.minimum(w,D);d=np.maximum(d,np.maximum(-s-2.8,s-LL));w2=w*.76;c=(np.hypot(x/np.maximum(w2,.05),(zz-D*1.05)/(D*1.30))-1)*np.minimum(w2,D);return moins(.35,d,np.maximum(c,h-.90))*.7
def qo(v):s,h,x,zz,w,D=rep(v);return S(.93,.78,np.abs(x)/w)*S(-.60,-.38,zz/D)*S(.95,.80,h)
o['ore']=sculpte(oreille,tuple(np.minimum(b0,bt)-np.array([5,3,4])),tuple(np.maximum(b0,bt)+np.array([5,1.5,4])),.21,qu=qo)
o.update(hs=HS,ech=ECH,h0=[float(a) for a in H0],oz=round(OZ,3),oe=oe,zb=zb,ym=ym,mh=mh,mw=mw,yj=yj,zj=zj,b0=[float(a) for a in b0])
s='// Le dogue noir, sculpté pour ce projet (outils/sculpter-dogue.py)\nwindow.DOGUE='+json.dumps(o,separators=(',',':'),default=float)+';\n';open(RAC+'dogue-modele.js','w').write(s);print(len(s)//1024,'Ko')

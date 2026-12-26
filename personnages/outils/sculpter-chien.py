# Le chien : six têtes en volumes fondus (centre du crâne à l'origine, nez vers +z). Morceaux séparés : tête et babines, mâchoire du bas, oreille droite.
import numpy as np,json,importlib.util,sys,io,re
src=open('/home/user/TST-M3/personnages/outils/sculpter-souris.py').read().split('# Corps. b1 ventre')[0];exec(src)     # mêmes outils que la souris : ell, cap, boite, u, sculpte
RAC='/home/user/TST-M3/personnages/'
def moins(k,a,b):h=np.maximum(k-abs(a+b),0)/k;return np.maximum(a,-b)+h*h*k/4
# cr crâne, ml/mw/mh longueur, demi-largeur, demi-hauteur du museau, ba babines [chute, épaisseur, recul], jo joues, co rayon du cou, or oreille [base x, y, écart, hauteur, largeur, recul], oe oeil [x, y, rayon], hg hargne, pr prognathe
B=dict(cr=(6.6,5.9,7.4),ml=12.5,mw=3.0,mh=2.5,ba=(6.6,1.5,0),jo=(3.1,4.2,4.4),co=(4.9,7.4),fan=0,oe=(3.55,1.75,1.95),hg=0,pr=0,ore=(3.9,4.2,1.9,14.5,3.1,-1.2),ent=0,ar=1.0)
T=[B,
 dict(B,cr=(5.6,5.6,7.4),ml=15.0,mw=2.45,mh=2.1,ba=(5.2,1.2,.6),jo=(2.3,3.6,4.2),co=(3.9,6.2),oe=(3.05,1.75,1.75),ore=(3.1,4.2,1.2,19.5,2.5,-.6)),
 dict(B,cr=(7.9,6.2,7.5),ml=9.8,mw=3.9,mh=3.0,ba=(9.6,2.0,-.2),jo=(4.2,5.2,4.8),co=(6.4,8.8),oe=(4.4,1.9,1.85),pr=1.5,ore=(5.6,3.9,3.6,10.0,2.9,-1.0),ar=1.25),
 dict(B,ml=12.8,mw=3.1,ba=(6.2,1.5,-2.2),hg=1,oe=(3.6,1.7,1.85),ore=(4.3,3.6,4.2,12.5,2.9,-7.0),ar=1.35),
 dict(B,cr=(6.9,6.0,7.4),ml=11.8,mw=3.3,mh=2.7,ba=(8.0,1.65,0),jo=(3.5,4.6,4.5),co=(5.4,7.9),ore=(4.4,4.1,2.6,13.0,3.3,-1.4),ent=1,oe=(3.8,1.8,2.0)),
 dict(B,cr=(6.7,5.8,7.6),ml=13.2,mw=2.7,mh=2.3,ba=(5.8,1.35,.4),jo=(3.6,4.4,4.6),co=(5.6,8.6),ore=(4.2,4.0,2.6,13.5,4.0,-.8),oe=(3.5,1.8,1.8))]
SORT=[]
for t in T:
    ml,mw,mh=t['ml'],t['mw'],t['mh'];zb=5.0+ml;ym=-1.5;ch,ep,rc=t['ba'];hg=t['hg'];xb=mw+ep*.30;yb=ym-mh*.35
    def cav(p):
        z=p[...,2];w=mw-.55;k=1-(0 if hg else .40)*S(zb-6,zb-1.2,z);Q=np.stack([p[...,0]/k,p[...,1],z],-1)
        return np.minimum(boite(Q,(0,ym-mh-1.6,(3+zb-1.7)/2),(w,2.55,(zb-1.7-3)/2),.7),boite(Q,(0,ym-mh-7.6,(5.2+zb+4)/2),(w,6.6,(zb+4-5.2)/2),.7))*.8
    def f(p):
        q=sy(p,.06);d=ell(q,(0,0,0),t['cr'])
        d=u(2.6,d,ell(q,(t['cr'][0]-2.0,-2.6,1.4),t['jo']))                                                       # joues
        d=u(1.3,d,cap(q,(t['oe'][0]-1.9,t['oe'][1]+1.35,7.0),(t['oe'][0]+1.3,t['oe'][1]+2.5,3.9),.95*t['ar'],.70*t['ar']))                         # arcades
        z=q[...,2];Q=np.stack([q[...,0]/(1-(z-9)*.018),(q[...,1]-ym+(z-5)*.035)/(1-(z-9)*.018),z-5-ml/2+1.5],-1);m=boite(Q,(0,0,0),(mw,mh,ml/2+1.5),1.7)*.9;d=u(2.8,d,m)
        # babines : deux lourds rideaux de peau, plus longs vers l'arrière
        z0=zb-4.6+rc;F=u(1.5,ell(q,(xb-.55,yb-ch*.33,z0+.7),(ep*1.05,ch*.50+.8,3.9)),ell(q,(xb+.15,yb-ch*.60,z0-3.4),(ep*1.05,ch*.60+.6,3.3)),ell(q,(xb+.75,yb-ch*.50,z0-7.0),(ep*1.15,ch*.52,3.1)))
        if hg:F=np.maximum(F,-(q[...,1]-(yb-1.35-np.maximum(0,zb-5-z)*.62)))                                       # lèvre retroussée
        d=u(1.1,d,F);d=u(1.0,d,ell(q,(mw*.42,ym-mh*.72,zb-.7),(mw*.62,1.55-.6*hg,1.5)))                              # lèvre de devant, fendue sous le nez
        d=u(3.4,d,cap(q,(0,-1.6,-2.4),(0,-34,-12.5),*t['co']));d=u(2.0,d,cap(q,(0,-7.5,1.5),(0,-24,-3.8),1.7,2.6))   # cou, fanon
        d=u(3.,d,ell(q,(0,-13,-9.6),(3.4,9.5,3.2)))
        d=moins(.5,d,cav(p));d=d-.22*(.35+hg)*np.clip(np.sin((z-6)*2.3-np.abs(p[...,0])*.9),-.4,1)*S(ym+mh-1.4,ym+mh,p[...,1])*S(5.5,8,z)*S(zb-1.5,zb-4,z)      # plis du museau
        e=t['oe'];d=moins(.7,d,np.linalg.norm(q-np.array([e[0],e[1],OZ]),axis=-1)-e[2]*.98) if OZ else d
        return np.maximum(d,-31-p[...,1])
    OZ=0;e=t['oe'];z=np.linspace(0,12,2401);k=np.where(f(np.stack([z*0+e[0],z*0+e[1],z],-1))<0)[0].max();OZ=float(z[k])-e[2]*.40
    def gen(v):return S(.45,.05,np.abs(cav(v)))*S(-31.5,-29,v[:,1])                                                 # intérieur de la bouche
    def poil(v):
        q=np.abs(v[:,0]);o=np.linalg.norm(np.stack([q,v[:,1],v[:,2]],-1)-np.array([e[0],e[1],OZ]),axis=1)
        return S(e[2]*1.12,e[2]*1.55,o)*S(1.6,4.2,np.linalg.norm(v-np.array([0,ym+mh*.6,zb+.6]),axis=1))*(1-gen(v))*(.35+.65*S(zb-1,2,v[:,2]))
    X=t['cr'][0]+7;o=dict(tete=sculpte(f,(-X,-31.6,-22),(X,9.5,zb+3),.37,poil=poil,qu=gen))
    pr=t['pr'];yj=ym-mh-1.9;zj=zb-3.0+pr*1.6
    def creux(p):return boite(p,(0,yj+.9,(2+zj-1.0)/2),(mw-1.55,1.25,(zj-1.0-2)/2),.6)
    def mach(p):
        q=sy(p,.05);d=boite(q,(0,yj-.75,(1+zj)/2),(mw-.72,1.35,(zj-1)/2),1.0);d=u(1.2,d,ell(q,(0,yj-1.0,zj-1.1),(mw-.55,1.75,1.9)));return moins(.4,d,creux(p))
    o['mach']=sculpte(mach,(-6,yj-4,-1.5),(6,yj+3,zj+2.5),.26,poil=lambda v:(1-S(.4,.05,np.abs(creux(v))))*S(yj+.2,yj-.6,v[:,1])*.8,qu=lambda v:np.maximum(S(.4,.05,np.abs(creux(v))),S(yj-.1,yj+.4,v[:,1])))
    bx,by,ec,H,L,dz=t['ore'];b0=np.array([bx,by,-2.2]);bt=b0+np.array([ec,H,dz])
    def oreille(p,dech=0):
        ax=(bt-b0)/np.linalg.norm(bt-b0);q=p-b0;s=q@ax;U=np.array([ax[1],-ax[0],0]);U/=np.linalg.norm(U);W=np.cross(U,ax);W*=np.sign(W[2]);LL=np.linalg.norm(bt-b0);h=s/LL;x=q@U;zz=q@W
        w=L*(np.clip(1-h,0,1)**.78)*(1+.30*np.sin(np.clip(h,0,1)*np.pi))*S(-.35,.05,h)+.02;D=.34*w+.32
        k=np.hypot(x/w,(zz+ .10*x*x/ L)/D);d=(k-1)*np.minimum(w,D)
        d=np.maximum(d,np.maximum(-s-2.6,s-LL));w2=w*.74;c=(np.hypot(x/np.maximum(w2,.05),(zz-D*1.05)/(D*1.25))-1)*np.minimum(w2,D);d=moins(.35,d,np.maximum(c,h-.90))
        if dech:                                                                                              # oreille déchirée : deux morsures
            for hh,sx,r in((.56,1,1.35),(.80,-1,.95)):d=np.maximum(d,r-np.hypot(s-hh*LL,x-sx*L*(1-hh)**.78*1.25))
        return d*.8
    def qo(v):
        ax=(bt-b0)/np.linalg.norm(bt-b0);q=v-b0;s=q@ax;h=s/np.linalg.norm(bt-b0);U=np.array([ax[1],-ax[0],0]);U/=np.linalg.norm(U);W=np.cross(U,ax);W*=np.sign(W[2]);w=L*(np.clip(1-h,0,1)**.78)*(1+.30*np.sin(np.clip(h,0,1)*np.pi))+.02;D=.34*w+.32
        return S(.93,.74,np.abs(q@U)/w)*S(-.55,-.34,q@W/D)*S(.95,.80,h)
    lo=np.minimum(b0,bt)-np.array([5,3,4]);hi=np.maximum(b0,bt)+np.array([5,1.5,4]);
    for nom,de in(('ore',0),('ore2',1))[:1+t['ent']]:o[nom]=sculpte(lambda p:oreille(p,de),tuple(lo),tuple(hi),.23,poil=lambda v:1-qo(v)*.9,qu=qo)
    o.update(oz=round(OZ,3),oe=e,zb=zb,ym=ym,mh=mh,mw=mw,yj=yj,zj=zj,b0=[float(a) for a in b0]);SORT.append(o)
s='// Le chien, sculpté pour ce projet (outils/sculpter-chien.py)\nwindow.TETES_CHIEN='+json.dumps(SORT,separators=(',',':'),default=float)+';\n';open(RAC+'chien-modele.js','w').write(s);print(len(s)//1024,'Ko')

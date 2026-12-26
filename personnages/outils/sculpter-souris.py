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
# Corps. b1 ventre, b2 buste : (y, rx, ry, rz) ; jambes lx, lr (haut, bas) ; yc bas du revers, yw taille, yb haut de bavette, yt cou ; amp ampleur de la toile
A0=dict(b1=(12.0,4.7,4.3,4.2),b2=(15.2,3.9,3.3,3.0),lx=(2.3,3.0),lr=(2.3,2.0),yc=4.7,yw=12.4,yb=16.6,yt=18.1,bw=3.0,sx=2.15,amp=.62,ep=(2.6,17.0,0),co=(6.3,13.9,.3),po=(8.9,11.4,1.7),ab=1.12,pk=1.0)
CORPS=[A0,
   dict(A0,b1=(10.4,6.4,5.3,5.7),b2=(14.4,4.5,3.3,3.7),lx=(3.1,3.5),lr=(2.7,2.35),yc=3.0,yw=11.4,yb=15.7,yt=17.0,bw=3.4,sx=2.45,ep=(3.3,16.0,0),co=(7.2,13.9,.7),po=(9.4,12.3,2.4),ab=1.3),        # rondouillette
   dict(A0,b1=(14.4,3.2,3.5,2.9),b2=(17.2,2.8,2.7,2.3),lx=(1.6,2.35),lr=(1.7,1.55),yc=7.6,yw=14.6,yb=18.3,yt=19.9,bw=2.3,sx=1.6,amp=.5,ep=(1.9,18.7,0),co=(5.0,15.3,.2),po=(7.0,12.0,1.4),ab=.85,pk=.80), # brindille
   dict(A0,b1=(9.6,6.0,5.0,5.3),b2=(14.8,3.1,3.8,2.6),lx=(2.7,3.3),lr=(3.1,2.65),yc=1.7,yw=11.4,yb=16.0,yt=17.9,bw=2.7,sx=1.85,ep=(2.1,16.9,0),co=(6.0,13.6,.5),po=(8.7,11.2,2.0),ab=1.0),                # poire
   dict(A0,b1=(8.7,4.4,3.9,4.1),b2=(11.5,3.8,2.9,3.1),lx=(2.2,2.8),lr=(2.15,1.9),yc=2.6,yw=9.2,yb=12.8,yt=14.2,bw=2.8,sx=2.05,ep=(2.6,13.1,0),co=(5.4,11.1,.4),po=(7.2,9.6,1.7),ab=1.08,pk=.85),          # bout de chou
   dict(A0,b1=(11.6,4.8,4.6,4.3),lx=(2.7,3.75),lr=(2.7,3.1),yc=1.0,yw=12.6,yb=17.0,bw=3.4,sx=2.3,amp=1.05,pk=1.12)]                                                                                         # trop grande salopette
# Deuxième série, dans la direction de « La brindille ». jr rayon des pattes, pf taille des pieds, mn taille des mains
F0=CORPS[2]
FINES=[F0,
   dict(F0,b1=(17.6,2.8,3.1,2.6),b2=(20.2,2.6,2.5,2.2),yw=17.8,yb=21.3,yc=11.6,yt=22.8,lx=(1.5,2.1),lr=(1.55,1.4),ep=(1.8,21.6,0),co=(4.6,18.0,.2),po=(6.5,14.6,1.4),ab=.8,pk=.75,bw=2.15,sx=1.5,jr=.68),   # sauterelle
   dict(F0,b1=(14.6,2.35,3.8,2.2),b2=(17.8,2.15,2.7,1.9),yw=14.4,yb=18.4,yc=6.6,yt=20.4,lx=(1.15,1.95),lr=(1.3,1.15),ep=(1.4,19.2,0),co=(4.4,15.8,.1),po=(6.2,12.4,1.2),ab=.60,pk=.62,bw=1.75,sx=1.2,jr=.52,pf=1.1), # fil
   dict(F0,b1=(10.6,3.1,3.1,2.8),b2=(13.2,2.75,2.5,2.25),yw=10.8,yb=14.3,yc=5.0,yt=15.6,lx=(1.6,2.25),lr=(1.7,1.5),ep=(1.9,14.5,0),co=(4.6,12.0,.2),po=(6.3,9.6,1.4),pk=.75,bw=2.3,sx=1.85,jr=.72,nk=2.3),   # petite, nk : hauteur de cou ajoutée
   dict(F0,yc=6.8,co=(4.9,13.6,-.5),po=(6.9,8.2,1.5),ab=.78,mn=1.3,pf=1.18,jr=.72),                                                                                                                  # longs bras
   dict(F0,b1=(13.8,3.3,3.3,3.0),b2=(17.0,2.7,2.7,2.2),yw=14.6,yb=18.2,yc=6.9,yt=19.7,lx=(1.9,2.95),lr=(2.1,2.45),amp=.75,jr=.68)]                                                                    # cloche
CC=[]
for c in CORPS+FINES:
    NK=c.get('nk',0);JR,PF,MN=c.get('jr',.82),c.get('pf',1),c.get('mn',1)
    EP,CO,PO=c['ep'],c['co'],c['po'];lx,lr,yc,yw,yb=c['lx'],c['lr'],c['yc'],c['yw'],c['yb'];amp=c['amp'];pk=c['pk'];l1=lx[1];R=lr[1]
    def epaules(p):return u(2.5,ell(p,(0,c['b1'][0],0),c['b1'][1:]),ell(p,(0,c['b2'][0],0),c['b2'][1:]))
    def torse(p):
        if NK:return u(1.1,epaules(p),cap(p,(0,c['b2'][0],0),(0,c['yt']+5+NK,.1),1.6,1.4))                       # vrai cou, dégagé des épaules
        return u(2.5,ell(p,(0,c['b1'][0],0),c['b1'][1:]),ell(p,(0,c['b2'][0],0),c['b2'][1:]),cap(p,(0,c['b2'][0]+1.8,0),(0,c['yt']+5+NK,0),1.9,1.7))
    def jambe(p):return cap(sy(p),(lx[0],yw-2.5,.0),(l1,yc,.1),*lr)
    def zone(p): # < 0 là où il y a du tissu
        x=np.abs(p[...,0]);y=p[...,1];z=p[...,2]
        bas=y-yw-.2*np.cos(p[...,0]*.6);bav=np.maximum.reduce([x-c['bw']+(y-yw-.6)*.16,y-yb,.3-z]);bre=np.maximum(np.abs(x-c['sx']-.08*(yb+1.4-y))-.62*min(1,pk+.1),yw-.9-y)
        return u(.6,bas,bav,bre)
    def tissu(p):
        t=epaules(p) if NK else torse(p);co=np.maximum.reduce([t-amp,zone(p),yc+1.9-p[...,1]]);j=np.maximum(jambe(p)-.3,yc-p[...,1]);d=u(.8,co,j)
        q=sy(p);r=np.hypot(q[...,0]-l1,q[...,2]-.1);rev=np.maximum(np.abs(r-R-.15)-.30,np.abs(p[...,1]-yc-.55)-.72)-.18
        creux=np.maximum(cap(q,(l1,yc-1.7,.1),(l1,yc+1.5,.1),R-.15,R-.3),p[...,1]-yc-1.7)
        po=np.maximum.reduce([np.abs(p[...,0])-1.55*pk,np.abs(p[...,1]-yw-1.3*pk)-1.2*pk,t-amp-.26,-p[...,2]])
        d=np.maximum(u(.22,d,rev,po),-creux)
        return np.maximum(d,-np.maximum(np.abs(p[...,0])-.26,p[...,1]-yw+2.7)) if NK else d              # jambes de pantalon séparées, pour la course
    o=dict(corps=sculpte(torse,(-7.5,3,-7),(7.5,c['yt']+6.5+NK,7),.36,poil=lambda v:S(.15,.7,zone(v))*S(c['yt']+6+NK,c['yt']+3+NK,v[:,1])))
    o['salo']=sculpte(tissu,(-8.6,.0,-7.6),(8.6,c['yt']+3.5,7.6),.24,qu=lambda v:np.where(v[:,1]<yw-4.2,1,-zone(v)/2.0))
    ab=c['ab']
    def bras(p):return u(1.0,cap(p,EP,CO,ab*1.2,ab),cap(p,CO,PO,ab,.78))
    def main(p):
        p=(p-np.array(PO))/MN+np.array([8.9,11.4,1.7]);m=ell(p,(9.5,10.9,2.1),(1.05,.95,.8));D=[((9.9,10.7,2.2),(11.7,10.5,2.9)),((9.8,10.5,2.1),(11.0,9.2,2.6)),((9.3,11.3,2.4),(9.9,12.6,3.2))]
        return MN*u(.4,m,*[cap(p,a,b,.48,.36) for a,b in D])
    X=PO[0];o['bras']=sculpte(lambda p:u(.6,bras(p),main(p)),(-.5,PO[1]-4*MN,-3),(X+4.6*MN,EP[1]+3,PO[2]+3.4*MN),.22,poil=lambda v:S(X+.5,X-1.3,v[:,0])*.9,qu=lambda v:S(X-.7,X+.7,v[:,0]))
    if NK:                                                                                          # bras neufs : modelés à la verticale depuis l'épaule, main dodue, paume vers le corps, pouce devant
        def bn(p):
            a=u(.5,cap(p,(0,0,0),(0,-3,0),.98,.74),cap(p,(0,-3,0),(0,-5.9,0),.74,.60));m=ell(p,(0,-6.75,.05),(.62,1.0,.98))
            d=[cap(p,(0,-7.2,k*.60+.03),(-.06,-8.25+abs(k)*.16-(k<0)*-.10,k*.74+.03),.37,.34) for k in(-1,0,1)]
            return u(.22,u(.7,a,m),u(.10,*d),cap(p,(-.05,-6.45,.65),(-.22,-7.15,1.50),.37,.33))
        EP=(2.45,c['b2'][0]+1.0,0);o['bras']=sculpte(bn,(-1.5,-9.2,-1.7),(1.5,1.5,2.3),.13,poil=lambda v:S(-6.1,-5.0,v[:,1])*.9,qu=lambda v:S(-5.3,-6.6,v[:,1]));o['bn']=1
    def pied(p):
        q=p-np.array([l1,0,0]);a=.22;x=q[...,0]*np.cos(a)-q[...,2]*np.sin(a);z=q[...,0]*np.sin(a)+q[...,2]*np.cos(a);q=np.stack([x,p[...,1],z],-1)/PF
        d=u(.9,cap(q,(0,.75,0),(0,(yc+2.2)/PF,0),JR/PF*.96,JR/PF),ell(q,(0,.72,1.7),(1.15,.72,2.5)))
        return np.maximum(PF*u(.35,d,*[cap(q,(k*.65,.6,3.4),(k*.95,.5,4.7-abs(k)*.4),.48,.42) for k in(-1,0,1)]),.08-p[...,1])
    o['pied']=sculpte(pied,(l1-2.9,-.3,-2.7),(l1+4.2,yc+3.6,7.2),.2)
    o.update(nk=NK,yc=yc,yw=yw,yb=yb,yt=c['yt'],bw=c['bw'],sx=c['sx'],pk=pk,lx=l1,ep=EP,yq=c['b1'][0]-3.4,zq=-c['b1'][3]+.6);CC.append(o)
# Têtes : larges aux joues, elles s'affinent vers le cou. cr crâne, jx/jy/jr joues, me menton, mz avancée du museau, ex/ey/W/H yeux
B=dict(cr=(9.7,8.5,7.9),jx=6.3,jy=27.4,jr=(4.6,3.5,4.9),me=1.0,mz=1.6,my=26.4,ex=4.75,ey=30.6,W=2.55,H=3.25)
T=[B,
   dict(B,cr=(10.0,8.0,8.0),jx=8.0,jy=26.6,jr=(4.9,3.9,5.2),ex=4.9,ey=30.2,W=2.4,H=2.95),
   dict(B,cr=(9.3,8.9,7.9),jx=5.6,mz=3.6,my=26.0,ex=4.6,ey=30.9,W=2.4,H=3.2),
   dict(B,cr=(9.1,8.0,7.5),jx=5.9,ex=4.5,ey=30.4,W=2.45,H=3.1),
   dict(B,ex=4.7,ey=30.4,W=2.6,H=3.2),
   dict(B,cr=(10.2,9.4,8.3),jx=5.9,mz=1.1,my=25.7,ex=5.0,ey=30.2,W=3.2,H=4.05),
   dict(cr=(9.6,9.6,8.7),jx=6.0,jy=28.0,jr=(4.5,3.6,4.6),me=1.0,mz=0,my=26.5,ex=5.35,ey=31.0,W=3.35,H=4.05,bombe=1)]                # Les yeux ronds, profil d'une seule pente du front au nez
TT=[]
for t in T:
    cx,cy,cz=t['cr'];ze=cz*np.sqrt(1-(t['ex']/cx)**2-((t['ey']-31)/cy)**2);zn=6.6+t['mz']
    def f(p):
        q=sy(p,.12);d=u(4.5,ell(q,(0,31,0),t['cr']),ell(q,(t['jx'],t['jy'],.6),t['jr']));d=u(4.2,d,ell(q,(0,25.4,1.2),(5.2,3.6,4.8)))
        d=u(2.6,d,cap(q,(0,24.5,.3),(0,20.6,0),2.5,1.7));d=d if 'bombe' in t else u(3.0,d,ell(q,(0,t['my'],zn-3.2),(3.3,2.7,3.2)))
        pj=cap(q,(t['jx']+2.8,t['jy']-.2,.8),(t['jx']+5.6,t['jy']+.9,-.6),1.5,.2);d=u(1.2,d,pj,cap(q,(t['jx']+2.4,t['jy']-1.5,.8),(t['jx']+4.7,t['jy']-1.6,-.4),1.3,.2))     # deux pointes de poil par joue
        if 'bombe' in t:                                                                    # cône tendu du crâne au bout du nez, puis menton rond jusqu'au cou
            d=u(3.5,d,cap(q,(0,31.2,1.2),(0,27.5,11.6),8.3,1.35));return u(3.0,d,ell(q,(0,25.7,5.7),(4.7,3.8,5.8)))
        return u(1.2,d,ell(q,(t['ex'],t['ey'],ze-(3.05 if 'bombe' in t else 1.1)),(t['W']*1.18,t['H']*1.14,3.3 if 'bombe' in t else 1.75)))
    if 'bombe' in t:z=np.linspace(4,14,2001);zn=round(float(z[np.argmax(f(np.stack([z*0,z*0+t['my'],z],-1))>0)]),2)   # visage lisse : le nez se pose sur la peau
    oeil={}
    if 'bombe' in t:                                                                        # plan de l'oeil : point et normale de la peau
        z=np.linspace(2,13,2201);P=np.stack([z*0+t['ex'],z*0+t['ey'],z],-1);k=np.where(f(P)<0)[0].max();pt=P[k];n=np.array([(f(pt+d)-f(pt-d)) for d in np.eye(3)*.4]);n/=np.linalg.norm(n);oeil=dict(op=[round(float(a),3) for a in pt],of=[round(float(a),3) for a in n]);print('oeil',oeil)
    def poil(v,t=t,zn=zn):
        q=np.abs(v[:,0]);e=np.hypot((q-t['ex'])/(t['W']+.55),(v[:,1]-t['ey'])/(t['H']+.55))
        if oeil:F_=np.array(oeil['of']);U=np.array([F_[2],0,-F_[0]]);U/=np.linalg.norm(U);W_=np.cross(F_,U);W_*=np.sign(W_[1]);R_=np.stack([q,v[:,1],v[:,2]],-1)-np.array(oeil['op']);e=np.hypot(R_@U/(t['W']+1.25),R_@W_/(t['H']+1.05))
        oe=np.where(v[:,2]>2,S(1.0,1.2,e),1);mu=S(1.6,4.6,np.linalg.norm(v-np.array([0,t['my']-.2,zn]),axis=1));return oe*mu*S(20.8,22.6,v[:,1])
    o=sculpte(f,(-15.5,19.4,-11),(15.5,43.5,zn+3),.36,poil=poil);o.update(zn=zn,my=t['my'],ex=t['ex'],ey=t['ey'],W=t['W'],H=t['H'],ze=round(float(ze),2),**oeil);TT.append(o)
def ecrit(nom,js):
    s='// La souris, sculptée pour ce projet (outils/sculpter-souris.py)\n'+js+';\n';open('/home/user/TST-M3/personnages/'+nom,'w').write(s);print(nom,len(s)//1024,'Ko')
J=lambda o:json.dumps(o,separators=(',',':'))
ecrit('souris-modele.js','window.TETES_SOURIS='+J(TT[:6]))                    # les six têtes
ecrit('souris-tete.js','window.TETES_SOURIS={6:'+J(TT[6])+'}')            # la tête retenue : Les yeux ronds, crâne regonflé
ecrit('souris-corps.js','window.CORPS_SOURIS='+J(CC[:6]))
ecrit('souris-corps-choisi.js','window.CORPS_SOURIS='+J(CC[9:10]))       # le corps retenu : La petite brindille
ecrit('souris-fines.js','window.CORPS_SOURIS='+J(CC[6:]))

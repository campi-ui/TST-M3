# Les pattes du renard : origine à la cheville, semelle à y=-4.6, doigts vers +z. Ajoute la ligne RENARD.patte à la fin de renard-modele.js.
import os,re
ici=os.path.dirname(os.path.abspath(__file__));src=open(ici+'/sculpter-souris.py').read();exec(src[:src.index('# Corps. b1 ventre')])
SOL=-4.6;DO=[(.98,6.5,1.18,2.15),(2.72,5.15,1.10,1.95)]                                             # doigts : écart, avancée, rayon, longueur
def doigt(q,i):
    x,z,r,l=DO[i];return u(.6,ell(q,(x,SOL+1.55,z),(r,1.5,l)),cap(q,(x*.80,SOL+2.7,z-3.4),(x,SOL+2.0,z-.5),r*.95,r*.92))
def masse(q):return u(1.6,cap(q,(0,.15,-.05),(0,-.9,.15),2.12,2.35),ell(q,(0,SOL+2.35,1.5),(3.0,2.35,3.7)),ell(q,(0,SOL+1.5,-.7),(2.3,1.5,1.9)))
def griffe(q):
    d=9e9
    for x,z,r,l in DO:d=np.minimum(d,cap(q,(x*1.02,SOL+1.55,z+l*.72),(x*1.05,SOL+.85,z+l+.70),.40,.12))
    return d
def patte(p):
    q=sy(p,.02);t=np.minimum(doigt(q,0),doigt(q,1))
    d=u(.95,masse(q),t);d=np.minimum(d,griffe(q));k=.5;b=SOL-p[...,1];h=np.maximum(k-abs(d-b),0)/k;return np.maximum(d,b)+h*h*k/4
def marque(v): # 1 griffe, .75 coussinet, .5 creux entre les doigts, 0 poil
    q=sy(v,.02);o=np.zeros(len(v));a,b=doigt(q,0),doigt(q,1);z=v[:,2];x=q[:,0]
    creux=np.maximum(S(.62,.18,np.abs(a-b)),S(.42,.12,x))*S(2.4,4.0,z)*S(SOL+.2,SOL+.6,v[:,1]);o=.5*creux
    bas=v[:,1]<SOL+.42;pad=np.minimum.reduce([np.hypot(x-DO[0][0],(z-DO[0][1]-.2)*.8)-.85,np.hypot(x-DO[1][0],(z-DO[1][1]-.1)*.8)-.80,np.hypot(x*.72,z-1.9)-1.55]);o[bas&(pad<0)]=.75
    o[griffe(q)<.05]=1;return o
o=sculpte(patte,(-5,-5.4,-4),(5,5.6,11),.25,qu=marque)
f=ici+'/../renard-modele.js';s=re.sub(r'\nRENARD\.patte=.*','',open(f).read().rstrip('\n'));open(f,'w').write(s+'\nRENARD.patte='+json.dumps(o)+';\n');print(len(json.dumps(o))//1024,'Ko')

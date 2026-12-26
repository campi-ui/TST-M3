import json,struct,base64,collections
import numpy as np
b=open('Fox.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);bn=b[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5126:'f4',5123:'u2',5121:'u1',5125:'u4'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0);sz=np.dtype(t).itemsize*k
    if s and s!=sz:return np.stack([np.frombuffer(bn,t,k,o+j*s) for j in range(a['count'])])
    return np.frombuffer(bn,t,a['count']*k,o).reshape(a['count'],k)
at=g['meshes'][0]['primitives'][0]['attributes'];P=acc(at['POSITION']).astype('f8');UV=acc(at['TEXCOORD_0']).astype('f8');J=acc(at['JOINTS_0']);Wt=acc(at['WEIGHTS_0'])
key=np.round(P,2);u,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
V=P[first];nj=24;W=np.zeros((len(V),nj))
for c in range(4):np.add.at(W,(np.arange(len(V)),J[first,c]),Wt[first,c])
F=inv.reshape(-1,3);T=UV.reshape(-1,3,2)
ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];T=T[ok]
print('sommets',len(V),'faces',len(F))
def loop(V,W,F,T,bl):
    E={};adj=collections.defaultdict(list)
    for f in F:
        for i in range(3):
            a,b_,c=f[i],f[(i+1)%3],f[(i+2)%3];adj[(min(a,b_),max(a,b_))].append(c)
    n=len(V);D=np.hstack([V,W]);new=[];bordv=collections.defaultdict(list);nb=collections.defaultdict(set)
    for (a,b_),op in adj.items():
        E[(a,b_)]=n+len(new);mid=(D[a]+D[b_])/2;nb[a].add(b_);nb[b_].add(a)
        if len(op)==2:s=.375*(D[a]+D[b_])+.125*(D[op[0]]+D[op[1]])
        else:s=mid;bordv[a].append(b_);bordv[b_].append(a)
        r=mid.copy();r[:3]=mid[:3]*(1-bl)+s[:3]*bl;new.append(r)
    O=D.copy()
    for v in range(n):
        if v in bordv:
            if len(bordv[v])==2:t=.75*D[v]+.125*(D[bordv[v][0]]+D[bordv[v][1]])
            else:continue
        else:
            k=len(nb[v]);
            if k<3:continue
            be=3/16 if k==3 else 3/(8*k);t=(1-k*be)*D[v]+be*sum(D[x] for x in nb[v])
        O[v,:3]=D[v,:3]*(1-bl*.75)+t[:3]*bl*.75
    D=np.vstack([O,new]);FF=[];TT=[]
    for f,t in zip(F,T):
        a,b_,c=f;ab,bc,ca=[E[(min(x,y),max(x,y))] for x,y in((a,b_),(b_,c),(c,a))];tab,tbc,tca=(t[0]+t[1])/2,(t[1]+t[2])/2,(t[2]+t[0])/2
        FF+=[(a,ab,ca),(ab,b_,bc),(ca,bc,c),(ab,bc,ca)];TT+=[(t[0],tab,tca),(tab,t[1],tbc),(tca,tbc,t[2]),(tab,tbc,tca)]
    return D[:,:3],D[:,3:],np.array(FF),np.array(TT)
for _ in range(2):V,W,F,T=loop(V,W,F,T,.8)


S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def lisse(V,F,k,m):
    i=np.concatenate([F[:,0],F[:,1],F[:,2]]);j=np.concatenate([F[:,1],F[:,2],F[:,0]]);A=np.concatenate([i,j]);B=np.concatenate([j,i])
    for _ in range(k):
        s_=np.zeros_like(V);n_=np.zeros(len(V));np.add.at(s_,A,V[B]);np.add.at(n_,A,1);V=V+(s_/n_[:,None]-V)*(m*.5)[:,None]
    return V
tete=W[:,6];piv=np.array([0,60.,40.]);queue=W[:,13:16].sum(1)
print('os queue',[g['nodes'][i]['name'] for i in np.array(g['skins'][0]['joints'])[13:16]])
V=lisse(V,F,5,1-tete*.85-S(14,6,V[:,1])*.7)
V=V+((V-piv)*np.array([.10,.10,.12]))*tete[:,None]
x,y,z=V.T.copy()
j=np.exp(-((z-46)/8)**2-((y-59)/6)**2)*tete;V[:,0]+=np.sign(x)*S(1,6,abs(x))*j*2.4
m=S(58,74,z)*tete;V[:,2]+=np.maximum(z-58,0)*.62*tete;V[:,0]*=1-.34*m;V[:,1]+=m*((54.5-y)*.26-1.0)                       # museau long et fin
o=S(68,71,y)*tete*(abs(x)>2);V[:,1]=np.where(o>0,np.minimum(V[:,1],69.5+(V[:,1]-69.5)*.10*o+(V[:,1]-69.5)*(1-o)),V[:,1])     # oreilles d'origine rabotées : refaites dans renard.js
cr=tete*S(62,69,V[:,1])*S(5,11,abs(V[:,0]));V[:,1]-=cr*3.6;V[:,0]*=1-.13*cr                                            # crâne arrondi
zz=V[:,2].copy();ma=S(53.6,52.6,V[:,1])*tete*S(55,61,zz);V[:,0]*=1-.20*ma;V[:,1]-=ma*1.0;V[:,2]-=ma*S(62,77,zz)*4.2                 # mâchoire en retrait sous la lèvre
tr=(1-tete)*(1-queue)*S(24,36,y)
V[:,0]*=1+.20*tr;V[:,1]+=tr*S(50,64,y)*(2.2+3.0*np.exp(-((z-24)/13)**2)+1.6*np.exp(-((z+30)/12)**2))-tr*S(48,34,y)*1.6  # corps massif, garrot
j=np.exp(-((z-33)/9)**2-((y-46)/10)**2)*(1-tete);V[:,2]+=j*4;V[:,1]-=j*2.5;V[:,0]*=1+.18*j
ax0=np.array([0,63,-40.]);ax1=np.array([0,20,-86.]);d=(ax1-ax0)/np.linalg.norm(ax1-ax0);q=np.where(queue>.05)[0]
t=((V[q]-ax0)@d);c=ax0+t[:,None]*d;V[q]=c+(V[q]-c)*(1+queue[q]*(.62*S(2,24,t)*(1-.55*S(44,64,t))))[:,None]+np.outer(queue[q]*S(20,64,t)*9,d)
N=np.zeros_like(V);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
for i in range(3):np.add.at(N,F[:,i],fn)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9

r=np.random.default_rng(7);queue=W[:,13:16].sum(1);tete=W[:,6]
B=V.copy();R=np.full(len(V),-1.);Q=queue.copy();NB=N.copy();VV=[V];WW=[W];FF=[F];NN=[N];BB=[B];RR=[R];QQ=[Q]
tri=V[F];ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1);n=len(V);pris=[]
for f in r.choice(len(F),26000,p=ar/ar.sum()):
    u,v=r.random(2)
    if u+v>1:u,v=1-u,1-v
    k=np.array([1-u-v,u,v]);p=k@V[F[f]];nn=k@N[F[f]];nn/=np.linalg.norm(nn)+1e-9;w=k@W[F[f]];qu=w[13:16].sum();te=w[6];x_,y_,z_=p
    if te>.5 and(z_>55.5 or y_>68.5 or(z_>49 and y_>57 and abs(x_)<99 and y_<68)):continue
    if qu<.4 and te<.4 and y_<25:continue
    pat=(1-S(25,40,y_)) if qu<.4 and te<.4 else 0
    l=(10.5 if qu>.5 else 5.2 if te>.5 else 8.2)*(1-.45*pat)*r.uniform(.7,1.25);esp=l*(.30 if qu>.5 else .36)
    if any((p-o_)@(p-o_)<esp*esp for o_ in pris):continue
    pris.append(p)
    fl=np.array([0,-.68,-.73]) if qu>.4 else np.array([.55*np.sign(x_),-.30,-.75]) if te>.5 else np.array([.10*np.sign(x_),-.42-.9*S(28,40,z_)*S(60,48,y_)-1.2*pat,-1+.7*S(28,40,z_)+.6*pat])
    fl=fl+r.normal(0,.16,3);fl-=nn*(fl@nn);fl/=np.linalg.norm(fl)+1e-9;co=np.cross(nn,fl);la=l*r.uniform(.30,.46);h=l*r.uniform(.10,.30)
    if qu>.5 and (p-ax0)@d>50:fl=fl*.6+d*.6;fl/=np.linalg.norm(fl)
    pt=[(0,-.35,-.05),(0,.35,-.05),(.42,-.52,.35),(.36,.54,.35),(.74,-.36,.7),(.70,.20,.62),(1.,r.uniform(-.25,.15),1.)]
    P_=np.array([p+fl*l*a_+co*la*b_+nn*(h*c_-.25) for a_,b_,c_ in pt]);T_=np.array([[0,1,2],[1,3,2],[2,3,4],[3,5,4],[4,5,6]])
    if np.cross(P_[1]-P_[0],P_[2]-P_[0])@nn<0:T_=T_[:,::-1]
    VV.append(P_);FF.append(T_+n);n+=7;WW.append(np.tile(w,(7,1)));NN.append(np.tile(nn,(7,1)));BB.append(np.tile(p+fl*l*.25,(7,1)));RR.append(np.full(7,r.random()));QQ.append(np.full(7,qu))
V=np.vstack(VV);W=np.vstack(WW);F=np.vstack(FF);N=np.vstack(NN);B=np.vstack(BB);R=np.concatenate(RR);Q=np.concatenate(QQ);print('touffes',len(pris),'sommets',len(V),'tri',len(F))
o=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True)
e=lambda a,t:base64.b64encode(np.ascontiguousarray(a.astype(t)).tobytes()).decode()
jt=g['skins'][0]['joints'];par={c:i for i,nd in enumerate(g['nodes']) for c in nd.get('children',[])}
bones=[dict(n=g['nodes'][i]['name'],p=jt.index(par[i]) if par.get(i) in jt else -1,t=g['nodes'][i].get('translation',[0,0,0]),r=g['nodes'][i].get('rotation',[0,0,0,1])) for i in jt]
an=[]
for a in g['animations']:
    tr=[]
    for c in a['channels']:
        s=a['samplers'][c['sampler']];tr.append(dict(b=jt.index(c['target']['node']),c=c['target']['path'],t=e(acc(s['input']),'f4'),v=e(acc(s['output']),'f4')))
    an.append(dict(n=a['name'],tr=tr))

i=np.argmax(VV[0][:,2]*(tete>.8));nez=VV[0][i].tolist();print('nez',nez)
out=dict(pos=e(V*100,'i2'),nor=e(np.round(N*127),'i1'),base=e(B*100,'i2'),al=e(np.round(np.maximum(R,0)*254+(R>=0)),'u1'),qu=e(np.round(Q*255),'u1'),si=e(o,'u1'),sw=e(np.round(w*255),'u1'),ix=e(F.reshape(-1),'u2' if len(V)<65536 else 'u4'),nez=nez,bones=bones,ibm=e(acc(g['skins'][0]['inverseBindMatrices']),'f4'),anim=an)
s="""// Renard 3D. Modèle d'origine : PixelMannen (CC0). Squelette et animations : tomkranis (CC BY 4.0).
// Conversion glTF : @AsoboStudio et @scurest (CC BY 4.0). Resculpté et couvert de touffes pour ce projet.
// Source : https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox
window.RENARD="""+json.dumps(out,separators=(',',':'))+';\n'
open('/home/user/TST-M3/personnages/renard-modele.js','w').write(s);print(len(s)//1024,'Ko')
h=VV[0][tete>.8];qq=h[abs(h[:,0])<.8];print('profil',[(z_,round(float(qq[abs(qq[:,2]-z_)<2][:,1].max()),1),round(float(qq[abs(qq[:,2]-z_)<2][:,1].min()),1)) for z_ in range(40,86,4) if (abs(qq[:,2]-z_)<2).any()])
for z_ in(50,54,58,62):q=h[abs(h[:,2]-z_)<1.5];print(z_,[(y_,round(float(abs(q[abs(q[:,1]-y_)<1.2][:,0]).max()),1)) for y_ in range(52,72,3) if (abs(q[:,1]-y_)<1.2).any()])

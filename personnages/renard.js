// Le renard : même squelette animé, couleurs peintes d'après la position au repos.
// Réglages d'une tête ; chaque variante ne note que ce qui change.
window.TETE={mus:0,ep:0,larg:0,nez:0,stop:0,crane:0,haut:0,joue:0,taille:1,truffe:1,           // museau (long, épais, large, retroussé), front, crâne, joues
 oh:17,ol:1,oe:0,oi:0,oa:[1,1],                                                               // oreilles : hauteur, largeur, écart, inclinaison arrière, asymétrie
 ot:3,oxe:0,oy:0,oz:0,la:.80,hh:.55,hb:.45,pente:.18,iris:[.95,.62,.12],pr:.36,ir:.62,gx:0,gy:0,trait:.10, // oeil
 sourcil:0,sang:.25,slev:[0,0],sc:0,favoris:0,larme:0,coin:[.2,.2]};
window.creerRenard=(variante={})=>{
const H={...window.TETE,...variante},f1=v=>(+v).toFixed(3),S=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// Déformation de la tête au repos ; la peinture suit car elle lit la position d'origine
const former=(x,y,z,k=1)=>{const t=S(56,72,z),X=x*(1+H.larg*t)*(1+H.crane*S(57,64,y)*(1-t))*(1+H.joue*S(61,54,y)*(1-t)*S(36,45,z)),Z=z+Math.max(0,z-57)*H.mus;let Y=y>60?60+(y-60)*(1+H.haut*(1-t)):y;Y=54.5+(Y-54.5)*(1+H.ep*t)+H.nez*t*t*3-H.stop*3*Math.exp(-(((z-64.5)/5)**2))*S(54,59,y);
  const q=[X*H.taille,60+(Y-60)*H.taille,42+(Z-42)*H.taille];return[x+(q[0]-x)*k,y+(q[1]-y)*k,z+(q[2]-z)*k]};
const{T,lire,matiere}=Peinture,D=window.RENARD,E={clin:{value:0},joie:{value:0},coin:{value:new T.Vector2(...H.coin)},larme:{value:H.larme}},{min,max,random}=Math;
const os=D.bones.map(b=>{const o=new T.Bone();o.name=b.n;o.position.fromArray(b.t);o.quaternion.fromArray(b.r);return o});D.bones.forEach((b,i)=>b.p>=0&&os[b.p].add(os[i]));
const g=new T.BufferGeometry(),B=(a,k,n)=>new T.BufferAttribute(a,k,n),c100=s=>Float32Array.from(lire(s,Int16Array),v=>v/100);
g.setAttribute('position',B(c100(D.pos),3));g.setAttribute('base',B(c100(D.base),3));g.setAttribute('normal',B(Float32Array.from(lire(D.nor,Int8Array),v=>v/127),3));g.setAttribute('al',B(lire(D.al,Uint8Array),1,true));g.setAttribute('qu',B(lire(D.qu,Uint8Array),1,true));g.setAttribute('skinIndex',B(lire(D.si,Uint8Array),4));g.setAttribute('skinWeight',B(lire(D.sw,Uint8Array),4,true));g.setIndex(B(lire(D.ix,Uint16Array),1));
{const p=g.attributes.position,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array;for(let i=0;i<p.count;i++){let k=0;for(let j=0;j<4;j++)if(I[i*4+j]===6)k+=W[i*4+j]/255;if(k>.01)p.setXYZ(i,...former(p.getX(i),p.getY(i),p.getZ(i),k))}}
// Chevilles : [os, x, hauteur, avant-arrière]. Le bout de la jambe rentre en boule dans la patte
const CH=[[12,6.8,4.9,18.9],[9,-6.8,4.9,18.9],[19,6.95,4.6,-32.3],[23,-6.95,4.6,-32.3]];
{const p=g.attributes.position,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>6.4)continue;let k=0;for(let j=0;j<4;j++)if([9,12,18,19,22,23,8,11].includes(I[i*4+j]))k+=W[i*4+j]/255;if(k<.6)continue;const c=CH.find(c=>c[1]*x>0&&(c[3]>0)===(z>0)),t=S(6.4,3.2,y),d=1-.22*t;p.setXYZ(i,c[1]+(x-c[1])*d,Math.max(y,c[2]-1.4),c[3]+(z-c[3])*d)}}
const mat=matiere(`vec3 couleur(vec3 b,vec3 nb,float al,float qu){
  const vec3 pale=vec3(.745,.835,.825),brun=vec3(.20,.105,.075),noir=vec3(.115,.085,.09);float x=abs(b.x),bord=(n3(b*.42)-.5)*5.+(n3(b*1.5)-.5)*2.5,a=al<0.?.5:al;bool tete=b.z>38.&&b.y>47.5;
  vec3 c=mix(vec3(.945,.49,.075),vec3(.80,.40,.075),smoothstep(-8.,-44.,b.z+bord)*.75);
  c=mix(c,vec3(.985,.60,.17),step(.80,a)*.75);c=mix(c,vec3(.74,.34,.06),step(a,.16)*.75);if(a>.45&&a<.49&&!tete)c=vec3(1.,.76,.42);
  if(qu>.4){float q=dot(b-vec3(0.,63.,-40.),vec3(0.,-.683,-.730));c=mix(c,vec3(.60,.33,.09),smoothstep(12.,40.,q+bord)*.8);if(q+bord*1.3>47.)c=pale*(a<.3?.86:a>.8?1.10:1.);return c;}
  if(!tete){float p=smoothstep(47.,17.,b.y+bord*.8);c=mix(c,vec3(.52,.25,.075),smoothstep(0.,.45,p)*.85);c=mix(c,brun,smoothstep(.30,.80,p));c=mix(c,noir,smoothstep(.8,1.,p)*.7);
    float v=b.y+bord*.5-(b.z>6.?36.+max(0.,b.z-22.)*.95:35.5);if(b.z>35.&&b.y<50.&&x<11.)v=-1.;if(v<0.&&b.y>27.&&b.z>-26.&&(nb.y<-.30||b.z>35.||b.z>26.&&nb.z>.32&&x<9.))c=pale*(a<.3?.88:a>.75?1.1:1.);return c;}
  c=mix(c,vec3(.95,.70,.42),smoothstep(60.,70.,b.z)*.85);                                          // dessus du museau
  float li=b.y-(58.4-max(0.,b.z-52.)*.155)-min(b.z-49.,0.)*.55+bord*.28;if(li<0.)c=pale*(a<.3?.88:a>.75?1.1:1.);
  // Yeux fermés ou rieurs (ouverts, ce sont de vrais globes)
  vec3 n=normalize(vec3(.80,.30,.52)),u=normalize(vec3(.545,0.,-.838)),v=normalize(cross(n,u));v*=sign(v.y);vec3 r=vec3(x,b.yz)-vec3(6.0,62.2,58.0);vec2 p=vec2(dot(r,u),dot(r,v));
  if(al<0.&&b.z>50.&&abs(dot(r,n))<5.&&joie>.5&&abs(p.y-(1.1-p.x*p.x*.28))<.42&&abs(p.x)<2.6)c=noir;
  // Bouche : lèvre sombre qui s'affine vers la commissure
  float jo=max(joie,b.x>0.?coin.x:coin.y);
  if(larme>0.&&al<0.){vec2 q=vec2(b.z,b.y),A=vec2(59.6,60.9),D=vec2(67.,57.2)-A;float h=clamp(dot(q-A,D)/dot(D,D),0.,1.);if(length(q-A-D*h)<larme*(1.-h*.75)*(.8+bord*.06))c=noir*1.5;}
  float t=clamp((75.-b.z)/(14.+jo*3.),0.,1.),my=53.1-.75*sin(t*3.14)+t*t*(.3+jo*2.8),ep=mix(.52,.20,t);
  if(b.z>61.-jo*3.&&abs(b.y-my)<ep)c=noir;else if(b.z>60.&&b.y<my&&b.y>my-1.1*(1.-t))c*=.84;
  if(b.z>73.&&x<.24&&b.y>my&&b.y<55.5)c=noir;
  vec2 mo=vec2(b.z-68.,b.y-54.6);mo.x+=mo.y*.6;vec2 ce=fract(mo/vec2(1.9,1.15))-.5;if(al<0.&&abs(mo.x)<2.8&&abs(mo.y)<1.1&&x>1.2&&length(ce*vec2(1.9,1.15))<.20)c=noir*2.2; // base des moustaches
  return c;}`,Object.assign(E,{ond:{value:0},tps:{value:0}}),'uniform float clin,joie,larme,ond,tps;uniform vec2 coin;','{float m=min(6.,length(position-base))*ond;transformed+=vec3(sin(tps*7.+base.z*.16+base.y*.2)*.35,sin(tps*11.+base.z*.22)*.55,-.55-.45*sin(tps*11.+base.z*.22+1.))*m;}');   // le pelage ondule de la tête vers la queue
const m=new T.SkinnedMesh(g,mat),sk=new T.Skeleton(os,os.map((_,i)=>new T.Matrix4().fromArray(lire(D.ibm,Float32Array),i*16)));m.bind(sk,new T.Matrix4());m.frustumCulled=false;
const corps=new T.Group();corps.add(os[0],m);
// Pièces de la tête, posées dans le repère de repos puis accrochées à l'os de la tête
const inv=sk.boneInverses[6],V3=(x,y,z)=>new T.Vector3(x,y,z),piece=(g,coul,al=-1,u={},decl='')=>{const n=g.attributes.position.count,a=new Uint8Array(n).fill(al<0?0:al);g.setAttribute('base',g.attributes.position.clone());if(al!==-2){const p=g.attributes.position;for(let i=0;i<n;i++)p.setXYZ(i,...former(p.getX(i),p.getY(i),p.getZ(i)))}g.setAttribute('al',B(a,1,true));g.setAttribute('qu',B(new Uint8Array(n),1,true));const o=new T.Mesh(g,matiere('vec3 couleur(vec3 b,vec3 nb,float al,float qu){'+coul+'}',u,decl));const p=new T.Group();p.matrixAutoUpdate=false;p.matrix.copy(inv);p.add(o);os[6].add(p);return o};
const yeux=[];
for(const s of[-1,1]){
  // Oreille en cornet : dos noir, creux blanc
  const p=[],ix=[],uv=[],K=18,L=14;for(let i=0;i<=L;i++)for(let j=0;j<=K;j++){const t=i/L,u=j/K*2-1,w=5.1*H.ol*Math.pow(1-t,.72)*(1+.28*Math.sin(t*3.14))+.02,th=u*1.45,sx=Math.sin(th)*w,f=-Math.cos(th)*w*.78;const as=H.oa[s>0?0:1];p.push(s*(6.5+(3.2+H.oe)*t+sx*.94+f*.34),67+H.oh*as*t-Math.abs(u)*(1-t)*1.2,46.5-(3.2+H.oi)*t-sx*.34+f*.94);uv.push(u,t)}
  for(let i=0;i<L;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j;ix.push(a,a+1,a+K+1,a+1,a+K+2,a+K+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  const o=piece(g,`const vec3 noir=vec3(.105,.078,.085);bool dedans=${s<0?'!':''}gl_FrontFacing;float u=b.x,t=al;if(!dedans)return t<.10+n3(b*1.2)*.10?vec3(.80,.36,.06):noir;
    float br=n3(vec3(qu*22.,t*3.,2.)),e=abs(qu*2.-1.);if(e>.86-t*.12+(br-.5)*.16||t>.93)return noir;vec3 c=vec3(.985,.97,.925);if(br>.62)c=vec3(.90,.92,.90);if(e<.30*(1.-t)+(br-.5)*.25)c=vec3(.80,.83,.82);return c;`);
  o.geometry.setAttribute('al',B(Uint8Array.from(uv.filter((_,i)=>i%2),v=>1+v*254),1,true));o.geometry.setAttribute('qu',B(Uint8Array.from(uv.filter((_,i)=>i%2===0),v=>(v+1)*127.5),1,true));
  // Touffes à la base : blanches dans le creux, orange devant
  {const q=[],a=[],I=[];for(let k=0;k<11;k++){const bl=k<5,u=bl?(k-2)/2:(k-7.5)/2.5,h=(bl?8.5-Math.abs(u)*2.5:4.6-Math.abs(u)*.8)*(k%2?.8:1),X=6.5+u*(bl?2.6:5),Y=bl?68:67.4-Math.abs(u)*1.6,Z=(bl?45.6:47.2)-X*.30+1.8,w=bl?.9:1.5,n=q.length/3;q.push(s*(X-w),Y,Z,s*(X+w),Y,Z,s*(X+w*.8+u*.6),Y+h*.45,Z+.1,s*(X-w*.6+u*.6),Y+h*.5,Z+.1,s*(X+u*1.8),Y+h,Z-h*.28);a.push(...Array(5).fill(bl?200:60+k*7));I.push(n,n+1,n+2,n,n+2,n+3,n+3,n+2,n+4)}
   const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(q,3));e.setAttribute('normal',new T.Float32BufferAttribute(q.map((_,i)=>[s*.2,.5,.84][i%3]),3));e.setIndex(I);const m=piece(e,'return al>.7?vec3(.985,.97,.925):al>.40?vec3(.985,.60,.17):vec3(.945,.49,.075);');m.geometry.setAttribute('al',B(Uint8Array.from(a),1,true))}
  // Oeil : globe et paupières, dessinés dans le repère du regard
  {const P=former(4.75+H.oxe,62.1+H.oy,57.4+H.oz),R=H.ot,f=V3(s*.60,.20,.77).normalize(),u=V3(s*.79,0,-.61).normalize(),v=new T.Vector3().crossVectors(f,u).multiplyScalar(s<0?1:-1);if(v.y<0)v.negate();
   const vec=q=>`vec3(${f1(q.x)},${f1(q.y)},${f1(q.z)})`;
   const y=piece(new T.SphereGeometry(R,40,28),`vec3 d=normalize(b);vec2 p=vec2(dot(d,${vec(u)}),dot(d,${vec(v)}));float dv=dot(d,${vec(f)});vec3 peau=vec3(.945,.50,.085);if(dv<.05)return peau;
     float ax=${f1(H.la)},o=1.-clin,k=max(0.,1.-p.x*p.x/(ax*ax)),l=${f1(H.pente)}*p.x,hu=l+mix(-.12,${f1(H.hh)},o)*pow(k,.62),hb=l-mix(.16,${f1(H.hb)},o)*pow(k,.62),e=${f1(H.trait)};
     if(abs(p.x)>ax+e||p.y>hu+e*1.35||p.y<hb-e*.8)return p.y>hu+e*1.35&&p.y<hu+e*3.2&&abs(p.x)<ax*.8?peau*.86:peau;
     if(abs(p.x)>ax||p.y>hu||p.y<hb)return vec3(.10,.07,.075);
     vec2 g=p-vec2(${f1(-.12+H.gx*s)},${f1((H.hh-H.hb)*.5+H.gy)});float a=length(g);
     if(length(g-vec2(${f1(-.13*s)},.15))<.10)return vec3(1.);if(a<${f1(H.pr)})return vec3(.07,.045,.055);if(a<${f1(H.ir)}){vec3 i=vec3(${H.iris.map(f1).join()});return p.y>hu-.14?i*.62:i;}if(a<${f1(H.ir)}+.05&&${f1(H.ir)}>${f1(H.pr)}+.02)return vec3(.35,.17,.06);
     return p.y>hu-.16?vec3(.80,.80,.78):vec3(.985,.98,.95);`,-2,{clin:E.clin},'uniform float clin;');y.position.set(s*P[0],P[1],P[2]);yeux.push(y);
   // Sourcil : une touche de pinceau posée au-dessus
   if(H.sourcil){const q=[],I=[],n=9;for(let i=0;i<=n;i++){const t=i/n*2-1,la=H.sourcil*Math.pow(Math.max(0,1-Math.abs(t+.25)**2.2*.62),.8)*(i%2?1.12:.9),yy=1.02+H.slev[s>0?0:1]-t*t*.22*(1+H.sc)+t*H.sang,c=V3(0,0,0).addScaledVector(u,t*.95).addScaledVector(v,yy).addScaledVector(f,.62-.25*t*t);for(const e of[-1,1]){const w=c.clone().addScaledVector(v,e*la*.5).multiplyScalar(R);q.push(s*P[0]+w.x,P[1]+w.y,P[2]+w.z)}if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
     const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(q,3));e.setIndex(I);e.setAttribute('normal',new T.Float32BufferAttribute(q.map((_,i)=>[f.x,f.y,f.z][i%3]),3));yeux.push(piece(e,'return vec3(.13,.085,.085);',-2))}}
  // Favoris : grandes touffes de joue
  if(H.favoris){const q=[],a=[],I=[],nn=[];for(let k=0;k<8;k++){const h=k/7,o=former(8.6-h*1.8,61.5-h*11,47-h*1.5),L=H.favoris*(4.5+7*Math.sin((h*.8+.15)*3.14))*(k%2?.82:1),d=V3(s*(.86-h*.42),-.10-h*.82,-.42).normalize(),nm=V3(s*.45,.12,.88).normalize(),c=new T.Vector3().crossVectors(nm,d).normalize().multiplyScalar(1.75),O=V3(s*o[0],o[1],o[2]).addScaledVector(d,-1.5),n=q.length/3;for(const[l,w]of[[0,-1],[0,1],[.5,1.1],[.45,-.8],[1,.2]]){const w3=O.clone().addScaledVector(d,l*L).addScaledVector(c,w).addScaledVector(nm,(k%2)*.35-l*l*1.2);q.push(w3.x,w3.y,w3.z);nn.push(nm.x,nm.y,nm.z);a.push(h<.36?70+k*30:180+(k%3)*30)}I.push(n,n+1,n+2,n,n+2,n+3,n+3,n+2,n+4)}
    const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(q,3));e.setAttribute('normal',new T.Float32BufferAttribute(nn,3));e.setIndex(I);const m=piece(e,'return al>.68?vec3(.745,.835,.825)*(.72+al*.40):mix(vec3(.90,.44,.07),vec3(.985,.60,.17),al*1.4);',-2);m.geometry.setAttribute('al',B(Uint8Array.from(a),1,true))}
  // Moustaches
  for(let k=0;k<3;k++){const m=new T.Mesh(new T.ConeGeometry(.10,11-k,4).translate(0,5.5-k*.5,0),new T.MeshBasicMaterial({color:0x2a1d1c})),q=new T.Group();q.matrixAutoUpdate=false;q.matrix.copy(inv);m.position.set(...former(s*2.7,54.9-k*.7,68.6-k*.9));m.quaternion.setFromUnitVectors(V3(0,1,0),V3(s*.80,.10-k*.24,-.58).normalize());q.add(m);os[6].add(q)}
}
// Truffe : large en haut, pincée en bas, deux narines et un sillon
{const g=new T.SphereGeometry(1,36,26),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=y>0?1:1+y*.42;x*=2.35*l;z*=1.75*(y<0?1+y*.12:1);y=y>0?y*1.35:y*1.75;for(const s of[-1,1]){const d=Math.hypot((x-s*1.12)/.62,(y+.10)/.5);if(z>0&&d<1.5)z-=.42*Math.exp(-d*d*1.6)}if(z>0)z-=.22*Math.exp(-(x*x)/.05)*(y<.5?1:0);p.setXYZ(i,x,y,z)}g.computeVertexNormals();
const o=piece(g,`float x=abs(b.x);vec2 q=vec2(x-1.12,b.y+.10);q=mat2(.82,.57,-.57,.82)*q;if(b.z>.2&&length(q/vec2(.62,.34))<1.)return vec3(.02,.012,.015);if(b.z>.5&&x>1.2&&x<2.&&abs(b.y+.28+(x-1.2)*.1)<.13)return vec3(.02,.012,.015);if(b.z>.6&&x<.09&&b.y<.4)return vec3(.03,.02,.025);
  if(b.y>.62+n3(b*2.5)*.35&&b.z>-.4&&x<1.5)return vec3(.46,.44,.47);return vec3(.155,.118,.128);`,-2);const n=former(0,54.9,76.2);o.position.set(0,n[1]+.1,n[2]+.4*H.truffe);o.scale.setScalar(H.truffe)}
const mixer=new T.AnimationMixer(corps),act={},poids={Survey:1,Walk:0,Run:0};
for(const a of D.anim){act[a.n]=mixer.clipAction(new T.AnimationClip(a.n,-1,a.tr.map(k=>new(k.c==='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(D.bones[k.b].n+(k.c==='rotation'?'.quaternion':'.position'),lire(k.t,Float32Array),lire(k.v,Float32Array)))));act[a.n].play().setEffectiveWeight(poids[a.n])}
// Pattes : quatre doigts, griffes, coussinets. Posées, elles restent à plat ; quand le talon décolle, les doigts gardent le sol ; levées, elles pendent
const pattes=[];{const M=D.patte,G=new T.BufferGeometry();G.setAttribute('position',B(Float32Array.from(lire(M.pos,Int16Array),v=>v/500),3));G.setAttribute('base',G.attributes.position);G.setAttribute('normal',B(Float32Array.from(lire(M.nor,Int8Array),v=>v/127),3));G.setAttribute('qu',B(lire(M.qu,Uint8Array),1,true));G.setAttribute('al',B(new Uint8Array(G.attributes.position.count),1,true));G.setIndex(B(lire(M.ix,Uint16Array),1));
 const m=matiere(`vec3 couleur(vec3 b,vec3 nb,float al,float qu){const vec3 noir=vec3(.115,.085,.09);if(qu>.9)return vec3(.36,.31,.31);if(qu>.62)return mix(vec3(.40,.25,.25),vec3(.48,.31,.30),step(.5,n3(b*1.4)));
  float t=n3(vec3(b.x*2.2,b.y*1.1,b.z*.7)),d=smoothstep(2.6,6.4,b.z)*smoothstep(-.1,.7,nb.y);vec3 c=mix(noir,vec3(.165,.115,.115),step(.60,t));c=mix(c,vec3(.255,.185,.175),step(.42,d+(t-.5)*.5));return mix(c,vec3(.045,.03,.035),smoothstep(.16,.34,qu));}`);
 for(const c of CH){const o=new T.Mesh(G,m);o.scale.setScalar(c[3]>0?1.12:1.04);corps.add(o);pattes.push({o,b:os[c[0]],inv:sk.boneInverses[c[0]],r:V3(c[1],c[2],c[3]),h:c[2],z:null,p:0,vz:0})}}
const mA=new T.Matrix4(),mB=new T.Matrix4(),vA=new T.Vector3(),vB=new T.Vector3();
const poserPattes=dt=>{corps.updateMatrixWorld(true);mB.copy(corps.matrixWorld).invert();for(const q of pattes){mA.multiplyMatrices(mB,q.b.matrixWorld).multiply(q.inv);vA.copy(q.r).applyMatrix4(mA);vB.set(0,0,1).transformDirection(mA);const nat=Math.asin(max(-1,min(1,vB.y))),h=vA.y-q.o.scale.y*4.6;if(q.z===null)q.z=vA.z;const v=dt>0?(vA.z-q.z)/dt:0;q.z=vA.z;q.vz+=(v-q.vz)*min(1,dt*30);
  const pose=-min(1.0,max(0,h)/6.2),lev=max(-1.15,min(.30,nat-.12)),k=S(25,90,q.vz)*S(.4,2.2,h),but=pose+(lev-pose)*k;q.p+=(but-q.p)*(dt>0?1-Math.exp(-dt*28):1);q.o.position.copy(vA);if(h<0)q.o.position.y-=h;q.o.rotation.set(-q.p,Math.atan2(vB.x,vB.z)*.6,0,'YXZ')}};
let cl=2;const R={g:corps,pattes,poserPattes,E,os,jeter(){corps.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})},allure:'Survey',poids,maj(dt,fige){if(!fige)for(const k in poids){poids[k]+=((k===R.allure?1:0)-poids[k])*min(1,dt*6);act[k].setEffectiveWeight(poids[k])}act.Run.timeScale=.9;mixer.update(fige?0:dt);E.tps.value+=dt;E.ond.value=.04+poids.Walk*.10+poids.Run*.30;cl-=dt;if(cl<0)cl=2+random()*3;E.clin.value=cl<.13?1:0;poserPattes(dt);const ou=E.joie.value<.5;for(const y of yeux)y.visible=ou}};
return R};

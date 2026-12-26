// Le renard : même squelette animé, couleurs peintes d'après la position au repos.
window.creerRenard=()=>{
const{T,lire,matiere}=Peinture,D=window.RENARD,E={clin:{value:0},joie:{value:0}},{min,max,random}=Math;
const os=D.bones.map(b=>{const o=new T.Bone();o.name=b.n;o.position.fromArray(b.t);o.quaternion.fromArray(b.r);return o});D.bones.forEach((b,i)=>b.p>=0&&os[b.p].add(os[i]));
const g=new T.BufferGeometry(),B=(a,k,n)=>new T.BufferAttribute(a,k,n),c100=s=>Float32Array.from(lire(s,Int16Array),v=>v/100);
g.setAttribute('position',B(c100(D.pos),3));g.setAttribute('base',B(c100(D.base),3));g.setAttribute('normal',B(Float32Array.from(lire(D.nor,Int8Array),v=>v/127),3));g.setAttribute('al',B(lire(D.al,Uint8Array),1,true));g.setAttribute('qu',B(lire(D.qu,Uint8Array),1,true));g.setAttribute('skinIndex',B(lire(D.si,Uint8Array),4));g.setAttribute('skinWeight',B(lire(D.sw,Uint8Array),4,true));g.setIndex(B(lire(D.ix,Uint16Array),1));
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
  if(al<0.&&b.z>50.&&abs(dot(r,n))<5.&&max(clin,joie)>.5&&abs(p.y-(joie>.5?1.1-p.x*p.x*.28:-.7+p.x*p.x*.17))<.42&&abs(p.x)<2.6)c=noir;
  // Bouche : lèvre sombre qui s'affine vers la commissure
  float t=clamp((75.-b.z)/(14.+joie*3.),0.,1.),my=53.1-.75*sin(t*3.14)+t*t*(.5+joie*2.6),ep=mix(.52,.20,t);
  if(b.z>61.-joie*3.&&abs(b.y-my)<ep)c=noir;else if(b.z>60.&&b.y<my&&b.y>my-1.1*(1.-t))c*=.84;
  if(b.z>73.&&x<.24&&b.y>my&&b.y<55.5)c=noir;
  vec2 mo=vec2(b.z-68.,b.y-54.6);mo.x+=mo.y*.6;vec2 ce=fract(mo/vec2(1.9,1.15))-.5;if(al<0.&&abs(mo.x)<2.8&&abs(mo.y)<1.1&&x>1.2&&length(ce*vec2(1.9,1.15))<.20)c=noir*2.2; // base des moustaches
  return c;}`,E,'uniform float clin,joie;');
const m=new T.SkinnedMesh(g,mat),sk=new T.Skeleton(os,os.map((_,i)=>new T.Matrix4().fromArray(lire(D.ibm,Float32Array),i*16)));m.bind(sk,new T.Matrix4());m.frustumCulled=false;
const corps=new T.Group();corps.add(os[0],m);
// Pièces de la tête, posées dans le repère de repos puis accrochées à l'os de la tête
const inv=sk.boneInverses[6],V3=(x,y,z)=>new T.Vector3(x,y,z),piece=(g,coul,al=-1)=>{const n=g.attributes.position.count,a=new Uint8Array(n).fill(al<0?0:al);g.setAttribute('base',g.attributes.position.clone());g.setAttribute('al',B(a,1,true));g.setAttribute('qu',B(new Uint8Array(n),1,true));const o=new T.Mesh(g,matiere('vec3 couleur(vec3 b,vec3 nb,float al,float qu){'+coul+'}'));const p=new T.Group();p.matrixAutoUpdate=false;p.matrix.copy(inv);p.add(o);os[6].add(p);return o};
const yeux=[];
for(const s of[-1,1]){
  // Oreille en cornet : dos noir, creux blanc
  const p=[],ix=[],uv=[],K=18,L=14;for(let i=0;i<=L;i++)for(let j=0;j<=K;j++){const t=i/L,u=j/K*2-1,w=5.1*Math.pow(1-t,.72)*(1+.28*Math.sin(t*3.14))+.02,th=u*1.45,sx=Math.sin(th)*w,f=-Math.cos(th)*w*.78;p.push(s*(6.5+3.2*t+sx*.94+f*.34),67+17*t-Math.abs(u)*(1-t)*1.2,46.5-3.2*t-sx*.34+f*.94);uv.push(u,t)}
  for(let i=0;i<L;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j;ix.push(a,a+1,a+K+1,a+1,a+K+2,a+K+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  const o=piece(g,`const vec3 noir=vec3(.105,.078,.085);bool dedans=${s<0?'!':''}gl_FrontFacing;float u=b.x,t=al;if(!dedans)return t<.10+n3(b*1.2)*.10?vec3(.80,.36,.06):noir;
    float br=n3(vec3(qu*22.,t*3.,2.)),e=abs(qu*2.-1.);if(e>.86-t*.12+(br-.5)*.16||t>.93)return noir;vec3 c=vec3(.985,.97,.925);if(br>.62)c=vec3(.90,.92,.90);if(e<.30*(1.-t)+(br-.5)*.25)c=vec3(.80,.83,.82);return c;`);
  o.geometry.setAttribute('al',B(Uint8Array.from(uv.filter((_,i)=>i%2),v=>1+v*254),1,true));o.geometry.setAttribute('qu',B(Uint8Array.from(uv.filter((_,i)=>i%2===0),v=>(v+1)*127.5),1,true));
  // Touffes à la base : blanches dans le creux, orange devant
  {const q=[],a=[],I=[];for(let k=0;k<11;k++){const bl=k<5,u=bl?(k-2)/2:(k-7.5)/2.5,h=(bl?8.5-Math.abs(u)*2.5:4.6-Math.abs(u)*.8)*(k%2?.8:1),X=6.5+u*(bl?2.6:5),Y=bl?68:67.4-Math.abs(u)*1.6,Z=(bl?45.6:47.2)-X*.30+1.8,w=bl?.9:1.5,n=q.length/3;q.push(s*(X-w),Y,Z,s*(X+w),Y,Z,s*(X+w*.8+u*.6),Y+h*.45,Z+.1,s*(X-w*.6+u*.6),Y+h*.5,Z+.1,s*(X+u*1.8),Y+h,Z-h*.28);a.push(...Array(5).fill(bl?200:60+k*7));I.push(n,n+1,n+2,n,n+2,n+3,n+3,n+2,n+4)}
   const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(q,3));e.setAttribute('normal',new T.Float32BufferAttribute(q.map((_,i)=>[s*.2,.5,.84][i%3]),3));e.setIndex(I);const m=piece(e,'return al>.7?vec3(.985,.97,.925):al>.40?vec3(.985,.60,.17):vec3(.945,.49,.075);');m.geometry.setAttribute('al',B(Uint8Array.from(a),1,true))}
  // Globe oculaire rond
  const y=piece(new T.SphereGeometry(2.3,28,20),`vec3 d=normalize(b);float a=acos(clamp(dot(d,normalize(vec3(${(s*.44).toFixed(2)},.10,.86))),-1.,1.));vec3 q=normalize(d-vec3(${(s*.44-.20).toFixed(2)},.36,.80));
    if(length(d-normalize(vec3(${(s*.44-.17).toFixed(2)},.40,.84)))<.20)return vec3(1.);if(a<.78)return vec3(.075,.05,.06);return vec3(.985,.98,.95);`);y.position.set(s*4.95,62.1,57.5);yeux.push(y);
  // Moustaches
  for(let k=0;k<3;k++){const m=new T.Mesh(new T.ConeGeometry(.10,11-k,4).translate(0,5.5-k*.5,0),new T.MeshBasicMaterial({color:0x2a1d1c})),q=new T.Group();q.matrixAutoUpdate=false;q.matrix.copy(inv);m.position.set(s*2.7,54.9-k*.7,68.6-k*.9);m.quaternion.setFromUnitVectors(V3(0,1,0),V3(s*.80,.10-k*.24,-.58).normalize());q.add(m);os[6].add(q)}
}
// Truffe : large en haut, pincée en bas, deux narines et un sillon
{const g=new T.SphereGeometry(1,36,26),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=y>0?1:1+y*.42;x*=2.35*l;z*=1.75*(y<0?1+y*.12:1);y=y>0?y*1.35:y*1.75;for(const s of[-1,1]){const d=Math.hypot((x-s*1.12)/.62,(y+.10)/.5);if(z>0&&d<1.5)z-=.42*Math.exp(-d*d*1.6)}if(z>0)z-=.22*Math.exp(-(x*x)/.05)*(y<.5?1:0);p.setXYZ(i,x,y,z)}g.computeVertexNormals();
const o=piece(g,`float x=abs(b.x);vec2 q=vec2(x-1.12,b.y+.10);q=mat2(.82,.57,-.57,.82)*q;if(b.z>.2&&length(q/vec2(.62,.34))<1.)return vec3(.02,.012,.015);if(b.z>.5&&x>1.2&&x<2.&&abs(b.y+.28+(x-1.2)*.1)<.13)return vec3(.02,.012,.015);if(b.z>.6&&x<.09&&b.y<.4)return vec3(.03,.02,.025);
  if(b.y>.62+n3(b*2.5)*.35&&b.z>-.4&&x<1.5)return vec3(.46,.44,.47);return vec3(.155,.118,.128);`);o.position.set(0,55.0,76.6)}
const mixer=new T.AnimationMixer(corps),act={},poids={Survey:1,Walk:0,Run:0};
for(const a of D.anim){act[a.n]=mixer.clipAction(new T.AnimationClip(a.n,-1,a.tr.map(k=>new(k.c==='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(D.bones[k.b].n+(k.c==='rotation'?'.quaternion':'.position'),lire(k.t,Float32Array),lire(k.v,Float32Array)))));act[a.n].play().setEffectiveWeight(poids[a.n])}
let cl=2;const R={g:corps,E,allure:'Survey',maj(dt){for(const k in poids){poids[k]+=((k===R.allure?1:0)-poids[k])*min(1,dt*6);act[k].setEffectiveWeight(poids[k])}act.Run.timeScale=.9;mixer.update(dt);cl-=dt;if(cl<0)cl=2+random()*3;E.clin.value=cl<.13?1:0;const ou=E.clin.value+E.joie.value<.5;for(const y of yeux)y.visible=ou}};
return R};

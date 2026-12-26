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
  if(b.y>69.8+max(0.,6.5-x)*1.9+bord*.22){if(nb.z>.18){c=pale*1.05;if(b.y<78.&&abs(x-7.6)<1.7-(b.y-70.)*.16+bord*.15)c=pale*.72;}else if(b.y>72.+bord*.4)c=noir;}
  // Oeil : petit rond simple
  vec3 n=normalize(vec3(.80,.30,.52)),u=normalize(vec3(.545,0.,-.838)),v=normalize(cross(n,u));v*=sign(v.y);vec3 r=vec3(x,b.yz)-vec3(6.0,62.2,58.0);vec2 p=vec2(dot(r,u),dot(r,v));
  if(al<0.&&b.z>50.&&abs(dot(r,n))<5.){float ou=max(clin,joie);
    if(ou<.5){if(length(p*vec2(.92,1.))<2.05&&p.y<1.75-p.x*p.x*.13)c=vec3(.97,.98,.95);if(length(p-vec2(-.30,-.15))<1.42)c=vec3(.07,.05,.06);if(length(p-vec2(-.80,.42))<.40)c=vec3(1.);if(abs(p.y-1.75+p.x*p.x*.13)<.42&&abs(p.x)<2.3)c=noir;}
    else if(abs(p.y-(joie>.5?1.1-p.x*p.x*.32:-.9+p.x*p.x*.2))<.40&&abs(p.x)<2.4)c=noir;}
  float my=52.6+joie*pow(max(0.,69.-b.z),2.)*.030;if(b.z>63.-joie*4.&&b.z<74.5&&abs(b.y-my)<.30&&x>1.)c=noir*1.6; // bouche
  return c;}`,E,'uniform float clin,joie;');
const m=new T.SkinnedMesh(g,mat),sk=new T.Skeleton(os,os.map((_,i)=>new T.Matrix4().fromArray(lire(D.ibm,Float32Array),i*16)));m.bind(sk,new T.Matrix4());m.frustumCulled=false;
const corps=new T.Group();corps.add(os[0],m);
const nez=new T.Mesh(new T.SphereGeometry(1.75,20,14).scale(1.1,.85,1),new T.MeshBasicMaterial({color:0x1c1418}));nez.position.fromArray(D.nez).add(new T.Vector3(0,.7,-.1)).applyMatrix4(sk.boneInverses[6]);os[6].add(nez);const br=new T.Mesh(new T.SphereGeometry(.45,10,8),new T.MeshBasicMaterial({color:0xb9c6c8}));br.position.set(.5,.95,1.05);nez.add(br);nez.quaternion.setFromRotationMatrix(sk.boneInverses[6]);
const mixer=new T.AnimationMixer(corps),act={},poids={Survey:1,Walk:0,Run:0};
for(const a of D.anim){act[a.n]=mixer.clipAction(new T.AnimationClip(a.n,-1,a.tr.map(k=>new(k.c==='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(D.bones[k.b].n+(k.c==='rotation'?'.quaternion':'.position'),lire(k.t,Float32Array),lire(k.v,Float32Array)))));act[a.n].play().setEffectiveWeight(poids[a.n])}
let cl=2;const R={g:corps,E,allure:'Survey',maj(dt){for(const k in poids){poids[k]+=((k===R.allure?1:0)-poids[k])*min(1,dt*6);act[k].setEffectiveWeight(poids[k])}act.Run.timeScale=.9;mixer.update(dt);cl-=dt;if(cl<0)cl=2+random()*3;E.clin.value=cl<.13?1:0}};
return R};

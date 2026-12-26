// Rendu cel shading (aplats + contour encré) et personnages : le renard et Pépin.
window.Perso=(()=>{
const T=THREE,{sin,cos,PI,max,min,abs}=Math;
const lire=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const paliers=new T.DataTexture(new Uint8Array([96,96,186,255]),4,1,T.RedFormat);paliers.minFilter=paliers.magFilter=T.NearestFilter;paliers.needsUpdate=true;
const U={temps:{value:0},vent:{value:1},rebord:{value:new T.Color('#ffe9b8')}};
const BRUIT=`float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}\n`;
// Matière en aplats. peint = GLSL qui modifie « c » ; b/nb = position/normale au repos, w = position dans le monde.
const toon=(couleur,{peint='',vertex='',decl='',uniforms={},rebord=.35,...o}={})=>{const m=new T.MeshToonMaterial({color:couleur,gradientMap:paliers,...o});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,uniforms);
    s.vertexShader='varying vec3 vB,vNB,vW;uniform float temps,vent;'+decl+BRUIT+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvB=position;vNB=normal;${vertex}`).replace('#include <project_vertex>',`#include <project_vertex>\n{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vW=(modelMatrix*q).xyz;}`);
    s.fragmentShader='varying vec3 vB,vNB,vW;uniform float temps;uniform vec3 rebord;'+decl+BRUIT+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n{vec3 c=diffuseColor.rgb,b=vB,nb=vNB,w=vW;${peint}\ndiffuseColor.rgb=c;}`)
      .replace('#include <opaque_fragment>',`{float r=1.-abs(dot(normalize(vViewPosition),normal));outgoingLight+=diffuseColor.rgb*rebord*step(.66,r*(.55+.45*normal.y))*${rebord.toFixed(2)};}\n#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>peint+vertex+decl+rebord;return m};
// Contour : la même forme, gonflée et retournée
const encre=(ep,couleur=0x2a1512,{vertex='',decl=''}={})=>{const m=new T.MeshBasicMaterial({color:couleur,side:T.BackSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float temps,vent;'+decl+BRUIT+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${ep.toFixed(4)};${vertex}`)};m.customProgramCacheKey=()=>'encre'+ep+vertex;return m};
const cerner=(m,ep,c)=>{const o=new T.Mesh(m.geometry,encre(ep,c));m.add(o);m.castShadow=true;return m};
const geo=(d,k=1)=>{const g=new T.BufferGeometry();let p=k===1?lire(d.pos,Float32Array):Float32Array.from(lire(d.pos,Int16Array),v=>v*k);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(lire(d.nor,Int8Array),v=>v/127),3));g.setIndex(new T.BufferAttribute(lire(d.ix,Uint16Array),1));return g};

/* ---------- Le renard ---------- */
function renard(){
  const D=window.RENARD3D,E={clin:{value:0},joie:{value:0},oeil:{value:new T.Vector2()},lueur:{value:1}};
  const os=D.bones.map(b=>{const o=new T.Bone();o.name=b.n;o.position.fromArray(b.t);o.quaternion.fromArray(b.r);return o});D.bones.forEach((b,i)=>b.p>=0&&os[b.p].add(os[i]));
  const g=geo(D);g.setAttribute('skinIndex',new T.BufferAttribute(lire(D.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(lire(D.sw,Uint8Array),4,true));
  const im=lire(D.ibm,Float32Array),sk=new T.Skeleton(os,os.map((_,i)=>new T.Matrix4().fromArray(im,i*16)));
  const mat=toon(0xe8762c,{decl:'uniform float clin,joie,lueur;uniform vec2 oeil;',uniforms:E,peint:`
    vec3 blanc=vec3(1.,.93,.80),noir=vec3(.085,.045,.045);float x=abs(b.x),dent=abs(fract(b.y*.16+b.x*.05)-.5)*5.,dz=abs(fract((b.z+x)*.17)-.5)*5.;
    c=mix(c,c*vec3(.84,.70,.62),step(66.+dz*.5,b.y)*step(b.z,40.)*step(-46.,b.z));                                   // dos plus sombre
    float ligne=b.y-(56.6+1.6*sin(clamp((b.z-44.)/26.,0.,1.)*3.14))-min(b.z-43.,0.)*1.15;
    if(b.z>19.&&b.y>30.&&ligne<dz*.55-1.)c=blanc;
    if(b.y<40.&&x<6.5&&abs(b.z+4.)<26.&&nb.y<-.35)c=blanc;
    if(b.y<21.+dent*1.5&&b.z>-61.)c=noir*1.5;
    float q=dot(b-vec3(0.,63.,-40.),vec3(0.,-.683,-.730));if(b.z<-55.&&q>41.+dent*1.7)c=blanc;
    if(b.y>69.5+max(0.,7.-x)*3.&&b.z>38.){if(nb.z>.25){float e=smoothstep(70.,82.,b.y);c=mix(blanc,vec3(.42,.20,.17),step(.2,1.-abs(x-(8.6+e*2.))*.42-e*.55));}if(nb.z<.12&&b.y>73.+dent*.3)c=noir;}
    // Oeil peint sur la joue : suit la forme du crâne, reste net de près
    vec3 n=normalize(vec3(.66,.34,.67)),u=normalize(vec3(.71,0.,-.70)),v=cross(n,u)*-1.;v*=sign(v.y);vec3 r=vec3(x,b.yz)-vec3(6.9,63.4,57.6);vec2 p=vec2(dot(r,u),dot(r,v));
    if(b.z>48.&&abs(dot(r,n))<6.){p.y-=p.x*.30;float tx=clamp(p.x/3.5,-1.,1.),ar=1.-tx*tx,ht=2.35*ar,bs=-1.75*ar;bool dedans=abs(p.x)<3.5&&p.y<ht&&p.y>bs;
      float ferme=step(.5,max(clin,joie));
      if(ferme<.5){if(abs(p.x)<4.3&&p.y<ht+.75+.25*tx&&p.y>bs-.42)c=noir;if(length((p-vec2(-4.1,-1.3))*vec2(.55,1.)*mat2(.8,.6,-.6,.8))<.62)c=noir;
        if(dedans){c=vec3(1.,.70,.18);vec2 g=p-vec2(-.1,.25)-oeil*vec2(sign(b.x),1.)*.5;if(length(g)>2.1)c=vec3(.80,.38,.08);if(length(g*vec2(1.10,.92))<1.62)c=vec3(.05,.02,.03);if(p.y>ht-.55)c*=.45;c*=lueur;if(length(g-vec2(.65*sign(b.x),.72))<.62)c=vec3(1.);if(length(g-vec2(-.7*sign(b.x),-.75))<.30)c=vec3(1.,.9,.7);}}
      else{float a=p.y-(joie>clin?1.3-p.x*p.x*.23:-1.2+p.x*p.x*.16);if(abs(a)<.72-abs(p.x)*.09&&abs(p.x)<3.6)c=noir;}}
    // Bouche
    float my=51.6+joie*max(0.,64.-b.z)*max(0.,64.-b.z)*.030+.05*(70.-b.z);if(b.z>56.-joie*3.&&b.z<68.&&abs(b.y-my)<.42&&x>1.8)c=noir;`});
  const m=new T.SkinnedMesh(g,mat),o=new T.SkinnedMesh(g,encre(.62));for(const q of[m,o]){q.bind(sk,new T.Matrix4());q.frustumCulled=false}m.castShadow=true;m.receiveShadow=true;
  const corps=new T.Group();corps.add(os[0],m,o);
  const tete=os[6],inv=new T.Matrix4().fromArray(im,6*16),nez=cerner(new T.Mesh(new T.SphereGeometry(1.9,14,10),toon(0x1d1216)),.45);nez.scale.set(1.15,.85,.9);nez.position.set(0,55.4,71.6).applyMatrix4(inv);tete.add(nez);
  const mixer=new T.AnimationMixer(corps),act={};D.anim.forEach(a=>{const c=new T.AnimationClip(a.n,-1,a.tr.map(k=>new(k.c==='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(D.bones[k.b].n+(k.c==='rotation'?'.quaternion':'.position'),lire(k.t,Float32Array),lire(k.v,Float32Array))));act[a.n]=mixer.clipAction(c);act[a.n].play().setEffectiveWeight(0)});act.Survey.setEffectiveWeight(1);
  corps.scale.setScalar(.075);const g3=new T.Group();g3.add(corps);
  const R={g:g3,corps,os,mixer,act,E,poids:{Survey:1,Walk:0,Run:0},nom:'Survey',vise:null,lacet:0,tangage:0,clinT:2,bas:0,
    jouer(n){R.nom=n},
    maj(dt,vit=1){for(const k in R.poids){R.poids[k]+=((k===R.nom?1:0)-R.poids[k])*min(1,dt*7);act[k].setEffectiveWeight(R.poids[k])}act.Walk.timeScale=vit;act.Run.timeScale=vit;mixer.update(dt);
      // Regard : cou et tête tournent vers la cible
      g3.updateMatrixWorld(true);const hp=new T.Vector3().setFromMatrixPosition(tete.matrixWorld);let ly=0,lp=0;if(R.vise){const d=R.vise.clone().sub(hp),av=new T.Vector3(0,0,1).applyQuaternion(g3.getWorldQuaternion(new T.Quaternion()));ly=Math.atan2(d.x,d.z)-Math.atan2(av.x,av.z);ly=Math.atan2(sin(ly),cos(ly));ly=abs(ly)>2.75?0:max(-1.75,min(1.75,ly));lp=max(-.5,min(.75,Math.atan2(-d.y,Math.hypot(d.x,d.z))-.12))}
      R.lacet+=(ly-R.lacet)*min(1,dt*4);R.tangage+=(lp-R.tangage)*min(1,dt*4);
      const haut=new T.Vector3(0,1,0),cote=new T.Vector3(1,0,0).applyQuaternion(g3.getWorldQuaternion(new T.Quaternion())).applyAxisAngle(haut,R.lacet);
      for(const[i,k]of[[4,.3],[5,.35],[6,.35]]){const pq=os[i].parent.getWorldQuaternion(new T.Quaternion()),dq=new T.Quaternion().setFromAxisAngle(haut,R.lacet*k).premultiply(new T.Quaternion().setFromAxisAngle(cote,R.tangage*k));os[i].quaternion.premultiply(pq.clone().invert().multiply(dq).multiply(pq));os[i].updateMatrixWorld(true)}
      R.clinT-=dt;if(R.clinT<0)R.clinT=2+Math.random()*3;E.clin.value=R.clinT<.13?1:0}};
  return R}

/* ---------- Pépin ---------- */
function souris(){
  const S=window.SOURIS3D,G=n=>geo(S[n],1e-4),poil=0x9c8a86,g=new T.Group(),c=new T.Group();g.add(c);
  const corps=cerner(new T.Mesh(G('corps'),toon(poil,{peint:'vec3 k=vec3(1.,.92,.80);if(b.z>0.&&length(vec2(b.x/.165,(b.y-.33)/.235))<1.+.05*sin(b.x*60.))c=k;'})),.017);c.add(corps);
  const t=new T.Group();t.position.set(0,.80,.01);c.add(t);
  t.add(cerner(new T.Mesh(G('tete'),toon(poil,{decl:'uniform float clinS;',uniforms:{clinS:(souris.clin={value:0})},peint:`vec3 k=vec3(1.,.92,.80);float x=abs(b.x);if(b.y<-.045+x*.12-max(0.,.12-b.z)*.35&&b.z>.02)c=k;
     vec2 o=(vec2(x,b.y)-vec2(.305,.25))/vec2(.158,.178);if(length(o)<1.&&b.z>-.09&&nb.z>.05)c=vec3(.95,.62,.58);if(length(o)<1.&&b.z>-.09&&nb.z>.05&&o.y<-.35+.2*sin(o.x*9.))c=vec3(.80,.44,.44);
     vec2 e=(vec2(x,b.y)-vec2(.125,.055))/vec2(.056,.074);if(b.z>.1){if(clinS<.5){if(length(e)<1.)c=vec3(.10,.05,.06);if(length(e-vec2(-.28*sign(b.x)*-1.,.40))<.34)c=vec3(1.);if(length(e-vec2(.32*sign(b.x)*-1.,-.45))<.17)c=vec3(1.);}else if(abs(e.y+.1-e.x*e.x*.45)<.15&&abs(e.x)<1.1)c=vec3(.10,.05,.06);
       if(length((vec2(x,b.y)-vec2(.205,-.055))/vec2(.05,.032))<1.)c=vec3(1.,.66,.60);float m=abs(b.y+.118-x*x*3.2);if(m<.0085&&x<.085)c=vec3(.25,.10,.10);}`})),.017));
  const nez=cerner(new T.Mesh(new T.SphereGeometry(.043,12,9),toon(0xe07a78)),.011);nez.position.set(0,-.045,.40);t.add(nez);
  for(const s of[-1,1])for(let k=0;k<3;k++){const w=new T.Mesh(new T.CylinderGeometry(.0028,.005,.3,4).translate(0,.15,0),new T.MeshBasicMaterial({color:0x2a1512}));w.position.set(s*.09,-.075-k*.012,.29);w.rotation.set(.1,0,-s*(1.35+k*.2));t.add(w)}
  const ch=cerner(new T.Mesh(G('chapeau'),toon(0x8a5528,{peint:'c*=.82+.36*step(.0,cos(atan(b.x,b.z)*11.+floor(b.y/.045)*.2856)*cos(b.y*139.6));if(b.y<.012)c=vec3(.93,.70,.38);'})),.016);ch.position.set(0,.165,-.03);ch.rotation.x=-.12;t.add(ch);
  const bleu=0x2489a8,ech=cerner(new T.Mesh(new T.TorusGeometry(.15,.062,9,22),toon(bleu,{peint:'if(fract(atan(b.x,b.y)*2.2)<.28)c=vec3(1.,.90,.66);'})),.015);ech.position.y=.60;ech.rotation.x=PI/2+.08;ech.scale.set(1,1.02,1);c.add(ech);
  const pan=[];let par=c;for(let i=0;i<4;i++){const j=new T.Group();j.position.set(i?0:-.11,i?-.115:.60,i?0:-.13);const b=cerner(new T.Mesh(new T.BoxGeometry(.13,.125,.03,1,1,1).translate(0,-.06,0),toon(i===2?0xffe6a8:bleu)),.012);j.add(b);par.add(j);par=j;pan.push(j)}
  const bras=[-1,1].map(s=>{const j=new T.Group();j.position.set(s*.185,.50,.03);j.rotation.order='ZXY';j.add(cerner(new T.Mesh(G('bras'),toon(poil,{peint:'if(b.y<-.185)c=vec3(.97,.70,.64);'})),.012));c.add(j);return j});
  const pieds=[-1,1].map(s=>{const j=new T.Group();j.position.set(s*.125,0,0);j.add(cerner(new T.Mesh(G('pied'),toon(poil,{peint:'if(b.y<.085)c=vec3(.97,.70,.64);'})),.012));g.add(j);return j});
  const queue=[];par=c;for(let i=0;i<9;i++){const j=new T.Group();j.position.set(0,i?0:.17,i?-.115:-.24);const m=new T.Mesh(new T.CapsuleGeometry(.036-i*.0032,.11,3,8).rotateX(PI/2).translate(0,0,-.057),toon(0xe59a90));cerner(m,.010);j.add(m);par.add(j);par=j;queue.push(j)}
  g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
  const P={g,c,t,sac:null,ph:0,clinT:3,assis:0,
    maj(dt,v,sol,vy=0){const T0=U.temps.value;P.ph+=v*dt*2.5;const k=min(1,v/4),f=P.ph;
      c.position.y=sol?abs(sin(f))*.09*k+sin(T0*2.6)*.006*(1-k):0;c.rotation.x=k*.20+(sol?0:-.12);c.rotation.z=sin(f)*.05*k;c.rotation.y=sin(f)*.10*k;c.scale.set(1,1+(sol?0:max(-.08,min(.12,vy*.012))),1);
      t.rotation.x=-k*.12+(sol?0:vy>0?-.18:.16);t.rotation.z=-sin(f)*.05*k+sin(T0*.7)*.05*(1-k);
      pieds.forEach((p,i)=>{const a=f+i*PI;if(P.assis){p.position.set((i?1:-1)*.2,.10,.16);p.rotation.set(-.25,0,0)}else if(sol){p.position.set((i?1:-1)*.125,max(0,cos(a))*.17*k,sin(a)*.24*k);p.rotation.set(max(0,-sin(a))*.6*k,0,0)}else{p.position.set((i?1:-1)*.135,.05,i?.10:-.12);p.rotation.set(i?-.3:.7,0,0)}});
      bras.forEach((b,i)=>{const s=i?1:-1;b.rotation.set(P.assis?-1.2:sol?-sin(f+i*PI)*.95*k-.12:-1.0,0,s*(P.assis?.1:sol?.32+.1*k:1.5))});
      queue.forEach((q,i)=>{q.rotation.y=sin(T0*2.4-i*.55)*.13+sin(f-i*.5)*.10*k;q.rotation.x=i?(i<4?-.10:.13)*-1+(sol?0:.05):.42});
      pan.forEach((q,i)=>{q.rotation.x=(i?.12:.35)+k*(i?.18:.65)+sin(T0*5-i*.9)*(.06+.12*k)+(sol?0:.2)});
      P.clinT-=dt;if(P.clinT<0)P.clinT=1.6+Math.random()*3;souris.clin.value=P.clinT<.12?1:0}};
  return P}
return{T,U,BRUIT,toon,encre,cerner,paliers,renard,souris}})();

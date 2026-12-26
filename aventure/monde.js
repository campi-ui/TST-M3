// Le décor : une vallée qui suit un sentier sinueux, du matin jusqu'à l'aube suivante. On avance vers -z.
window.Monde=(()=>{
const T=THREE,{sin,cos,PI,max,min,abs,hypot}=Math,{toon,encre,cerner,U,BRUIT}=Perso;
let gr=4242;const R=()=>{gr=gr*16807%2147483647;return gr/2147483647},E=(a,b)=>a+(b-a)*R(),C=l=>l[R()*l.length|0];
const S=(a,b,v)=>{v=max(0,min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const FIN=-590,EAU=-1.15,RIV=[-93,-127],HIB=[-136,-203],MONTE=-210,ARRET=-548;
const X=z=>S(-6,-45,z)*(9*sin(z*.021)+4*sin(z*.047))*(1-.0*z);
const riv=z=>S(-89.8,-94.2,z)*(1-S(-126,-130.5,z));
const H=(x,z)=>{const d=x-X(z),r=riv(z);let h=1.1*sin(z*.05)*S(-15,-40,z)+.35*sin(x*.31+z*.17)*S(4,10,abs(d));h+=S(8,20,abs(d))*7*(1-.75*r)*(1-.85*S(-540,-575,z));h=h*(1-r)+(-3.4+S(9,26,abs(d))*3)*r;return h+S(-505,-572,z)*17-S(-590,-625,z)*26};
const scene=new T.Scene();scene.fog=new T.Fog(0,26,105);
// Sol peint : herbe et terre en aplats, à bords festonnés
const XG='float smo(float a,float b,float v){v=clamp((v-a)/(b-a),0.,1.);return v*v*(3.-2.*v);}float XX(float z){return smo(-6.,-45.,z)*(9.*sin(z*.021)+4.*sin(z*.047));}';
const PAS=1.5,cols=[-46,-36,-28,-22,-18,-15,-12.5,-10.5,-9,-7.5,-6,-4.5,-3,-1.5,0,1.5,3,4.5,6,7.5,9,10.5,12.5,15,18,22,28,36,46],chunks=[];
const matSol=toon(0xffffff,{decl:XG,rebord:.0,peint:`float d=abs(w.x-XX(w.z)),n=bruit(w.xz*.55)*1.2+bruit(w.xz*2.3)*.35,g=bruit(w.xz*.16+7.),nuit=0.;
  vec3 h1=vec3(.36,.56,.20),h2=vec3(.47,.66,.24),h3=vec3(.25,.44,.20);c=g>.56?h2:h1;if(bruit(w.xz*.33+31.)>.68)c=h3;
  float sent=2.6+n;sent-=smo(548.,566.,-w.z)*9.;if(d<sent)c=vec3(.66,.47,.27);if(d<sent-.75)c=vec3(.78,.59,.36);if(abs(d-sent)<.07)c=vec3(.30,.22,.12);
  if(d<sent-.9&&bruit(w.xz*3.1)>.80)c=vec3(.68,.49,.29);
  if(w.y<-.55+bruit(w.xz*.8)*.4&&w.z<-80.&&w.z>-140.)c=vec3(.78,.66,.42);if(w.y<-1.35)c=vec3(.34,.50,.44);
  float br=bruit(vec2(w.x*7.,w.z*2.2));if(d>sent+.2&&br>.86)c*=.80;`});
for(let z0=36;z0>-650;z0-=60){const g=new T.BufferGeometry(),p=[],n=[],ix=[],L=Math.round(60/PAS);for(let i=0;i<=L;i++)for(const c of cols){const z=z0-i*PAS,x=X(z)+c,e=.4;p.push(x,H(x,z),z);const v=new T.Vector3(H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)).normalize();n.push(v.x,v.y,v.z)}
  const K=cols.length;for(let i=0;i<L;i++)for(let j=0;j<K-1;j++){const a=i*K+j;ix.push(a,a+1,a+K,a+1,a+K+1,a+K)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);const m=new T.Mesh(g,matSol);m.receiveShadow=true;scene.add(m);chunks.push({z0,z1:z0-60,objs:[m]})}
const chunkDe=z=>chunks.find(c=>z<=c.z0&&z>c.z1)||chunks[chunks.length-1];

/* ---------- Modèles ---------- */
const col=(g,c)=>{const k=new T.Color(),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){k.set(typeof c==='function'?c(g.attributes.position.getX(i),g.attributes.position.getY(i),g.attributes.position.getZ(i)):c);k.toArray(a,i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const fus=l=>{const g=new T.BufferGeometry(),ix=[];let o=0;for(const n of['position','normal','color'])g.setAttribute(n,new T.Float32BufferAttribute(l.flatMap(q=>Array.from(q.attributes[n].array)),3));for(const q of l){const I=q.index?Array.from(q.index.array):[...Array(q.attributes.position.count).keys()];for(const i of I)ix.push(i+o);o+=q.attributes.position.count}g.setIndex(ix);return g};
const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(sx,sy,sz));
const tronc=()=>{const g=new T.CylinderGeometry(.62,1,34,18,26,true),p=g.attributes.position,ph=R()*9,n=3+(R()*3|0);for(let i=0;i<p.count;i++){const y=p.getY(i)+17,a=Math.atan2(p.getZ(i),p.getX(i)),pied=max(0,1-y/4.2)**2.2,k=1+pied*(.5+.95*max(0,cos(a*n+ph)))+.06*sin(a*5+y*.7);p.setXYZ(i,p.getX(i)*k+sin(y*.12+ph)*.25*min(1,y/8),y-1.2,p.getZ(i)*k)}g.computeVertexNormals();return g};
const feuille=(l,w,arc,c1,c2,nerv,bord=0x23361c)=>{const L=[],f=(k,dy,ca,cb,s0,s1)=>{const p=[],ix=[],c=[],q=new T.Color();for(let i=0;i<=9;i++){const t=i/9,la=w*sin(PI*Math.pow(t,.72))*k*(i%2?1.05:.97),z=t*l*(k>1?1.035:1)-(k>1?.02*l:0),y=arc*sin(t*PI*.62)-arc*.75*t*t+dy;for(let j=s0;j<=s1;j++){p.push(j*la,y+abs(j)*la*.22,z);q.set(j<0||(j===0&&s1===0)?ca:cb).toArray(c,c.length)}}const K=s1-s0+1;for(let i=0;i<9;i++)for(let j=0;j<K-1;j++){const a=i*K+j;ix.push(a,a+K,a+1,a+1,a+K,a+K+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g};
  const lisere=()=>{const p=[],ix=[],c=[],q=new T.Color(bord);for(let i=0;i<=9;i++){const t=i/9,b=w*sin(PI*Math.pow(t,.72))*(i%2?1.05:.97),y=arc*sin(t*PI*.62)-arc*.75*t*t;for(const[s,e]of[[-1,1],[-1,0],[1,0],[1,1]]){p.push(s*(b+e*w*.10),y+b*.22,t*l*(e&&i===9?1.035:1));q.toArray(c,c.length)}}for(let i=0;i<9;i++)for(const j of[0,2]){const a=i*4+j;ix.push(a,a+4,a+1,a+1,a+4,a+5)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g};
  L.push(f(1,0,c1,c1,-1,0),f(1,0,c2,c2,0,1),lisere());const n=f(.05,.012*l,nerv,nerv,-1,1);L.push(n);return fus(L)};
const plante=(n,l,w,arc,pal,ouv=.0)=>fus([...Array(n)].map((_,i)=>{const[a,b,c]=C(pal),k=i%2?.7:1;return feuille(l*k*E(.85,1.1),w*k,arc*E(.85,1.2)*(i%2?1.3:1),a,b,c).applyMatrix4(M4(0,.05,0,-ouv-(i%2?.35:.1),i/n*2*PI+E(-.2,.2),0))}));
const V1=[[0x8fbf3f,0x6a9a32,0xd8e88a],[0x6fae42,0x4c8636,0xbfe07a]],V2=[[0x4f9a55,0x337544,0xa6d692],[0x3f8a5a,0x286a48,0x90cfa0]],V3=[[0xb9b83f,0x8f9634,0xf0ea9a],[0x9fae3a,0x74882e,0xe2e88c]];
const champi=(r,h)=>{const cap=new T.SphereGeometry(r,26,12,0,7,0,PI*.56);cap.scale(1,.72,1);cap.translate(0,h-.18*r,0);const sous=new T.CircleGeometry(r*.985,26).rotateX(PI/2);sous.translate(0,h-.31*r,0);const pied=new T.CylinderGeometry(r*.17,r*.25,h,12,4,true);pied.translate(0,h/2-.1,0);const jupe=new T.CylinderGeometry(r*.2,r*.36,r*.18,14,1,true);jupe.translate(0,h*.62,0);return{cap:fus([col(cap,0xffffff)]),bas:fus([col(sous,0xe9cfa0),col(pied,0xfaf0d6),col(jupe,0xfffaf0)])}};
const rocher=()=>{const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,ph=R()*20;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.16*sin(x*2.3+ph)+.13*sin(z*2.9+ph*2)+.10*sin(y*3.1+ph);p.setXYZ(i,x*k*1.15,y*k*.75,z*k)}g.computeVertexNormals();for(let i=0;i<p.count;i++){}return lisser(g)};
const lisser=g=>{const m=new Map(),p=g.attributes.position,n=g.attributes.normal,k=i=>p.getX(i).toFixed(3)+','+p.getY(i).toFixed(3)+','+p.getZ(i).toFixed(3);for(let i=0;i<p.count;i++){const q=k(i),v=m.get(q)||new T.Vector3();v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);m.set(q,v)}for(let i=0;i<p.count;i++){const v=m.get(k(i)).clone().normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};
const nuage=()=>{const l=[];for(let i=0;i<7;i++)l.push(col(new T.SphereGeometry(E(.55,.85),12,9),0xffffff).applyMatrix4(M4(E(-.9,.9),E(-.35,.45),E(-.6,.6))));return fus(l)};
const herbe=()=>{const p=[],n=[],c=[],ix=[],q=new T.Color();for(let i=0;i<6;i++){const a=R()*7,x=E(-.35,.35),z=E(-.35,.35),h=E(.7,1.5),dx=cos(a)*.075,dz=sin(a)*.075,b=E(-.4,.4),o=p.length/3;p.push(x-dx,0,z-dz,x+dx,0,z+dz,x-dx*.7+b*.3,h*.6,z-dz*.7,x+dx*.7+b*.3,h*.6,z+dz*.7,x+b,h,z);for(let k=0;k<5;k++){n.push(0,1,0);q.set(k<2?0x5d8a30:k<4?0x86b340:0xc0d860).toArray(c,c.length)}ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g};
const fleur=c=>{const l=[col(new T.CylinderGeometry(.03,.045,2.2,6,1).translate(0,1.1,0),0x5c8c38)];for(let i=0;i<6;i++)l.push(col(new T.SphereGeometry(.26,8,6).scale(1,.32,.62),c).applyMatrix4(M4(cos(i*PI/3)*.3,2.24,sin(i*PI/3)*.3,0,-i*PI/3,.25)));l.push(col(new T.SphereGeometry(.2,10,7).scale(1,.7,1),0xffc93c).translate(0,2.3,0));l.push(feuille(1,.2,.35,0x7db13e,0x588a30,0xc8e080).applyMatrix4(M4(0,.2,0,0,1,0)));return fus(l)};
// Instances rangées par tronçon, pour n'afficher que ce qui est proche
const VENT=k=>`{float t=0.;
#ifdef USE_INSTANCING
t=instanceMatrix[3].x*.35+instanceMatrix[3].z*.27;
#endif
float q=vent*${k.toFixed(3)}*position.y;transformed.x+=sin(temps*1.7+t)*q;transformed.z+=cos(temps*1.3+t)*q*.6;}`;
const semer=(g,mat,ep,l,{ombre=true,vent=0}={})=>{const par=new Map();for(const m of l){const c=chunkDe(m.elements[14]);par.has(c)||par.set(c,[]);par.get(c).push(m)}
  const en=ep?encre(ep,0x2a1a14,{vertex:vent?VENT(vent):''}):null;for(const[c,ms]of par)for(const mt of en?[mat,en]:[mat]){const o=new T.InstancedMesh(g,mt,ms.length);ms.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=ombre&&mt===mat;o.receiveShadow=mt===mat;o.computeBoundingSphere();scene.add(o);c.objs.push(o)}};
const vc=(o={})=>toon(0xffffff,{vertexColors:true,...o});

/* ---------- Obstacles et plates-formes ---------- */
const solides=[],rond=(x,z,r,top=99,o={})=>{const s={x,z,r,top,...o};solides.push(s);return s},buches=[],lucioles=[],abris=[];
const T1=[[],[],[]],F1=[[],[],[]],RO=[[],[]],HE=[],FL=[[],[],[]],NU=[],PC=[],CP=[],CB=[];
const matTronc=toon(0x9a6b42,{peint:`float a=atan(b.z,b.x);float e=bruit(vec2(a*5.,b.y*.22))*.7+bruit(vec2(a*13.,b.y*.5))*.3;c=e>.55?vec3(.66,.46,.29):vec3(.55,.37,.23);if(abs(bruit(vec2(a*4.2+9.,b.y*.16))-.5)<.028)c=vec3(.22,.13,.10);if(b.y<1.6+bruit(vec2(a*3.,2.))*3.&&nb.y>-.2)c=mix(c,vec3(.42,.58,.22),step(.5,bruit(vec2(a*6.,b.y*1.7))+.18));`});
{const pris=[];for(let i=0;i<620;i++){const z=E(26,-585),c=R()<.5?-1:1,bord=z>-88&&z<-133,d=c*E(z<MONTE?12.5:11.5,40),x=X(z)+d,r=E(1.3,2.9);if(riv(z)>.05&&abs(d)<24)continue;if(z<-545)continue;if(abs(d)<17&&r>2.2)continue;if(pris.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+r+2.8))continue;pris.push([x,z,r]);T1[i%3].push(M4(x,H(x,z),z,0,R()*7,0,r,E(.85,1.15),r));if(abs(d)<16)rond(x,z,r*1.45);
    if(R()<.75)NU.push(M4(x+E(-3,3),H(x,z)+E(19,27),z+E(-3,3),0,R()*7,0,E(5,8.5),E(3.5,5),E(5,8)))}}
for(const l of T1)semer(tronc(),matTronc,.0,l);
{const g=tronc();} 
semer(nuage(),toon(0x6f9c3c,{peint:'if(nb.y+bruit(w.xz*.6)*.5<.12)c=vec3(.25,.42,.24);else if(nb.y+bruit(w.xz*.9)*.4>.85)c=vec3(.62,.76,.30);'}),.045,NU);
const champ=(z,d,r,h,abri)=>{const x=X(z)+d,y=H(x,z);const m=M4(x,y,z,0,R()*7,0);CP.push([r,h,m]);rond(x,z,r*.24);solides.push({x,z,r:r*.9,top:y+h+.36*r,champi:1});if(abri)abris.push({x,z,r:r*.92,y})};
const ZA=[-143,-155,-167,-179,-191];ZA.forEach((z,i)=>champ(z,i%2?2.6:-2.6,2.9,3.3,true));
for(const[z,d,r,h]of[[-26,5.2,1.7,1.7],[-29,7,1.1,1.1],[-58,-5.6,2,1.9],[-61,-7.6,1.2,1.2],[-78,6.4,1.5,1.5],[-14,-8,1.8,2]])champ(z,d,r,h);
for(let i=0;i<46;i++){const z=E(-225,-540),d=C([-1,1])*E(10,16);champ(z,d,E(.9,2.4),E(1,3))}
{const gC=champi(1,1);const mC=toon(0xe2412f,{peint:'vec2 q=vec2(atan(b.x,b.z)*1.6,acos(clamp((b.y-.82)/.72,-1.,1.))*2.2);vec2 f=fract(q)-.5;if(length(f+vec2(hz(floor(q))-.5,hz(floor(q)+3.)-.5)*.35)<.19+.12*hz(floor(q)+9.))c=vec3(1.,.95,.84);if(b.y<.80)c*=.72;'}),mB=vc();
  semer(gC.cap,mC,.028,CP.map(([r,h,m])=>m.clone().multiply(new T.Matrix4().makeScale(r,h,r))));semer(gC.bas,mB,.018,CP.map(([r,h,m])=>m.clone().multiply(new T.Matrix4().makeScale(r,h,r))))}
const tas=[plante(11,3.4,.62,2.1,V1),plante(9,4.2,.95,1.9,V2),plante(12,2.6,.42,2.2,V3)];
for(let i=0;i<900;i++){const z=E(30,-590),d=C([-1,1])*(R()<.6?E(8,14):E(14,36)),x=X(z)+d;if(riv(z)>.12&&abs(d)<22)continue;if(z<-545&&abs(d)<20)continue;if(solides.some(s=>hypot(s.x-x,s.z-z)<s.r+.6))continue;const k=E(.65,1.35)*(abs(d)>14?1.5:1);F1[z<HIB[0]&&z>HIB[1]?1:i%3].push(M4(x,H(x,z)-.1,z,0,R()*7,0,k))}
tas.forEach((g,i)=>semer(g,vc({side:T.DoubleSide,vertex:VENT(.035)}),0,F1[i]));
for(let i=0;i<150;i++){const z=E(20,-560),d=C([-1,1])*E(4.6,15),x=X(z)+d,r=E(.35,1.4);if(riv(z)>.3||hypot(d,z)<7)continue;if(abs(d)<8&&z<MONTE)continue;if(solides.some(s=>hypot(s.x-x,s.z-z)<s.r+r+.8))continue;RO[i%2].push(M4(x,H(x,z)+r*.15,z,0,R()*7,0,r));rond(x,z,r*1.05,H(x,z)+r*.85)}
const matRoc=toon(0x9aa0a0,{peint:'c=bruit(b.xz*2.+b.y)>.52?vec3(.66,.68,.66):vec3(.55,.58,.59);if(nb.y>.62+bruit(b.xz*4.)*.35)c=vec3(.50,.66,.26);if(abs(bruit(b.xy*1.7+4.)-.5)<.02)c=vec3(.25,.22,.24);'});RO.forEach(l=>semer(rocher(),matRoc,.035,l));
for(let i=0;i<5200;i++){const z=E(34,-600),d=C([-1,1])*(3.6+Math.pow(R(),1.7)*24),x=X(z)+d;if(riv(z)>.25)continue;const k=E(.6,1.25);HE.push(M4(x,H(x,z)-.03,z,0,R()*7,0,k,k*E(.8,1.4),k))}
semer(herbe(),vc({side:T.DoubleSide,rebord:0,vertex:VENT(.16)}),0,HE,{ombre:false});
for(let i=0;i<330;i++){const z=E(26,-592),d=C([-1,1])*E(4.4,z<-545?18:12),x=X(z)+d;if(riv(z)>.1||z<HIB[0]&&z>HIB[1])continue;FL[i%3].push(M4(x,H(x,z),z,E(-.15,.15),R()*7,E(-.15,.15),E(.7,1.35)))}
[0xfff6e0,0xf27a9a,0x9a86ea].forEach((c,i)=>semer(fleur(c),vc({vertex:VENT(.05)}),.022,FL[i]));
// Troncs couchés en travers du chemin
const matB=toon(0x8a5c38,{peint:'float a=atan(b.z,b.x);c=bruit(vec2(a*4.,b.y*.6))>.5?vec3(.62,.42,.26):vec3(.52,.34,.21);if(abs(bruit(vec2(a*3.+5.,b.y*.35))-.5)<.03)c=vec3(.22,.13,.10);if(nb.x>.45+bruit(vec2(b.y*1.3,1.))*.5)c=vec3(.47,.62,.24);if(abs(nb.y)>.9){float r=length(b.xz);c=fract(r*7.)<.3?vec3(.70,.48,.28):vec3(.93,.76,.50);}'});
const buche=(z,h=1)=>{const y=H(X(z),z),r=.62*h,m=cerner(new T.Mesh(new T.CylinderGeometry(r,r*1.1,19,14,10),matB),.05);m.position.set(X(z),y+r*.62,z);m.rotation.set(0,(X(z-1)-X(z+1))/2,PI/2,'YXZ');m.receiveShadow=true;scene.add(m);chunkDe(z).objs.push(m);buches.push({z,top:y+r*1.62,hw:r*.95})};
for(const z of[-43,-69])buche(z,.95);for(let z=-246,i=0;z>-520;z-=E(27,36),i++)buche(z,E(1,1.35));

/* ---------- Ruisseau ---------- */
const eau=new T.Mesh(new T.PlaneGeometry(150,56,60,24).rotateX(-PI/2),toon(0x3fa9c4,{rebord:0,transparent:true,opacity:.93,vertex:'transformed.y+=sin(temps*1.4+position.x*.5+position.z*.7)*.05;',peint:'vec2 q=w.xz*vec2(.32,.62)+vec2(temps*.55,0.);float n=bruit(q+bruit(q*1.7)*.8);c=n>.62?vec3(.42,.80,.86):n<.34?vec3(.16,.50,.66):vec3(.25,.65,.77);if(abs(n-.5)<.018)c=vec3(.94,1.,1.);if(abs(n-.70)<.014)c=vec3(.94,1.,1.);'}));eau.position.set(X(-110),EAU,-110);eau.receiveShadow=true;scene.add(eau);chunkDe(-100).objs.push(eau);chunkDe(-120).objs.push(eau);
const gues=[],matN=toon(0x6db548,{peint:'float a=atan(b.x,b.z),r=length(b.xz);c=fract(a*1.91)<.09&&r>.25?vec3(.80,.92,.50):vec3(.42,.70,.30);if(r>1.30)c=vec3(.30,.55,.26);'});
{const g=rocher(),l=[];let z=-95.6;[[0,0],[1.3,0],[-.6,1],[-2,0],[-.4,0],[1.5,1],[2.4,1],[.9,0],[-.5,0]].forEach(([d,n],i)=>{const x=X(z)+d;if(n){const m=cerner(new T.Mesh(new T.CylinderGeometry(1.55,1.55,.14,28),matN),.045);m.position.set(x,EAU+.12,z);scene.add(m);chunkDe(z).objs.push(m);const s=rond(x,z,1.6,EAU+.2,{nenu:m,t:0,y0:EAU+.2});gues.push(s)}else{const mm=new T.Mesh(g,matRoc);cerner(mm,.045);mm.scale.set(1.45,1.5,1.45);mm.rotation.y=i;mm.position.set(x,EAU-.35,z);mm.receiveShadow=true;scene.add(mm);chunkDe(z).objs.push(mm);gues.push(rond(x,z,1.5,EAU+.58,{pierre:1}))}
  const e=new T.Mesh(new T.RingGeometry(1.75,1.92,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xf2ffff}));e.position.set(x,EAU+.075,z);scene.add(e);chunkDe(z).objs.push(e);z-=3.75})}

/* ---------- Le hibou ---------- */
const hibou=(()=>{const g=new T.Group(),brun=0x7a5a48,mk=(ge,c,x,y,z,ep=.05,o)=>{const m=cerner(new T.Mesh(ge,typeof c==='number'?toon(c,o):c),ep);m.position.set(x,y,z);return m},sp=(r,x=1,y=1,z=1)=>new T.SphereGeometry(r,24,18).scale(x,y,z);
  g.add(mk(sp(2.1,.95,1.25,.85),brun,0,0,0,.06,{peint:'if(b.z>.35&&length(vec2(b.x/1.45,(b.y+.35)/1.9))<1.){c=vec3(.90,.78,.60);vec2 q=vec2(b.x*1.7+floor(b.y*1.9)*.5,b.y*1.9);if(length(fract(q)-vec2(.5,.35))<.24)c=vec3(.48,.33,.26);}'}));
  const t=new T.Group();t.position.set(0,2.6,.25);g.add(t);t.add(mk(sp(1.75,1.12,.9,.92),brun,0,0,0,.06,{peint:'if(b.z>.5&&min(length((b.xy-vec2(.78,.05))),length((b.xy+vec2(.78,-.05))))<1.02)c=vec3(.93,.83,.66);'}));
  const yeux=[],mat=new T.MeshBasicMaterial({color:0xffd23e});for(const s of[-1,1]){t.add(mk(new T.ConeGeometry(.42,1.35,10),brun,s*1.2,1.6,.1,.05));t.children[t.children.length-1].rotation.z=-s*.42;const y=new T.Group();y.position.set(s*.78,.08,1.42);const o=new T.Mesh(sp(.66,1,1,.35),mat);o.add(new T.Mesh(o.geometry,encre(.06)));const p=new T.Mesh(sp(.30,1,1,.3),new T.MeshBasicMaterial({color:0x1c1014}));p.position.z=.17;y.add(o,p);t.add(y);const pa=mk(sp(.72,1.02,1.02,.5),0x5e4438,s*.78,.08,1.42,.04);t.add(pa);yeux.push({y,pa})}
  const bec=mk(new T.ConeGeometry(.26,.75,10),0xf0a83a,0,-.42,1.72,.04);bec.rotation.x=2.7;t.add(bec);for(const s of[-1,1]){const a=mk(sp(1.5,.38,1.25,.8),0x5e4438,s*1.85,-.1,-.1,.05);a.rotation.z=s*.14;g.add(a)}
  const z=-170,x=X(z)-9.5,y=H(x,z)+13.5;g.position.set(x,y+2.6,z);const br=cerner(new T.Mesh(new T.CylinderGeometry(.45,.8,17,12),matB),.05);br.rotation.z=PI/2-.08;br.position.set(x-5,y-.1,z);scene.add(g,br);T1[0].length;
  const tr=new T.Mesh(tronc(),matTronc);tr.position.set(x-7.5,H(x-7.5,z),z);tr.scale.set(3,1.1,3);tr.castShadow=true;scene.add(tr);g.scale.setScalar(1.15);
  const rond_=new T.Mesh(new T.CircleGeometry(1,44).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}));const bord=new T.Mesh(new T.RingGeometry(.955,1.02,44).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xfff3b8}));const lum=new T.Group();lum.add(rond_,bord);
  const fg=new T.CylinderGeometry(.14,1,1,28,1,true).translate(0,-.5,0),fais=new T.Mesh(fg,new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));scene.add(lum,fais);
  return{g,t,yeux,lum,fais,mat}})();

/* ---------- Lucioles ---------- */
const gL=new T.SphereGeometry(.17,12,9),mL=new T.MeshBasicMaterial({color:0xfff0a0}),gH=new T.CircleGeometry(.5,24),mH=new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.38,depthWrite:false,blending:T.AdditiveBlending});
const lu=(z,d,h=1)=>{const x=X(z)+d,g=new T.Group(),a=new T.Mesh(gL,mL);a.add(new T.Mesh(gL,encre(.045,0x8a5a10)));const b=new T.Mesh(gH,mH);g.add(a,b);const y=max(H(x,z),EAU+.6)+h;g.position.set(x,y,z);scene.add(g);lucioles.push({g,halo:b,x,y,z,pris:false,i:lucioles.length})};
for(const[z,d,h]of[[-24,0,1],[-26,5.2,3.6],[-37,-2,1],[-43,0,2.6],[-52,2.5,1],[-58,-5.6,4],[-69,.5,2.6],[-78,6.4,3.4]])lu(z,d,h);gues.forEach((s,i)=>i%2&&lu(s.z,s.x-X(s.z),1.2));for(const z of[-149,-161,-173,-185])lu(z,0,1);
for(let i=0;i<buches.length;i++){const b=buches[i];if(b.z>MONTE)continue;lu(b.z,E(-3,3),6.5);lu(b.z-14,E(-5.5,5.5),2.6)}

/* ---------- Ciel et heures du jour ---------- */
const heures=[[30,'#cfe6b0','#7fc4d8','#fff0c8',2.7,'#fff8e0',1.55,0,[-.45,.8,.35]],[-70,'#d6e8a8','#6fbfe0','#fff2cc',2.8,'#fffbe8',1.6,0,[-.35,.85,.3]],[-112,'#ffd9a0','#7fb6d6','#ffd890',2.8,'#fff0d8',1.4,0,[.5,.6,.45]],[-134,'#b98fb0','#5a5f9c','#ffb08a',2,'#c0b0e8',1.15,.3,[.6,.4,.5]],[-150,'#27406a','#141f47','#9fc0ff',1.45,'#6f8fd8',1.05,1,[-.3,.8,.4]],[-300,'#2a4d7c','#141f4d','#a8c8ff',1.6,'#7f9ce0',1.15,1,[.3,.8,.45]],[-440,'#6a5a9c','#2a2f6c','#e0b0ff',1.7,'#a090e0',1.2,.7,[.3,.6,-.3]],[-530,'#ff9f86','#6a63b0','#ffc890',2.4,'#e8b8d8',1.35,.15,[-.25,.42,-.6]],[-585,'#ffc58a','#7fa0d8','#ffdf9a',2.9,'#ffe0d0',1.5,0,[-.2,.42,-.75]]].map(([z,f,h,s,si,c,ci,n,d])=>({z,f:new T.Color(f),h:new T.Color(h),s:new T.Color(s),si,c:new T.Color(c),ci,n,d:new T.Vector3(...d).normalize()}));
const hemi=new T.HemisphereLight(0xffffff,0x5a6a48,1.5),soleil=new T.DirectionalLight(0xffffff,2.5);soleil.castShadow=true;const PCx=matchMedia('(pointer:fine)').matches;soleil.shadow.mapSize.setScalar(PCx?3072:1536);Object.assign(soleil.shadow.camera,{left:-22,right:22,top:24,bottom:-22,near:1,far:110});soleil.shadow.bias=-.0012;soleil.shadow.normalBias=.06;scene.add(hemi,soleil,soleil.target);
const uC={bas:{value:new T.Color()},haut:{value:new T.Color()},nuit:{value:0},astre:{value:new T.Vector3(0,1,0)},temps:U.temps,coul:{value:new T.Color()}};
const dome=new T.Mesh(new T.SphereGeometry(180,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:uC,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:BRUIT+`uniform vec3 bas,haut,astre,coul;uniform float nuit,temps;varying vec3 v;void main(){vec3 d=normalize(v);float h=clamp(d.y*1.5+bruit(vec2(atan(d.x,-d.z)*5.,3.))*.05,0.,1.);h=floor(h*7.+.5)/7.;vec3 c=mix(bas,haut,h);
  vec2 q=vec2(atan(d.x,-d.z)*34.,d.y*46.);vec2 f=fract(q)-.5;float r=hz(floor(q));if(r>.86&&length(f)<.05+.10*hz(floor(q)+5.)&&d.y>.08)c=mix(c,vec3(1.,.97,.85),nuit*(.55+.45*sin(temps*2.+r*90.)));
  float a=distance(d,normalize(vec3(astre.x,astre.y*.62,-abs(astre.z)-.55)));if(a<.30)c=mix(c,coul,.16);if(a<.21)c=mix(c,coul,.24);if(a<.125)c=mix(coul,vec3(1.,.98,.88),.7);
  gl_FragColor=linearToOutputTexel(vec4(c,1.));}`.replace('linearToOutputTexel','vec4')}));dome.renderOrder=-1;dome.frustumCulled=false;scene.add(dome);
const eclairer=(p,cam)=>{const z=p.z;let i=0;while(i<heures.length-2&&z<heures[i+1].z)i++;const a=heures[i],b=heures[i+1],t=max(0,min(1,(a.z-z)/(a.z-b.z))),m=(x,y)=>x+(y-x)*t;scene.fog.color.lerpColors(a.f,b.f,t);
  uC.bas.value.copy(scene.fog.color).convertLinearToSRGB();uC.haut.value.lerpColors(a.h,b.h,t).convertLinearToSRGB();uC.nuit.value=m(a.n,b.n);uC.coul.value.lerpColors(a.s,b.s,t).convertLinearToSRGB();soleil.color.lerpColors(a.s,b.s,t);soleil.intensity=m(a.si,b.si);hemi.color.lerpColors(a.c,b.c,t);hemi.intensity=m(a.ci,b.ci);U.rebord.value.copy(soleil.color);
  const d=a.d.clone().lerp(b.d,t).normalize();uC.astre.value.copy(d);soleil.target.position.copy(p);soleil.position.copy(p).addScaledVector(d,60);dome.position.copy(cam.position);
  scene.fog.near=26-uC.nuit.value*6;scene.fog.far=105-uC.nuit.value*20;for(const c of chunks){const v=c.z0>z-112&&c.z1<z+34;c.vu=v}for(const c of chunks)for(const o of c.objs)o.visible=false;for(const c of chunks)if(c.vu)for(const o of c.objs)o.visible=true};
return{scene,X,H,S,riv,FIN,EAU,RIV,HIB,MONTE,ARRET,solides,buches,gues,abris,lucioles,hibou,eclairer,feuille,V1,V2,vc,M4,uC}})();

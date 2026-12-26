// Renard à tête manga : corps animé existant (sans son ancienne tête) + tête neuve portée par l'os de la tête.
window.STYLES=[
{nom:'Le complice',mot:'Museau court, joues rondes, yeux bien ronds',W:3.3,H:3.5,ey:62.4,ex:6.9,pente:.06,oh:17,ol:1.25,oe:3},
{nom:'Le costaud',mot:'Grosse mâchoire carrée de chien, regard posé',W:2.7,H:2.8,ey:61.8,ex:6.6,pente:.05,oh:12.5,ol:1.35,oe:6,t:1.2},
{nom:'Le héros',mot:'Mèche et joues en pointes, yeux ovales',W:3.5,H:3.0,ey:62.0,ex:6.9,pente:.14,oh:22,ol:1.15,oe:4.5}];
window.creerManga=no=>{
const{T,lire,matiere}=Peinture,C=STYLES[no],M=TETES3D[C.tete??no],R=creerRenard(),os=R.os,f1=v=>(+v).toFixed(3);
const E={vent:{value:new T.Vector3()},clin:R.E.clin,joie:R.E.joie,malin:{value:0},regard:{value:new T.Vector2()},rire:{value:0},ouvre:{value:0},croc:{value:0},dent:{value:0},coin:{value:new T.Vector2()},lev:{value:new T.Vector2()},clo:{value:new T.Vector2()},pauD:{value:new T.Vector3(.22,.10,-99)},pauG:{value:new T.Vector3(.22,.10,-99)}},B=(a,k,n)=>new T.BufferAttribute(a,k,n),c100=s=>Float32Array.from(lire(s,Int16Array),v=>v/100);
// Retire l'ancienne tête : pièces, puis triangles du corps portés par l'os 6
while(os[6].children.length){const o=os[6].children[0];o.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose()}});os[6].remove(o)}
const peau=R.g.children.find(o=>o.isSkinnedMesh),g0=peau.geometry,I=g0.attributes.skinIndex.array,W=g0.attributes.skinWeight.array,p0=g0.attributes.base,ix0=g0.index.array,garde=[],vieux=i=>{let k=0;for(let j=0;j<4;j++)if(I[i*4+j]===6)k+=W[i*4+j]/255;return k>.6&&p0.getZ(i)>41};
for(let i=0;i<ix0.length;i+=3)if(!(vieux(ix0[i])||vieux(ix0[i+1])||vieux(ix0[i+2])))garde.push(ix0[i],ix0[i+1],ix0[i+2]);g0.setIndex(garde);
const inv=peau.skeleton.boneInverses[6],por=new T.Group();por.matrixAutoUpdate=false;por.matrix.copy(inv);const tete=new T.Group();{const k=C.t||1.16;tete.scale.setScalar(k);tete.position.set(0,57*(1-k),41*(1-k))}por.add(tete);os[6].add(por);
const piece=(g,coul,u={},decl='',bouge='')=>{const n=g.attributes.position.count;g.attributes.base||g.setAttribute('base',g.attributes.position.clone());g.attributes.al||g.setAttribute('al',B(new Uint8Array(n),1,true));g.attributes.qu||g.setAttribute('qu',B(new Uint8Array(n),1,true));const o=new T.Mesh(g,matiere('vec3 couleur(vec3 b,vec3 nb,float al,float qu){'+coul+'}',u,decl,bouge));tete.add(o);return o};
const g=new T.BufferGeometry();g.setAttribute('position',B(c100(M.pos),3));g.setAttribute('base',B(c100(M.base),3));g.setAttribute('normal',B(Float32Array.from(lire(M.nor,Int8Array),v=>v/127),3));g.setAttribute('al',B(lire(M.al,Uint8Array),1,true));g.setIndex(B(lire(M.ix,Uint16Array),1));
const ZN=M.zn,gc=Gueule.couper(g,ZN);
piece(gc.g,`const vec3 pale=vec3(.875,.92,.90),noir=vec3(.10,.065,.075),orange=vec3(.955,.49,.075);float x=abs(b.x),s=sign(b.x),bord=(n3(b*.55)-.5)*3.2+(n3(b*1.7)-.5)*1.8,a=al<0.?.5:al;
  vec3 c=mix(orange,vec3(.985,.60,.17),step(.8,a)*.75);c=mix(c,vec3(.80,.37,.06),step(a,.16)*.75);
  ${C.houpette?'':'c=mix(c,vec3(.80,.36,.055),step(74.8,b.y+bord*.3)*.55);'} // mèche plus foncée
  // Masque clair : museau, joues, mâchoire ; l'orange descend en pointe sur le nez
  float pont=2.6+max(0.,64.-b.z)*.42,li=b.z>57.?(x>pont+bord*.18||b.y<57.4?57.6+min(x-pont,3.)*.45-max(0.,b.z-62.)*.05:-9.):57.8-(57.-b.z)*.16;if(b.z<50.)li-=(50.-b.z)*.25;
  if(b.y<li+bord*.32)c=pale*(a<.3?.90:a>.8?1.05:1.);
  // Oeil manga, peint dans le plan du regard
  vec3 f=normalize(vec3(.46,.04,.88)),u=normalize(vec3(.88,0.,-.46)),v=cross(f,u);v*=sign(v.y);vec3 r=vec3(x,b.yz)-vec3(${f1(C.ex)},${f1(C.ey)},58.);vec2 p=vec2(dot(r,u),dot(r,v));
  if(al<0.&&dot(b,vec3(0,0,1))>48.&&dot(nb,vec3(s*f.x,f.yz))>-.35&&abs(p.x)<7.&&abs(p.y)<8.5){
   // Oeil d'album : blanc, contour noir, petite pupille rectangulaire
   const float W=${f1(C.W)},H=${f1(C.H)},T=.42;
   vec3 pp=s>0.?pauD:pauG;if(max(joie,s>0.?clo.x:clo.y)<.5){float ouv=mix(1.,.07,clin);vec2 q=vec2(p.x,p.y-p.x*${f1(C.pente)});float haut=malin>.5?H*pp.x+q.x*pp.y:${f1(C.pau??99)}*H+q.x*${f1(C.pl||0)},bas=malin>.5?H*pp.z:-99.; // malin : paupières droites, chaque côté réglable
     float d=length(q/vec2(W,H*ouv)),de=length(q/vec2(W+T,H*ouv+T));
     if(de<1.&&q.y<haut+T&&q.y>bas-T)c=noir;
     if(d<1.&&q.y<haut&&q.y>bas&&clin<.5){c=vec3(.99,.99,.975);vec2 g=abs(q-vec2(-.16*W,malin>.5?min(0.,pp.x-.42)*H*step(-9.,-pp.x)*(bas>-9.?.35:1.):0.)-vec2(regard.x*s,regard.y));if(g.x<${f1(C.pw||.52)}&&g.y<${f1(C.ph||1.05)}&&clin<.5)c=vec3(.05,.035,.045);}}
   else{float q=p.x/W,y=p.y-(1.3-q*q*2.5);if(abs(q)<1.02&&abs(y)<.50-.18*abs(q))c=noir;}
  }
  // Lèvres noires, de part et d'autre de la coupe (l'intérieur de la gueule est modélisé dans gueule.js)
  float my=bouche(b),t=recul(b),co=max(max(rire,smoothstep(0.,.2,ouvre)),b.x>0.?max(coin.x,croc):coin.y),fin=mix(.70,1.02,co),y=b.y-my;
  if(b.z>50.&&al<0.){if(t<fin&&abs(y)<mix(.40,.24,t/fin)*(1.-.75*smoothstep(fin*.86,fin,t)))c=noir;if(x<.20&&b.z>ZN-3.&&y>0.&&b.y<56.)c=noir;
   if(dent>.4&&b.x>0.){vec4 k=vec4(${Gueule.croc(gc.ch,ZN).map(f1)});float u=dot(b.xz-k.xy,k.zw)-.30+y*.10,q=-y/2.75;if(q>-.1&&q<1.&&abs(u)<1.22*pow(1.-max(q,0.),.62))c=noir;}} // ombre autour du croc sorti
  return c;`,E,Gueule.decl(ZN)+'uniform vec3 vent;',Gueule.bouge(ZN)+'transformed+=vent*min(5.,length(position-base))*.10*smoothstep(58.,46.,base.z);');
Gueule.garnir(gc.ch,ZN,piece,E);
// Oreilles en cornet, chacune sur son pivot
const oreilles=[],pivot=(s,...L)=>{const o=new T.Group();o.position.set(s*8.2,69,46);tete.add(o);for(const m of L){m.position.sub(o.position);o.add(m)}oreilles.push(o)};
for(const s of[-1,1]){const p=[],ix=[],al=[],qu=[],K=18,L=14;for(let i=0;i<=L;i++)for(let j=0;j<=K;j++){const t=i/L,u=j/K*2-1,w=5.4*C.ol*Math.pow(1-t,.74)*(1+.30*Math.sin(t*3.14))+.02,th=u*1.4,sx=Math.sin(th)*w,f=-Math.cos(th)*w*.72;const pli=C.casse&&s>0?Math.max(0,t-.52):0;p.push(s*(8.2+C.oe*t+pli*7+sx*.95+f*.31),69.5+C.oh*(t-pli*1.75)-Math.abs(u)*(1-t)*1.5-(u*.95+.3)*(1-t)*2.4,46.5-2.5*t+pli*9-sx*.31+f*.95);al.push(1+t*254);qu.push((u+1)*127.5)}
 for(let i=0;i<L;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j;ix.push(a,a+1,a+K+1,a+1,a+K+2,a+K+1)}
 const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setIndex(ix);e.computeVertexNormals();e.setAttribute('al',B(Uint8Array.from(al),1,true));e.setAttribute('qu',B(Uint8Array.from(qu),1,true));
 const cornet=piece(e,`const vec3 noir=vec3(.105,.075,.085);bool dedans=${s<0?'!':''}gl_FrontFacing;float t=al,br=n3(vec3(qu*20.,t*3.,2.)),e=abs(qu*2.-1.);if(!dedans)return t<.16+br*.12?vec3(.90,.44,.07):noir;if(e>.84-t*.14+(br-.5)*.16||t>.92)return noir;vec3 c=vec3(.99,.975,.94);if(e<.42*(1.-t)+(br-.5)*.25)c=vec3(.86,.84,.86);return c;`);
 const q=[],a=[],J=[];for(let k=0;k<11;k++){const bl=k<5,u=bl?(k-2)/2:(k-7.5)/2.5,h=(bl?8.5-Math.abs(u)*2.5:4.4-Math.abs(u)*.8)*(k%2?.8:1),X=8.4+u*(bl?3.1:5.2),Y=(bl?69.4:69)-u*2.6-Math.abs(u)*1.0,Z=(bl?43.6:46.2)-X*.22+1.6,w=bl?1:1.6,n=q.length/3;q.push(s*(X-w),Y,Z,s*(X+w),Y-.6,Z,s*(X+w*.8+u*.6),Y+h*.45,Z+.1,s*(X-w*.6+u*.6),Y+h*.5,Z+.1,s*(X+u*1.8),Y+h,Z-h*.28);a.push(...Array(5).fill(bl?200:60+k*7));J.push(n,n+1,n+2,n,n+2,n+3,n+3,n+2,n+4)}
 const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(q,3));m.setAttribute('normal',new T.Float32BufferAttribute(q.map((_,i)=>[s*.2,.5,.84][i%3]),3));m.setIndex(J);m.setAttribute('al',B(Uint8Array.from(a),1,true));pivot(s,cornet,piece(m,'return al>.7?vec3(.99,.975,.94):al>.40?vec3(.985,.60,.17):vec3(.955,.49,.075);'))}
// Truffe
{const g=new T.SphereGeometry(1,36,26),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=y>0?1:1+y*.5;x*=2.7*l;z*=1.7;y=y>0?y*1.25:y*1.8;for(const s of[-1,1]){const d=Math.hypot((x-s*1.25)/.62,(y+.10)/.5);if(z>0&&d<1.5)z-=.38*Math.exp(-d*d*1.6)}p.setXYZ(i,x,y,z)}g.computeVertexNormals();
const o=piece(g,`float x=abs(b.x);vec2 q=vec2(x-1.25,b.y+.10);q=mat2(.82,.57,-.57,.82)*q;if(b.z>.2&&length(q/vec2(.60,.33))<1.)return vec3(.02,.012,.015);if(length((b.xy-vec2(-.55,.72))/vec2(.85,.26))<1.&&b.z>0.)return vec3(.62,.60,.64);return vec3(.15,.105,.12);`);o.position.set(0,57.6,ZN-.7)}
if(C.houpette)houpette(C.houpette,(g,c)=>piece(g,c,E,'uniform vec3 vent;','{float t=max(0.,(al*255.-1.)/254.);transformed+=vent*t*t*(.75+.5*fract(qu*7.));transformed.y-=dot(vent.xz,vent.xz)*.03*t*t;}'));
// Ce qui suit le mouvement : pointes d'oreilles, houppette et joues traînent sur des ressorts ; la queue fouette ; au calme il regarde autour de lui (vie)
const V3=(x,y,z)=>new T.Vector3(x,y,z),{ressort}=Peinture,rO=[-1,1].map(s=>ressort(tete,V3(s*13,90,44),{k:210,a:10,max:11})),rH=ressort(tete,V3(0,86,44),{k:120,a:7,max:8}),air=V3(0,0,0),q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ');
const tourner=(o,x,y,z)=>{o.parent.getWorldQuaternion(q0);q1.copy(q0).invert();R.g.getWorldQuaternion(q2);eu.set(x,y,z);q1.multiply(q2).multiply(new T.Quaternion().setFromEuler(eu)).multiply(q2.invert()).multiply(q0);o.quaternion.premultiply(q1)};
let te=0,at=1,cy=0,cp=0,cr=0,vy=0,vp=0,vr=0,ey=0,to=[2,3.1],co=[0,0];const majR=R.maj,hz=Math.random;R.vie=false;
const maj=(dt,fige)=>{majR(dt,fige);te+=dt;const w=R.poids.Walk,r=R.poids.Run,calme=Math.max(0,1-w-r);R.g.updateMatrixWorld(true);
 if(R.vie){at-=dt;if(at<0){at=.9+hz()*2.6;cy=hz()<.35?0:(hz()-.5)*1.1;cp=(hz()-.5)*.22;cr=hz()<.55?0:(hz()-.5)*.34}const k=1-Math.exp(-dt*7),l=calme+w*.45+r*.12;vy+=(cy*l-vy)*k;vp+=(cp*l-vp)*k;vr+=(cr*l-vr)*k;ey+=(cy*l-ey)*(1-Math.exp(-dt*22));E.regard.value.x+=(Math.max(-1.1,Math.min(1.1,(ey-vy)*3.2))-E.regard.value.x)*Math.min(1,dt*30);
  tourner(os[5],vp*.4,vy*.45,vr*.3);os[5].updateMatrixWorld(true);tourner(os[6],vp*.6,vy*.55,vr*.7);
  // Queue : balancement au calme, retard et ondulation quand il avance
  const n=te*(1.5+w*3.4+r*9),am=calme*.10+w*.13+r*.07;for(const[i,b]of[13,14,15].entries()){tourner(os[b],(r*.10*Math.sin(te*9-i*.9)+calme*.05*Math.sin(te*.9-i*.7))*(1+i*.4),am*Math.sin(n-i*.85)*(1+i*.45),0);os[b].updateMatrixWorld(true)}
  R.g.updateMatrixWorld(true)}
 air.set(0,0,0);if(w+r>.01){air.set(Math.sin(te*13)*60*r,0,-(420*w+1500*r)).applyQuaternion(R.g.getWorldQuaternion(q0))}
 oreilles.forEach((o,i)=>{const s=i?1:-1,d=rO[i](dt,air);to[i]-=dt;if(to[i]<0){to[i]=1.6+hz()*4;co[i]=.28*(hz()<.5?-1:1)}co[i]*=Math.exp(-dt*9);o.rotation.set(Math.max(-.62,Math.min(.35,d.z/21))+(R.vie?co[i]*.5:0),(R.vie?co[i]*s:0),-Math.max(-.4,Math.min(.4,d.x/21))-s*r*.05)});
 const d=rH(dt,air);d.y*=.4;E.vent.value.copy(d)};
const jeter=R.jeter;return Object.assign(R,{M:E,tete,jeter,maj,oreilles})};

// Renard à tête manga : corps animé existant (sans son ancienne tête) + tête neuve portée par l'os de la tête.
window.STYLES=[
{nom:'Le complice',mot:'Museau court, joues rondes, yeux bien ronds',W:3.3,H:3.5,ey:62.4,ex:6.9,pente:.06,oh:17,ol:1.25,oe:3},
{nom:'Le costaud',mot:'Grosse mâchoire carrée de chien, regard posé',W:2.7,H:2.8,ey:61.8,ex:6.6,pente:.05,oh:12.5,ol:1.35,oe:6,t:1.2},
{nom:'Le héros',mot:'Mèche et joues en pointes, yeux ovales',W:3.5,H:3.0,ey:62.0,ex:6.9,pente:.14,oh:22,ol:1.15,oe:4.5}];
window.creerManga=no=>{
const{T,lire,matiere}=Peinture,C=STYLES[no],M=TETES3D[C.tete??no],R=creerRenard(),os=R.os,f1=v=>(+v).toFixed(3);
const E={clin:R.E.clin,joie:R.E.joie,malin:{value:0},regard:{value:new T.Vector2()},rire:{value:0},ouvre:{value:0},croc:{value:0}},B=(a,k,n)=>new T.BufferAttribute(a,k,n),c100=s=>Float32Array.from(lire(s,Int16Array),v=>v/100);
// Retire l'ancienne tête : pièces, puis triangles du corps portés par l'os 6
while(os[6].children.length){const o=os[6].children[0];o.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose()}});os[6].remove(o)}
const peau=R.g.children.find(o=>o.isSkinnedMesh),g0=peau.geometry,I=g0.attributes.skinIndex.array,W=g0.attributes.skinWeight.array,p0=g0.attributes.base,ix0=g0.index.array,garde=[],vieux=i=>{let k=0;for(let j=0;j<4;j++)if(I[i*4+j]===6)k+=W[i*4+j]/255;return k>.6&&p0.getZ(i)>41};
for(let i=0;i<ix0.length;i+=3)if(!(vieux(ix0[i])||vieux(ix0[i+1])||vieux(ix0[i+2])))garde.push(ix0[i],ix0[i+1],ix0[i+2]);g0.setIndex(garde);
const inv=peau.skeleton.boneInverses[6],por=new T.Group();por.matrixAutoUpdate=false;por.matrix.copy(inv);const tete=new T.Group();{const k=C.t||1.16;tete.scale.setScalar(k);tete.position.set(0,57*(1-k),41*(1-k))}por.add(tete);os[6].add(por);
const piece=(g,coul,u={},decl='',bouge='')=>{const n=g.attributes.position.count;g.attributes.base||g.setAttribute('base',g.attributes.position.clone());g.attributes.al||g.setAttribute('al',B(new Uint8Array(n),1,true));g.attributes.qu||g.setAttribute('qu',B(new Uint8Array(n),1,true));const o=new T.Mesh(g,matiere('vec3 couleur(vec3 b,vec3 nb,float al,float qu){'+coul+'}',u,decl,bouge));tete.add(o);return o};
const g=new T.BufferGeometry();g.setAttribute('position',B(c100(M.pos),3));g.setAttribute('base',B(c100(M.base),3));g.setAttribute('normal',B(Float32Array.from(lire(M.nor,Int8Array),v=>v/127),3));g.setAttribute('al',B(lire(M.al,Uint8Array),1,true));g.setIndex(B(lire(M.ix,Uint16Array),1));
const ZN=M.zn;
piece(g,`const vec3 pale=vec3(.875,.92,.90),noir=vec3(.10,.065,.075),orange=vec3(.955,.49,.075);float x=abs(b.x),s=sign(b.x),bord=(n3(b*.55)-.5)*3.2+(n3(b*1.7)-.5)*1.8,a=al<0.?.5:al;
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
   if(joie<.5){float ouv=mix(1.,.07,clin);vec2 q=vec2(p.x,p.y-p.x*${f1(C.pente)});float haut=malin>.5?H*.22+q.x*.10:${f1(C.pau??99)}*H+q.x*${f1(C.pl||0)}; // malin : paupière droite, à mi-hauteur
     float d=length(q/vec2(W,H*ouv)),de=length(q/vec2(W+T,H*ouv+T));
     if(de<1.&&q.y<haut+T)c=noir;
     if(d<1.&&q.y<haut&&clin<.5){c=vec3(.99,.99,.975);vec2 g=abs(q-vec2(-.16*W,malin>.5?-.20*H:0.)-vec2(regard.x*s,regard.y));if(g.x<${f1(C.pw||.52)}&&g.y<${f1(C.ph||1.05)}&&clin<.5)c=vec3(.05,.035,.045);}}
   else{float q=p.x/W,y=p.y-(1.3-q*q*2.5);if(abs(q)<1.02&&abs(y)<.50-.18*abs(q))c=noir;}
  }
  // Bouche : lèvre continue ; ouverte, la bande entre les lèvres devient le fond de la gueule
  float my=bouche(b),t=recul(b),co=max(rire,croc*step(0.,b.x)),fin=mix(.62,1.,co),y=b.y-my;
  if(b.z>50.&&al<0.&&t<fin){float o=ouvre*smoothstep(1.,.80,t);
    if(o<.06){if(abs(y)<mix(.40,.24,t/fin))c=noir;}
    else{float k=(y+1.5)/1.95;if(y>-1.80&&y<.72)c=noir;if(k>0.&&k<1.){c=vec3(.33,.065,.085);if(k<.46-.10*x*x/14.+(x<.35?-.05:0.)&&x<4.4)c=x<.22?vec3(.80,.32,.33):vec3(.94,.46,.44);if(k>.70+abs(x-3.7)*.55&&b.z>ZN-9.)c=vec3(.99,.985,.96);}}
    if(x<.20&&b.z>ZN-3.&&y>(ouvre>.06?.5:0.)&&b.y<56.)c=noir;}
  if(al<0.&&co>.3&&b.z>50.&&abs(y-.1)<.62*co&&abs((t-1.)*14.+y*y*.5)<.21)c=noir;                     // fossette au coin
  if(croc>.5&&al<0.&&b.x>0.){float d=abs(b.z-(ZN-6.6)),h=-y;if(h>-.1&&h<1.75-d*1.75)c=(h<1.35-d*1.75&&h>.25)?vec3(.99,.985,.96):h<.25?noir:noir;}
  return c;`,E,`uniform float clin,joie,malin,rire,ouvre,croc;uniform vec2 regard;const float ZN=${f1(ZN)};
 float recul(vec3 b){return clamp((ZN-b.z)/(ZN-57.5),0.,1.3);}
 float bouche(vec3 b){float t=recul(b),k=max(rire,croc*step(0.,b.x)),x=abs(b.x);return 52.7-(.55+k*.55)*sin(min(1.,t*1.35)*3.14)+t*t*(.5+k*2.5)+.85*max(0.,1.-x/2.6)*step(t,.3);}`,
 `{vec3 b=base;float s=sign(b.x),x=abs(b.x),k=max(rire,croc*step(0.,b.x)),my=bouche(b),t=recul(b);
  float coin=exp(-pow((b.z-61.)/4.2,2.)-pow((b.y-my+.3)/3.6,2.))*step(3.,x);transformed.x+=s*coin*k*2.7;transformed.z+=coin*k*.6;                   // coins étirés
  float jo=exp(-pow((b.z-55.)/5.5,2.)-pow((b.y-58.)/3.6,2.))*smoothstep(4.,8.,x);transformed+=vec3(s*.5,1.5,1.3)*jo*k;                               // pommettes
  float m=clamp((my+.45-b.y)/1.95,0.,1.)*ouvre*smoothstep(1.02,.0,t)*step(48.,b.z);transformed.y-=m*6.6;transformed.z-=m*2.6;transformed.x*=1.-m*.10;}`);
// Oreilles en cornet
for(const s of[-1,1]){const p=[],ix=[],al=[],qu=[],K=18,L=14;for(let i=0;i<=L;i++)for(let j=0;j<=K;j++){const t=i/L,u=j/K*2-1,w=5.4*C.ol*Math.pow(1-t,.74)*(1+.30*Math.sin(t*3.14))+.02,th=u*1.4,sx=Math.sin(th)*w,f=-Math.cos(th)*w*.72;const pli=C.casse&&s>0?Math.max(0,t-.52):0;p.push(s*(8.2+C.oe*t+pli*7+sx*.95+f*.31),69.5+C.oh*(t-pli*1.75)-Math.abs(u)*(1-t)*1.5-(u*.95+.3)*(1-t)*2.4,46.5-2.5*t+pli*9-sx*.31+f*.95);al.push(1+t*254);qu.push((u+1)*127.5)}
 for(let i=0;i<L;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j;ix.push(a,a+1,a+K+1,a+1,a+K+2,a+K+1)}
 const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setIndex(ix);e.computeVertexNormals();e.setAttribute('al',B(Uint8Array.from(al),1,true));e.setAttribute('qu',B(Uint8Array.from(qu),1,true));
 piece(e,`const vec3 noir=vec3(.105,.075,.085);bool dedans=${s<0?'!':''}gl_FrontFacing;float t=al,br=n3(vec3(qu*20.,t*3.,2.)),e=abs(qu*2.-1.);if(!dedans)return t<.16+br*.12?vec3(.90,.44,.07):noir;if(e>.84-t*.14+(br-.5)*.16||t>.92)return noir;vec3 c=vec3(.99,.975,.94);if(e<.42*(1.-t)+(br-.5)*.25)c=vec3(.86,.84,.86);return c;`);
 const q=[],a=[],J=[];for(let k=0;k<11;k++){const bl=k<5,u=bl?(k-2)/2:(k-7.5)/2.5,h=(bl?8.5-Math.abs(u)*2.5:4.4-Math.abs(u)*.8)*(k%2?.8:1),X=8.4+u*(bl?3.1:5.2),Y=(bl?69.4:69)-u*2.6-Math.abs(u)*1.0,Z=(bl?43.6:46.2)-X*.22+1.6,w=bl?1:1.6,n=q.length/3;q.push(s*(X-w),Y,Z,s*(X+w),Y-.6,Z,s*(X+w*.8+u*.6),Y+h*.45,Z+.1,s*(X-w*.6+u*.6),Y+h*.5,Z+.1,s*(X+u*1.8),Y+h,Z-h*.28);a.push(...Array(5).fill(bl?200:60+k*7));J.push(n,n+1,n+2,n,n+2,n+3,n+3,n+2,n+4)}
 const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(q,3));m.setAttribute('normal',new T.Float32BufferAttribute(q.map((_,i)=>[s*.2,.5,.84][i%3]),3));m.setIndex(J);m.setAttribute('al',B(Uint8Array.from(a),1,true));piece(m,'return al>.7?vec3(.99,.975,.94):al>.40?vec3(.985,.60,.17):vec3(.955,.49,.075);')}
// Truffe
{const g=new T.SphereGeometry(1,36,26),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=y>0?1:1+y*.5;x*=2.7*l;z*=1.7;y=y>0?y*1.25:y*1.8;for(const s of[-1,1]){const d=Math.hypot((x-s*1.25)/.62,(y+.10)/.5);if(z>0&&d<1.5)z-=.38*Math.exp(-d*d*1.6)}p.setXYZ(i,x,y,z)}g.computeVertexNormals();
const o=piece(g,`float x=abs(b.x);vec2 q=vec2(x-1.25,b.y+.10);q=mat2(.82,.57,-.57,.82)*q;if(b.z>.2&&length(q/vec2(.60,.33))<1.)return vec3(.02,.012,.015);if(length((b.xy-vec2(-.55,.72))/vec2(.85,.26))<1.&&b.z>0.)return vec3(.62,.60,.64);return vec3(.15,.105,.12);`);o.position.set(0,57.6,ZN-.7)}
if(C.houpette)houpette(C.houpette,piece);
const jeter=R.jeter;return Object.assign(R,{M:E,tete,jeter})};

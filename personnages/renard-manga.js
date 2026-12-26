// Renard à tête manga : corps animé existant (sans son ancienne tête) + tête neuve portée par l'os de la tête.
window.STYLES=[
{nom:'Le complice',mot:'Museau court, joues rondes, grands yeux ronds',W:3.7,H:3.9,ey:62.4,ex:6.9,pente:.06,iris:['.98,.70,.16','.60,.22,.05'],oh:17,ol:1.25,oe:3,ye:0},
{nom:'Le costaud',mot:'Grosse mâchoire carrée de chien, regard posé',W:3.0,H:2.7,ey:61.8,ex:6.6,pente:.05,iris:['.95,.62,.14','.45,.18,.06'],oh:12.5,ol:1.35,oe:6,ye:.34,t:1.2},
{nom:'Le héros',mot:'Mèche et joues en pointes, yeux en amande',W:3.9,H:3.3,ey:62.0,ex:6.9,pente:.20,iris:['.55,.85,.42','.08,.36,.24'],oh:22,ol:1.15,oe:4.5,ye:.10}];
window.creerManga=no=>{
const{T,lire,matiere}=Peinture,C=STYLES[no],M=TETES3D[no],R=creerRenard(),os=R.os,f1=v=>(+v).toFixed(3);
const E={clin:R.E.clin,joie:R.E.joie,malin:{value:0},regard:{value:new T.Vector2()}},B=(a,k,n)=>new T.BufferAttribute(a,k,n),c100=s=>Float32Array.from(lire(s,Int16Array),v=>v/100);
// Retire l'ancienne tête : pièces, puis triangles du corps portés par l'os 6
while(os[6].children.length){const o=os[6].children[0];o.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose()}});os[6].remove(o)}
const peau=R.g.children.find(o=>o.isSkinnedMesh),g0=peau.geometry,I=g0.attributes.skinIndex.array,W=g0.attributes.skinWeight.array,p0=g0.attributes.base,ix0=g0.index.array,garde=[],vieux=i=>{let k=0;for(let j=0;j<4;j++)if(I[i*4+j]===6)k+=W[i*4+j]/255;return k>.6&&p0.getZ(i)>41};
for(let i=0;i<ix0.length;i+=3)if(!(vieux(ix0[i])||vieux(ix0[i+1])||vieux(ix0[i+2])))garde.push(ix0[i],ix0[i+1],ix0[i+2]);g0.setIndex(garde);
const inv=peau.skeleton.boneInverses[6],por=new T.Group();por.matrixAutoUpdate=false;por.matrix.copy(inv);const tete=new T.Group();{const k=C.t||1.16;tete.scale.setScalar(k);tete.position.set(0,57*(1-k),41*(1-k))}por.add(tete);os[6].add(por);
const piece=(g,coul,u={},decl='')=>{const n=g.attributes.position.count;g.attributes.base||g.setAttribute('base',g.attributes.position.clone());g.attributes.al||g.setAttribute('al',B(new Uint8Array(n),1,true));g.attributes.qu||g.setAttribute('qu',B(new Uint8Array(n),1,true));const o=new T.Mesh(g,matiere('vec3 couleur(vec3 b,vec3 nb,float al,float qu){'+coul+'}',u,decl));tete.add(o);return o};
const g=new T.BufferGeometry();g.setAttribute('position',B(c100(M.pos),3));g.setAttribute('base',B(c100(M.base),3));g.setAttribute('normal',B(Float32Array.from(lire(M.nor,Int8Array),v=>v/127),3));g.setAttribute('al',B(lire(M.al,Uint8Array),1,true));g.setIndex(B(lire(M.ix,Uint16Array),1));
const ZN=M.zn;
piece(g,`const vec3 pale=vec3(.875,.92,.90),noir=vec3(.10,.065,.075),orange=vec3(.955,.49,.075);float x=abs(b.x),s=sign(b.x),bord=(n3(b*.55)-.5)*3.2+(n3(b*1.7)-.5)*1.8,a=al<0.?.5:al;
  vec3 c=mix(orange,vec3(.985,.60,.17),step(.8,a)*.75);c=mix(c,vec3(.80,.37,.06),step(a,.16)*.75);
  c=mix(c,vec3(.80,.36,.055),step(74.8,b.y+bord*.3)*.55); // mèche plus foncée
  // Masque clair : museau, joues, mâchoire ; l'orange descend en pointe sur le nez
  float pont=2.6+max(0.,64.-b.z)*.42,li=b.z>57.?(x>pont+bord*.18||b.y<57.4?57.6+min(x-pont,3.)*.45-max(0.,b.z-62.)*.05:-9.):57.8-(57.-b.z)*.16;if(b.z<50.)li-=(50.-b.z)*.25;
  if(b.y<li+bord*.32)c=pale*(a<.3?.90:a>.8?1.05:1.);
  // Oeil manga, peint dans le plan du regard
  vec3 f=normalize(vec3(.46,.04,.88)),u=normalize(vec3(.88,0.,-.46)),v=cross(f,u);v*=sign(v.y);vec3 r=vec3(x,b.yz)-vec3(${f1(C.ex)},${f1(C.ey)},58.);vec2 p=vec2(dot(r,u),dot(r,v));
  if(al<0.&&dot(b,vec3(0,0,1))>48.&&dot(nb,vec3(s*f.x,f.yz))>.05&&abs(p.x)<7.&&abs(p.y)<8.5){
   const float W=${f1(C.W)},H=${f1(C.H)};float q=p.x/W,sl=p.x*${f1(C.pente)},k=max(0.,1.-pow(abs(q),2.5));
   float mal=malin,haut=sl+H*pow(k,.55)*mix(1.,.05,clin),bas=sl-H*.86*pow(k,.5)*mix(1.,.10,clin);
   haut=min(haut,sl+H*mix(9.,.34,max(mal,${f1(C.ye)}))+p.x*.02);bas=mix(bas,max(bas,sl-H*.62),mal);
   bool rit=joie>.5;
   if(!rit){bool in_=abs(q)<1.&&p.y<haut&&p.y>bas;
     if(in_){c=vec3(.99,.985,.97);vec2 g=p-vec2(-.10*W,.02*H+sl*.4)-vec2(regard.x*s,regard.y);float ry=H*.86,rx=min(W*.66,ry*.86);vec2 e=g/vec2(rx,ry);float d=length(e);
       if(d<1.){c=mix(vec3(${C.iris[1]}),vec3(${C.iris[0]}),smoothstep(.35,-.75,e.y));if(d>.88)c=vec3(.20,.09,.05);if(length(e*vec2(1.,.92)-vec2(0.,.08))<.52)c=vec3(.06,.03,.05);if(length((e-vec2(0.,-.62))/vec2(.55,.20))<1.&&d<.88)c=min(vec3(1.),c*1.35+.10);}
       vec2 hg=vec2(g.x*s,g.y);if(length((hg-vec2(-.34*rx,.42*ry))/vec2(.30*rx,.27*ry))<1.)c=vec3(1.);if(length(hg-vec2(.40*rx,-.42*ry))<.15*rx)c=vec3(1.);
       if(p.y>haut-H*.17)c*=vec3(.70,.72,.80);}
     // Cils : trait épais en haut, virgule au coin externe
     float ep=.26+.58*smoothstep(-1.1,.9,q);if(q>-1.06&&q<1.16&&abs(q)<1.&&p.y>=haut-.02&&p.y<haut+ep)c=noir;if(q>.86&&q<1.30&&abs(p.y-(sl-.05+(q-.86)*W*.55))<.62*(1.30-q)/.44)c=noir;
     if(abs(q)<.86&&p.y<=bas&&p.y>bas-.24-.12*q)c=mix(c,noir,.88);
     if(abs(q)<.75&&abs(p.y-(haut+ep+.75))<.15&&mal<.5)c*=.62;}
   else{float y=p.y-(1.5-pow(abs(q),2.)*2.7);if(abs(q)<1.12&&abs(y)<.62-.30*abs(q))c=noir;}
   // Sourcil : une virgule
   float bx=(p.x+.5)/(W*.66),by=H+2.1+mal*(s>0.?1.0:-.9)+joie*.7+sl*.6-bx*bx*.45;if(abs(bx)<.92&&abs(p.y-by)<.72*(1.-bx*.40)*sqrt(max(0.,1.-bx*bx*1.1)))c=vec3(.33,.13,.05);
  }
  // Bouche : trait net qui suit la mâchoire
  float t=clamp((${f1(ZN)}-b.z)/${f1(ZN-55.5)},0.,1.),jo=max(joie,malin*(s>0.?1.1:.15)),my=52.7-.55*sin(min(1.,t*1.6)*3.14)+t*t*(.9+jo*3.2)+.85*max(0.,1.-x/2.6)*step(t,.3);
  if(b.z>61.8-jo*6.&&nb.y<.75&&abs(b.y-my)<mix(.34,.20,t))c=noir;if(x<.20&&b.z>${f1(ZN-3)}&&b.y>my&&b.y<56.)c=noir;
  return c;`,E,'uniform float clin,joie,malin;uniform vec2 regard;');
// Oreilles en cornet
for(const s of[-1,1]){const p=[],ix=[],al=[],qu=[],K=18,L=14;for(let i=0;i<=L;i++)for(let j=0;j<=K;j++){const t=i/L,u=j/K*2-1,w=5.4*C.ol*Math.pow(1-t,.74)*(1+.30*Math.sin(t*3.14))+.02,th=u*1.4,sx=Math.sin(th)*w,f=-Math.cos(th)*w*.72;p.push(s*(8.2+C.oe*t+sx*.95+f*.31),69.5+C.oh*t-Math.abs(u)*(1-t)*1.5-(u*.95+.3)*(1-t)*2.4,46.5-2.5*t-sx*.31+f*.95);al.push(1+t*254);qu.push((u+1)*127.5)}
 for(let i=0;i<L;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j;ix.push(a,a+1,a+K+1,a+1,a+K+2,a+K+1)}
 const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setIndex(ix);e.computeVertexNormals();e.setAttribute('al',B(Uint8Array.from(al),1,true));e.setAttribute('qu',B(Uint8Array.from(qu),1,true));
 piece(e,`const vec3 noir=vec3(.105,.075,.085);bool dedans=${s<0?'!':''}gl_FrontFacing;float t=al,br=n3(vec3(qu*20.,t*3.,2.)),e=abs(qu*2.-1.);if(!dedans)return t<.16+br*.12?vec3(.90,.44,.07):noir;if(e>.84-t*.14+(br-.5)*.16||t>.92)return noir;vec3 c=vec3(.99,.975,.94);if(e<.42*(1.-t)+(br-.5)*.25)c=vec3(.86,.84,.86);return c;`);
 const q=[],a=[],J=[];for(let k=0;k<11;k++){const bl=k<5,u=bl?(k-2)/2:(k-7.5)/2.5,h=(bl?8.5-Math.abs(u)*2.5:4.4-Math.abs(u)*.8)*(k%2?.8:1),X=8.4+u*(bl?3.1:5.2),Y=(bl?69.4:69)-u*2.6-Math.abs(u)*1.0,Z=(bl?44.8:46.2)-X*.22+1.6,w=bl?1:1.6,n=q.length/3;q.push(s*(X-w),Y,Z,s*(X+w),Y-.6,Z,s*(X+w*.8+u*.6),Y+h*.45,Z+.1,s*(X-w*.6+u*.6),Y+h*.5,Z+.1,s*(X+u*1.8),Y+h,Z-h*.28);a.push(...Array(5).fill(bl?200:60+k*7));J.push(n,n+1,n+2,n,n+2,n+3,n+3,n+2,n+4)}
 const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(q,3));m.setAttribute('normal',new T.Float32BufferAttribute(q.map((_,i)=>[s*.2,.5,.84][i%3]),3));m.setIndex(J);m.setAttribute('al',B(Uint8Array.from(a),1,true));piece(m,'return al>.7?vec3(.99,.975,.94):al>.40?vec3(.985,.60,.17):vec3(.955,.49,.075);')}
// Truffe
{const g=new T.SphereGeometry(1,36,26),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=y>0?1:1+y*.5;x*=2.7*l;z*=1.7;y=y>0?y*1.25:y*1.8;for(const s of[-1,1]){const d=Math.hypot((x-s*1.25)/.62,(y+.10)/.5);if(z>0&&d<1.5)z-=.38*Math.exp(-d*d*1.6)}p.setXYZ(i,x,y,z)}g.computeVertexNormals();
const o=piece(g,`float x=abs(b.x);vec2 q=vec2(x-1.25,b.y+.10);q=mat2(.82,.57,-.57,.82)*q;if(b.z>.2&&length(q/vec2(.60,.33))<1.)return vec3(.02,.012,.015);if(length((b.xy-vec2(-.55,.72))/vec2(.85,.26))<1.&&b.z>0.)return vec3(.62,.60,.64);return vec3(.15,.105,.12);`);o.position.set(0,57.6,ZN-.7)}
const jeter=R.jeter;return Object.assign(R,{M:E,tete,jeter})};

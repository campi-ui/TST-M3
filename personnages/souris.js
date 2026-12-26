// La souris : même gouache que le renard (peinture.js), pelage en milliers de petites mèches rondes, salopette.
window.TETES_CHOIX=window.VARIANTES=[
{nom:'La candide',mot:'Tête large aux joues, oreilles rondes, la plus proche de ton image',R:5.9,ox:6.6,oy:36.0,inc:.80},
{nom:'La joufflue',mot:'Joues très larges, front bas, petites oreilles',R:4.7,ox:6.9,oy:35.4,inc:.80},
{nom:'La curieuse',mot:'Petit museau qui avance, oreilles dressées',R:5.5,ox:5.4,oy:37.0,inc:.42,al:1.25},
{nom:'Les grandes oreilles',mot:'Immenses oreilles, petite tête',R:8.6,ox:6.0,oy:35.2,inc:.78},
{nom:'L’ébouriffée',mot:'Une houpette comme le renard, une oreille pliée',R:6.0,ox:6.6,oy:36.0,inc:.74,houp:1,pli:1},
{nom:'Les yeux ronds',mot:'Grosse tête ronde, yeux immenses',R:5.5,ox:7.2,oy:37.0,inc:.78}];
window.creerSouris=no=>{const{T,lire,matiere}=Peinture,C=VARIANTES[no],M=CORPS_SOURIS[C.corps||0],H=TETES_SOURIS[C.tete??no],f1=v=>(+v).toFixed(3),V=(x,y,z)=>new T.Vector3(x,y,z);
const E={clin:{value:0},temps:{value:0},regard:{value:new T.Vector2()}},g=new T.Group(),buste=new T.Group(),tete=new T.Group(),queue=new T.Group(),aJeter=[];g.add(buste);tete.position.y=M.yt+(M.nk||0);tete.scale.setScalar(C.th||1);queue.position.set(0,M.yq,M.zq);buste.add(tete,queue);
let gr=77+no;const al=(a=0,b=1)=>{gr=gr*16807%2147483647;return a+(b-a)*gr/2147483647};
const BA=(a,k,n)=>new T.BufferAttribute(a,k,n),brut=m=>{const g=new T.BufferGeometry();g.setAttribute('position',BA(Float32Array.from(lire(m.pos,Int16Array),v=>v/500),3));g.setAttribute('normal',BA(Float32Array.from(lire(m.nor,Int8Array),v=>v/127),3));g.setIndex(BA(lire(m.ix,Uint16Array),1));if(m.poil)g.userData.poil=lire(m.poil,Uint8Array);if(m.qu)g.setAttribute('qu',BA(lire(m.qu,Uint8Array),1,true));return g};
const piece=(ou,g,coul,decl='',bouge='')=>{const n=g.attributes.position.count;g.attributes.base||g.setAttribute('base',g.attributes.position.clone());for(const a of['al','qu'])g.attributes[a]||g.setAttribute(a,BA(new Uint8Array(n),1,true));const m=matiere('vec3 couleur(vec3 b,vec3 nb,float al,float qu){'+coul+'}',E,'uniform float clin,temps;uniform vec2 regard;'+decl,bouge),o=new T.Mesh(g,m);aJeter.push(g,m);ou.add(o);return o};
// Pelage velours : mèches très courtes en feuille, couchées dans le sens du poil, éclairées comme la peau (pas de facettes)
const pousser=(g,{pas=1,l=1.9,la=.30,leve=.30,sens,qui=()=>1})=>{const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array,F=g.userData.poil,cum=[0],a=V(),b=V(),c=V(),n=V(),p=V(),f=V(),t=V(),pos=[],nor=[],base=[],A=[],Q=[],ix=[];const lisP=(i,o,X)=>o.set(X[i*3],X[i*3+1],X[i*3+2]);
 for(let i=0;i<I.length;i+=3){lisP(I[i],a,P);lisP(I[i+1],b,P);lisP(I[i+2],c,P);cum.push(cum.at(-1)+b.sub(a).cross(c.sub(a)).length()/2)}const nb=Math.round(cum.at(-1)/pas);
 for(let k=0;k<nb;k++){const w=(k+al())/nb*cum.at(-1);let lo=0,hi=cum.length-1;while(hi-lo>1){const m=lo+hi>>1;cum[m]<=w?lo=m:hi=m}let u=al(),v=al();if(u+v>1){u=1-u;v=1-v}const j=[I[lo*3],I[lo*3+1],I[lo*3+2]],W=[1-u-v,u,v];p.set(0,0,0);n.set(0,0,0);let q=0;j.forEach((x,m)=>{p.addScaledVector(lisP(x,a,P),W[m]);n.addScaledVector(lisP(x,b,N),W[m]);q+=(F?F[x]/255:1)*W[m]});q*=qui(p);if(q<.12||al()>q*3)continue;n.normalize();
  const L=l*(.35+.65*q)*al(.75,1.25),e=la*L*al(.8,1.2);sens(p,f);f.x+=al(-.35,.35);f.y+=al(-.35,.35);f.z+=al(-.35,.35);f.addScaledVector(n,-f.dot(n)).normalize();t.crossVectors(n,f);const o=pos.length/3,h=al(.5,1.4)*leve*L,co=al(-.3,.3)*e*2;
  for(const[s,r,z]of[[0,-.55,-.12],[0,.55,-.12],[.38,-1,.62],[.38,1,.62],[.76,-.62,1.0],[.76,.62,1.0],[1,0,.92]]){pos.push(p.x+f.x*L*s+t.x*(e*r+co*s*s)+n.x*h*z,p.y+f.y*L*s+t.y*(e*r+co*s*s)+n.y*h*z,p.z+f.z*L*s+t.z*(e*r+co*s*s)+n.z*h*z);nor.push(n.x,n.y,n.z);base.push(p.x,p.y,p.z);Q.push(s*255)}
  const x=1+al()*254;A.push(x,x,x,x,x,x,x);ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4,o+3,o+5,o+4,o+4,o+5,o+6)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setAttribute('base',new T.Float32BufferAttribute(base,3));G.setAttribute('al',BA(Uint8Array.from(A),1,true));G.setAttribute('qu',BA(Uint8Array.from(Q),1,true));G.setIndex(ix);return G};
const PELAGE=`const vec3 brun=vec3(.915,.665,.330),miel=vec3(.955,.745,.420),ombreP=vec3(.865,.590,.265),creme=vec3(.965,.865,.570),patte=vec3(.80,.52,.24),noir=vec3(.085,.055,.060);
 vec3 poil(float a,float t){a=a<0.?.5:a;vec3 c=mix(brun,miel,step(.76,a)*.55);c=mix(c,ombreP,step(a,.16)*.50);return mix(c,miel,smoothstep(.5,1.,t)*.25);}`;
const bas=(p,f)=>f.set(p.x*.05,-1,.05);
// Corps, bras, pieds
{const G=brut(M.corps),c=`float bo=(n3(b*.8)-.5)*2.2;vec3 c=poil(al,al<0.?0.:qu);if(b.z>0.&&abs(b.x)<1.7+bo*.4&&b.y>${f1(M.yw-.4)})c=creme*(al>=0.&&al<.25?.95:1.);return c;`;piece(buste,G,c,PELAGE);piece(buste,pousser(G,{pas:.20,l:1.15,sens:bas}),c,PELAGE)}
const bras=[1,-1].map(s=>{const o=new T.Group(),i=new T.Group(),G=brut(M.bras);o.scale.x=s;i.position.set(...M.ep);o.add(i);buste.add(o);G.translate(...M.ep.map(v=>-v));const c=`return al<0.?mix(poil(al,0.),patte,smoothstep(.1,.9,qu)):poil(al,qu);`;piece(i,G,c,PELAGE);piece(i,pousser(G,{pas:.12,l:.62,sens:(p,f)=>f.set(1,-.9,.3)}),c,PELAGE);return i});
for(const s of[1,-1]){const o=new T.Group();o.scale.x=s;g.add(o);piece(o,brut(M.pied),'return mix(patte,vec3(.87,.60,.30),step(.55,n3(b*1.2)))*(b.y<.3?.86:1.);',PELAGE)}
// Salopette : toile bleue, coutures, poche, revers, pièce au genou, boutons
piece(buste,brut(M.salo),`const vec3 toile=vec3(.20,.43,.53),clair=vec3(.31,.55,.63),fonce=vec3(.13,.31,.41),fil=vec3(.95,.80,.52);float br=n3(b*vec3(1.1,2.4,1.1)),bord=qu*2.;vec3 c=mix(toile,clair,step(.62,br)*.6);c=mix(c,fonce,step(br,.26)*.6);
 bool av=b.z>0.;float x=abs(b.x);if(b.y<${f1(M.yc+1.46)}){c=mix(clair,vec3(.42,.65,.71),step(.5,br));if(b.y>${f1(M.yc+1.3)})c=fonce;}
 float a=atan(b.x,b.z)*6.;if(b.y>${f1(M.yw-4)}&&abs(bord-.34)<.06&&fract((b.y>${f1(M.yw-1)}&&b.y<${f1(M.yw+.3)}&&x>${f1(M.bw-.1)}?a:(b.y+b.x)*1.2))<.62)c=fil;                  // couture du bord
 vec2 p=vec2(x-${f1(1.55*M.pk)},abs(b.y-${f1(M.yw+1.3*M.pk)})-${f1(1.2*M.pk)});float d=max(p.x,p.y);if(av&&d<.12&&b.y<${f1(M.yw+2.7*M.pk)}){c=mix(c,clair,.45);if(d>-.02)c=fonce;if(abs(d+.27)<.055&&fract((b.x+b.y)*1.4)<.62)c=fil;} // poche
 if(av&&x<.07&&b.y<${f1(M.yw-.4)}&&b.y>${f1(Math.max(M.yw-4.4,M.yc+2))})c=fonce;
 vec2 k=b.xy-vec2(${f1(-M.lx+.1)},${f1((M.yc+M.yw)/2-.5)});k=mat2(.98,.17,-.17,.98)*k;float q=max(abs(k.x)-1.1,abs(k.y)-1.05);if(av&&q<0.){c=mix(vec3(.90,.55,.30),vec3(.95,.66,.38),step(.5,fract(k.x*1.1))*.6+step(.5,fract(k.y*1.1))*.4);if(q>-.33&&q<-.18&&fract((k.x+k.y)*1.7)<.55)c=fil;} // pièce au genou
 return c;`);
{const G=M.salo,P=lire(G.pos,Int16Array);for(const s of[1,-1]){let z=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]/500-s*(M.sx+.05))<.4&&Math.abs(P[i+1]/500-M.yb+.7)<.4)z=Math.max(z,P[i+2]/500);const b=new T.SphereGeometry(.62,20,14);b.scale(1,1,.42);const o=piece(buste,b,'float r=length(b.xy);if(length(vec2(abs(b.x)-.17,b.y))<.085)return vec3(.42,.24,.10);return r>.47?vec3(.80,.55,.20):vec3(.96,.75,.33);');o.position.set(s*(M.sx+.05),M.yb-.7,z+.08);o.rotation.x=-.25}}
// Queue
{const L=[[0,0,0],[-1.2,-2.2,-2.6],[-3.6,-4.6,-5.0],[-7.2,-5.0,-6.6],[-9.8,-1.8,-7.0],[-11.2,2.0,-6.8],[-14.2,3.4,-6.4]].map(p=>V(...p)),cu=new T.CatmullRomCurve3(L),A=70,Q=10,G=new T.TubeGeometry(cu,A,1,Q),P=G.attributes.position,qu=[];for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const k=i*(Q+1)+j,t=i/A,c=cu.getPointAt(t),r=.42*(1-t)+.16;P.setXYZ(k,c.x+(P.getX(k)-c.x)*r,c.y+(P.getY(k)-c.y)*r,c.z+(P.getZ(k)-c.z)*r);qu.push(t*255)}G.setAttribute('qu',BA(Uint8Array.from(qu),1,true));
piece(queue,G,'return mix(patte,vec3(.87,.60,.30),step(.55,n3(b*1.1)));',PELAGE,'{float w=base.z*-.08;transformed.x+=sin(temps*1.7-w*2.4)*w*w*1.7;transformed.y+=sin(temps*1.1-w*2.)*w*w*.7;}')}
// Écharpe de laine rouge : deux tours autour du cou, un long pan et un petit dans le dos, à l'opposé de la queue. base = (travers, long, épaisseur)
if(C.echarpe){const y0=M.yt+.35,LAINE='const vec3 rouge=vec3(.80,.17,.13),vif=vec3(.90,.27,.19),sombre=vec3(.60,.10,.10);',
 maille='float cote=sin(b.x*7.5),m=n3(vec3(b.x*1.3,b.y*.9,b.z+2.));vec3 c=mix(rouge,vif,step(.60,m)*.65);c=mix(c,sombre,step(m,.24)*.55);if(cote<-.62)c=mix(c,sombre,.55);',
 finir=(G,B)=>{G.setAttribute('base',new T.Float32BufferAttribute(B,3));G.computeVertexNormals();return G};
 [[0,2.45,.92,.92,-.10,0],[1.25,2.12,.85,.82,.13,5]].forEach(([dy,R,ex,ey,pen,gr])=>{const nA=72,nB=18,p=[],B=[],ix=[];for(let i=0;i<=nA;i++)for(let j=0;j<=nB;j++){const a=i/nA*Math.PI*2,f=j/nB*Math.PI*2,pli=1+.10*Math.sin(a*3+gr)+.05*Math.sin(a*7+gr),q=R+Math.cos(f)*ex*pli;p.push(Math.sin(a)*q,y0+dy+Math.sin(f)*ey*pli+pen*Math.cos(a)*2+.10*Math.sin(a*2+gr),Math.cos(a)*q*.97);B.push(j/nB*5.0,Math.sin(a)*3+gr,Math.cos(a)*3);if(i<nA&&j<nB){const k=i*(nB+1)+j,l=k+nB+1;ix.push(k,l,k+1,k+1,l,l+1)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setIndex(ix);piece(buste,finir(G,B),maille+'return c;',LAINE)});
 const pan=(pts,l0,l1,ph,gr)=>{const cu=new T.CatmullRomCurve3(pts.map(p=>V(...p))),L=cu.getLength(),nA=64,nB=20,p=[],B=[],Q=[],ix=[],w=V(),n=V();for(let i=0;i<=nA;i++){const t=i/nA,c=cu.getPointAt(t),d=cu.getTangentAt(t),la=l0+(l1-l0)*Math.min(1,t*1.6);w.set(1,0,.16*Math.sin(t*5+gr));w.addScaledVector(d,-w.dot(d)).normalize();n.crossVectors(d,w);
   for(let j=0;j<=nB;j++){const a=j/nB*Math.PI*2,u=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.6),v=Math.sin(a)*.24+.10*Math.sin(u*2.6+t*4+gr);p.push(c.x+w.x*u*la+n.x*v,c.y+w.y*u*la+n.y*v,c.z+w.z*u*la+n.z*v);B.push(u*la,t*L,gr);Q.push(t*255);if(i<nA&&j<nB){const k=i*(nB+1)+j,l=k+nB+1;ix.push(k,k+1,l,k+1,l+1,l)}}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('qu',BA(Uint8Array.from(Q),1,true));G.setIndex(ix);
  piece(buste,finir(G,B),`float bout=${f1(L)}-b.y;if(bout<1.25&&abs(fract(b.x*1.9+.25)-.5)>.30+.1*bout/1.25-.06)discard;`+maille+'if(bout<1.35)c=mix(c,sombre,step(1.15,bout)*.7);return c;',LAINE,
   `{float w=qu*qu;transformed.x+=sin(temps*1.5-qu*3.+${f1(ph)})*w*.75;transformed.z-=(.5+.5*sin(temps*1.9-qu*3.6+${f1(ph)}))*w*1.0;}`)};
 pan([[.9,y0+.7,-2.2],[1.0,y0-.2,-3.35],[1.15,y0-3,-3.75],[1.5,y0-7,-4.25],[2.0,y0-10.2,-4.9],[2.7,y0-13,-6.0]],.95,1.45,0,1);
 pan([[-.3,y0+.6,-2.1],[-.5,y0-.3,-3.2],[-.75,y0-2.6,-3.5],[-1.1,y0-5.6,-4.0]],.85,1.2,1.7,3);
 const N=new T.SphereGeometry(1,28,20);N.scale(1.35,1.1,.85);{const P=N.attributes.position,B=[];for(let i=0;i<P.count;i++)B.push(P.getX(i)*.9+P.getY(i)*.5,P.getY(i),P.getZ(i));finir(N,B)}const o=piece(buste,N,maille+'return c;',LAINE);o.position.set(.35,y0+.35,-3.15);o.rotation.set(.15,0,-.25)}   // nœud
// Tête
const ZN=H.zn,MY=H.my,G=brut(H),VISAGE=PELAGE+`const vec2 O=vec2(${f1(H.ex)},${f1(H.ey)}),D=vec2(${f1(H.W)},${f1(H.H)});const float ZN=${f1(ZN)},MY=${f1(MY)};`;
const peindre=`float x=abs(b.x),s=sign(b.x),bo=(n3(b*.7)-.5)*1.1+(n3(b*2.1)-.5)*.5;vec3 c=poil(al,al<0.?0.:qu);
 float cl=length(vec2(x,(b.y-MY)*(b.y>MY?.95:.50)))-3.15;${H.of?'cl=b.y-28.0+(ZN-b.z)*.56+max(0.,x-2.2)*.22;':''}if(b.z>1.&&cl<bo*.5)c=creme*(al>=0.&&al<.2?.96:1.);                                   // goutte claire du museau au cou
 float jo=length(${H.of?'vec2((b.z-4.6)*.62,(b.y-27.0)*1.35)':'vec2((x-O.x-1.5)*.8,(b.y-O.y+D.y+1.0)*1.5)'});if(b.z>1.&&jo<1.55+bo*.4&&cl>.3)c=mix(c,vec3(.96,.50,.24),.42);                    // joues
 if(al<0.&&b.z>1.){vec3 f=normalize(vec3(${H.of?H.of.map(f1):'.40,.02,.91'})),u=normalize(vec3(f.z,0.,-f.x)),v=cross(f,u);v*=sign(v.y);vec3 r=vec3(x,b.yz)-vec3(${H.op?H.op.map(f1):`O,${f1(H.ze+.5)}`});vec2 p=vec2(dot(r,u),dot(r,v));
  if(dot(vec3(nb.x*s,nb.yz),f)<.25)p.x=99.;float ou=mix(1.,.05,clin),de=length(p/vec2(D.x+.16,D.y*ou+.16)),d=length(p/vec2(D.x,D.y*ou));
  if(clin>.6){float q=p.x/D.x,y=p.y+D.y*.10+(1.-q*q)*.9;if(abs(q)<1.&&abs(y)<.27-.12*abs(q))c=noir;}
  else{if(de<1.)c=noir;if(d<1.){c=vec3(.995,.99,.975);vec2 w=${H.of?'vec2(p.x*s,p.y)-regard-vec2(-.21*D.x*s,.03*D.y)':'vec2(p.x*s,p.y)-regard-vec2(-.17*D.x,.05*D.y)'};                                    // grand rond noir, croissant blanc
    if(length(w/vec2(D.x*.84,D.y*.88))<1.)c=vec3(.055,.035,.045);if(length((w-vec2(-.26*D.x,.36*D.y))/vec2(D.x*.20,D.y*.18))<1.)c=vec3(1.);}}}
 if(al<0.&&b.z>ZN-3.5){float q=b.x/${H.of?'1.9':'1.25'},y=b.y-(MY-1.15+q*q*${H.of?'.75':'.38'});if(abs(q)<1.&&abs(y)<.125-.05*abs(q))c=vec3(.36,.17,.10);}                       // petit sourire
 return c;`;
G.translate(0,0,0);const boite=new T.Group();boite.position.y=-21.4;tete.add(boite);piece(boite,G,peindre,VISAGE);
const sensTete=(p,f)=>{f.set(p.x*1.1,p.y-MY-1,(p.z-ZN)*.9).normalize();const k=Math.max(0,Math.min(1,(32-p.y)/8));f.x+=Math.sign(p.x)*k*.35;f.y-=k*1.1;f.z-=.25};
piece(boite,pousser(G,{pas:.17,l:1.15,la:.32,leve:.22,sens:sensTete}),peindre,VISAGE);
{const P=G.attributes.position.array,surf=(x,y)=>{let z=0;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-x)<.4&&Math.abs(P[i+1]-y)<.4)z=Math.max(z,P[i+2]);return z};
 // Tout petit nez, moustaches blanches
 const n=new T.SphereGeometry(1,28,20);n.scale(...(H.of?[.95,.68,.72]:[.72,.46,.5]));piece(boite,n,'if(length((b.xy-vec2(-.2,.18))/vec2(.24,.1))<1.&&b.z>0.)return vec3(.78,.50,.42);return vec3(.36,.13,.12);').position.set(0,MY+(H.of?1.25:.95),surf(0,MY+(H.of?1.2:.95))+(H.of?-.12:.12));
 for(const s of[-1,1]){
  if(H.of){const q=new T.SphereGeometry(1,18,10);q.scale(.95,.21,.16);const o=piece(boite,q,'return vec3(.55,.28,.11);'),y=36.9;o.position.set(s*4.3,y,surf(s*4.3,y)+.22);o.rotation.set(-.75,s*.45,-s*.32)}   // petits sourcils
  for(let k=0;k<3;k++){const y=MY+.5-k*.85,x=3.1+k*.1,z=surf(s*x,y)-.1,a=.14-k*.26,L=(H.of?[[s*x,y-.6,z],[s*(x+4.4),y-.1+a*4.2,z-1.4],[s*(x+8.6-k*.8),y-.9+a*9.2,z-7.6]]:[[s*x,y,z],[s*(x+4.6),y+a*4.6+.7,z+.6],[s*(x+9.6-k*.7),y+a*9.6-.2,z-1.6]]).map(p=>V(...p)),cu=new T.QuadraticBezierCurve3(...L),w=new T.TubeGeometry(cu,18,1,5),p=w.attributes.position;for(let i=0;i<=18;i++)for(let j=0;j<=5;j++){const m=i*6+j,c=cu.getPointAt(i/18),r=.13*(1-i/18*.75);p.setXYZ(m,c.x+(p.getX(m)-c.x)*r,c.y+(p.getY(m)-c.y)*r,c.z+(p.getZ(m)-c.z)*r)}piece(boite,w,'return vec3(1.,.985,.94);')}}}
// Oreilles : coupes rondes, rose dedans, pelage dehors
const oreilles=[-1,1].map(s=>{const R=C.R,o=new T.Group();o.position.set(s*C.ox,C.oy,-1.2);boite.add(o);const pr=[[0,-.20],[.35,-.17],[.65,-.06],[.86,.08],[.96,.15],[1,.12],[.99,.03],[.9,-.12],[.65,-.27],[.35,-.36],[0,-.39]],L=[];const cu=new T.CatmullRomCurve3(pr.map(([r,z])=>V(r*R,z*R,0)));for(let i=0;i<=40;i++){const p=cu.getPoint(i/40);L.push(new T.Vector2(Math.max(0,p.x),p.y))}
 const G=new T.LatheGeometry(L,56),P=G.attributes.position,qu=[],po=[];for(let i=0;i<P.count;i++){let x=P.getX(i),z=P.getY(i),y=-P.getZ(i);const j=i%41,t=(y/R+1)/2,m=Math.min(1,t/.55);x*=.60+.40*m*m*(3-2*m);y*=C.al||1;y+=R*.80*(C.al||1);z+=(1-t)*(1-t)*-.6;if(C.pli&&s>0){const y0=R*.86,rb=R*.26,d=y-y0+x*.18;if(d>0){const a=Math.min(d/rb,2.35),q=d-a*rb;y=y0-x*.18+rb*Math.sin(a)+q*Math.cos(a);z+=rb*(1-Math.cos(a))+q*Math.sin(a)}}P.setXYZ(i,x,y,z);qu.push(j<18?255:0);po.push(j<19?0:255)}
 G.computeVertexNormals();{const N=G.attributes.normal;let q=0;for(let i=0;i<N.count;i++)if(i%41>25)q+=N.getZ(i);if(q>0){for(let i=0;i<N.array.length;i++)N.array[i]*=-1}}G.setAttribute('qu',BA(Uint8Array.from(qu),1,true));G.userData.poil=Uint8Array.from(po);
 const c=`if(al<0.&&qu>.5){float r=length(vec2(b.x,b.y-${f1(R*.8*(C.al||1))}))/${f1(R)},w=n3(b*.7);float t=n3(vec3(b.x*2.2+b.y*.5,b.y*.35,3.));vec3 c=mix(vec3(.80,.50,.21),vec3(.86,.58,.27),step(.5,t));c=mix(c,vec3(.80,.40,.17),step(.70,n3(vec3(b.x*1.5+4.,b.y*.3,1.)))*.6);return r>.80+(w-.5)*.06?miel:c;}return poil(al,al<0.?0.:qu);`;
 piece(o,G,c,PELAGE);piece(o,pousser(G,{pas:.15,l:.85,leve:.18,sens:(p,f)=>f.set(p.x*.5,1,-.1)}),c,PELAGE);
 const J=new T.SphereGeometry(R*.30,14,10);J.translate(0,.9,.2);J.userData.poil=new Uint8Array(J.attributes.position.count).fill(255);piece(o,pousser(J,{pas:.55,l:2.1,la:.22,sens:(p,f)=>f.set(p.x*.5,1.2,.25)}),'return mix(miel,brun,step(al,.5)*.8);',PELAGE); // duvet au creux
 o.rotation.set(-.08,s*.30,-s*C.inc);return o});
if(C.houp){const J=new T.SphereGeometry(2.6,18,12);J.scale(1.,.6,1.1);J.translate(0,39.1,1.8);J.userData.poil=new Uint8Array(J.attributes.position.count).fill(255);piece(boite,pousser(J,{pas:1.1,l:4.6,la:.25,leve:.35,qui:p=>p.y>39.0?1:0,sens:(p,f)=>f.set(p.x*.95+.45,1.5,p.z*.3-.5)}),'vec3 c=poil(al,qu);return mix(c,ombreP,smoothstep(.75,.2,qu)*.45);',PELAGE)}
let t=al(0,9),pro=2,cl=0;return{g,tete,E,haut:M.yt+(M.nk||0)+(H.H>3.9&&(C.tete===6)?26.4:24.8)*(C.th||1),oreilles,jeter:()=>aJeter.forEach(o=>o.dispose()),maj:(dt,vif=true)=>{t+=dt;E.temps.value=t;const r=Math.sin(t*2.1);buste.scale.set(1+r*.006,1+r*.010,1+r*.008);tete.rotation.set(Math.sin(t*.8)*.03,Math.sin(t*.47)*.10,.05+Math.sin(t*.61)*.06);bras.forEach((b,i)=>b.rotation.set(Math.sin(t*2.1+i)*.03,0,Math.sin(t*1.05+i*2)*.035));oreilles.forEach((o,i)=>o.rotation.x=-.08+Math.pow(Math.max(0,Math.sin(t*1.3+i*2.2)),24)*.22);
 pro-=dt;if(pro<0){cl+=dt;E.clin.value=cl<.13?1:0;if(cl>.13){cl=0;pro=2+al()*3}}}}};

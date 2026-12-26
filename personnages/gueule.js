// Vraie gueule : la peau du museau est coupée le long des lèvres, puis on construit l'intérieur
// (lèvres, gencives, palais, plancher, gorge), les dents une par une et la langue. La mâchoire pivote au coin des lèvres.
window.Gueule=(()=>{const ZC=58.6,f1=v=>(+v).toFixed(3),lis=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
const recul=(z,ZN)=>Math.min(1.3,Math.max(0,(ZN-z)/(ZN-ZC))),ligne=(x,z,ZN)=>{const t=recul(z,ZN);return 52.7-.55*Math.sin(Math.min(1,t*1.35)*3.14159)+t*t*.5+.85*Math.max(0,1-Math.abs(x)/2.6)*(1-lis(.1,.3,t))};
// GLSL commun : ligne des lèvres, puis déformation (mac.x = part de mâchoire, mac.y = part de lèvre retroussable)
const decl=ZN=>`uniform float clin,joie,malin,rire,ouvre,croc,dent;uniform vec2 regard,coin,lev,clo;uniform vec3 pauD,pauG;const float ZN=${f1(ZN)},ZC=${f1(ZC)};
 float recul(vec3 b){return clamp((ZN-b.z)/(ZN-ZC),0.,1.3);}
 float bouche(vec3 b){float t=recul(b);return 52.7-.55*sin(min(1.,t*1.35)*3.14159)+t*t*.5+.85*max(0.,1.-abs(b.x)/2.6)*(1.-smoothstep(.1,.3,t));}`;
const bouge=ZN=>`{vec3 b=base;float s=sign(b.x),x=abs(b.x),cote=smoothstep(-1.2,1.2,b.x),k=max(rire,mix(coin.y,max(coin.x,croc),cote)),bab=mix(lev.y,max(lev.x,croc),cote),dy=b.y-bouche(b);
  if(mac.y<0.){float f=1.-smoothstep(0.,.45,ouvre),cr=bab*(1.-mac.x);transformed.y+=f*(mac.x>.5?mac.y*.62+.45:-mac.y*mix(.62,.45*smoothstep(ZN-6.,ZN-4.,b.z),cr)-cr*.35*(1.-smoothstep(ZN-6.,ZN-4.,b.z)));transformed.xz-=f*vec2(s*.5,.75)*(1.-cr);
   if(al>.5&&b.x>0.){float h=-mac.y;transformed.y+=dent*(-h*.46-.15);transformed+=vec3(.95,0.,1.75)*dent*smoothstep(.2,1.5,h)+vec3(.25,0.,.40)*dent;}}   // croc du haut sorti par-dessus la babine
                                  // gueule fermée : les dents s'emboîtent
  float A=ouvre*.50*mac.x,ca=cos(A),sa=sin(A);vec2 q=transformed.yz-vec2(${f1(ligne(9,ZC,72))},ZC);transformed.yz=vec2(${f1(ligne(9,ZC,72))},ZC)+vec2(q.x*ca-q.y*sa,q.y*ca+q.x*sa);
  objectNormal.yz=vec2(objectNormal.y*ca-objectNormal.z*sa,objectNormal.z*ca+objectNormal.y*sa);
  float ec=exp(-pow((b.z-ZC)/4.6,2.)-pow(dy/3.8,2.))*smoothstep(1.5,5.,x);transformed+=vec3(s*1.5,2.5,-.2)*ec*k;               // coins tirés vers le haut
  float jo=exp(-pow((b.z-55.)/5.,2.)-pow((b.y-58.6)/3.2,2.))*smoothstep(4.,8.,x);transformed+=vec3(s*.6,1.2,1.3)*jo*k;              // pommettes
  float lv=smoothstep(ZC-.2,ZC+5.4,b.z)*(1.-smoothstep(ZC+4.6,ZC+10.2,b.z))*smoothstep(1.,3.2,x)*exp(-max(0.,dy)/2.2)*max(0.,mac.y);transformed+=vec3(s*.35,1.75,0.)*lv*bab; // babine retroussée
 }`;
const couper=(g,ZN)=>{const P=[...g.attributes.position.array],Bs=[...g.attributes.base.array],N=[...g.attributes.normal.array],al=[...g.attributes.al.array],ix=g.index.array,yc=ligne(9,ZC,ZN),n0=al.length,F=new Float32Array(n0),mac=[];
 for(let i=0;i<n0;i++){const x=Bs[i*3],y=Bs[i*3+1],z=Bs[i*3+2];F[i]=y-ligne(x,z,ZN)||1e-4;if(Math.abs(F[i])<1e-3)F[i]=1e-3;let w=0;if(F[i]<0)w=z>ZC?1:lis(.1,1.5,Math.atan2(-F[i],ZC-z));mac.push(w,F[i]>0?1:0)}
 const vus={},liens={},J=[],pt=(a,b)=>{const c=a<b?a+'_'+b:b+'_'+a;if(vus[c])return vus[c];const t=F[a]/(F[a]-F[b]),m=(A)=>[0,1,2].map(k=>A[a*3+k]+(A[b*3+k]-A[a*3+k])*t),p=m(P),n=m(N),z=p[2],id=al.length,o={c,p,h:id,b:id};
  const mets=(w,l)=>{P.push(...p);Bs.push(...p);N.push(...n);al.push(0);mac.push(w,l)};if(z>ZC){mets(0,1);mets(1,0);o.b=id+1}else mets(.3,0);return vus[c]=o};
 for(let i=0;i<ix.length;i+=3){const v=[ix[i],ix[i+1],ix[i+2]],peau=v.every(k=>al[k]===0),s=v.map(k=>F[k]>0);if(!peau||s[0]===s[1]&&s[1]===s[2]||Math.max(...v.map(k=>P[k*3+2]))<ZC){J.push(...v);continue}
  let k=0;while(!(s[k]!==s[(k+1)%3]&&s[k]!==s[(k+2)%3]))k++;const a=v[k],b=v[(k+1)%3],c=v[(k+2)%3],p=pt(a,b),q=pt(a,c),A=s[k]?'h':'b',O=s[k]?'b':'h';J.push(a,p[A],q[A],p[O],b,c,p[O],c,q[O]);
  if(p.p[2]>ZC||q.p[2]>ZC){(liens[p.c]??=[]).push(q);(liens[q.c]??=[]).push(p)}}
 // Contour des lèvres, d'un coin à l'autre en passant sous la truffe
 let bout=Object.keys(liens).filter(c=>liens[c].length===1).map(c=>vus[c]).filter(o=>Math.abs(o.p[2]-ZC)<1.2).sort((a,b)=>a.p[0]-b.p[0])[0],ch=[],prec=null;while(bout){ch.push(bout.p);const s=liens[bout.c].find(o=>o!==prec&&!ch.includes(o.p));prec=bout;bout=s}
 const T=THREE,h=new T.BufferGeometry(),fa=(a,k)=>new T.Float32BufferAttribute(a,k);h.setAttribute('position',fa(P,3));h.setAttribute('base',fa(Bs,3));h.setAttribute('normal',fa(N,3));h.setAttribute('al',new T.BufferAttribute(Uint8Array.from(al),1,true));h.setAttribute('mac',fa(mac,2));h.setIndex(J);return{g:h,ch}};
const garnir=(ch,ZN,piece,E)=>{const T=THREE,D=decl(ZN),Bg=bouge(ZN),V=(x,y,z)=>new T.Vector3(x,y,z);
 // Contour rééchantillonné à pas constant ; s = distance le long des lèvres depuis le milieu
 let L=[0];for(let i=1;i<ch.length;i++)L.push(L[i-1]+Math.hypot(...ch[i].map((v,k)=>v-ch[i-1][k])));const tot=L.at(-1);let mi=0;ch.forEach((p,i)=>{if(p[2]>ch[mi][2]-.001&&Math.abs(p[0])<.6)mi=i});ch.forEach((p,i)=>{if(Math.abs(p[0])<Math.abs(ch[mi][0])&&p[2]>ZN-6)mi=i});const s0=L[mi];
 const en=s=>{let d=Math.min(tot,Math.max(0,s+s0)),i=1;while(i<L.length-1&&L[i]<d)i++;const t=(d-L[i-1])/(L[i]-L[i-1]||1);return V(...ch[i].map((v,k)=>ch[i-1][k]+(v-ch[i-1][k])*t))};
 const N=110,pts=[...Array(N+1)].map((_,i)=>en(-s0+tot*i/N));
 const cadre=s=>{const a=en(s-1.1),b=en(s+1.1),t=b.sub(a).setY(0).normalize(),n=V(t.z,0,-t.x),p=en(s);if(n.dot(V(-p.x,0,ZN-7-p.z))<0)n.negate();return{p,t,n}};
 const mets=(pos,ix,mac,qu,coul,al)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();g.setAttribute('mac',new T.Float32BufferAttribute(mac,2));g.setAttribute('qu',new T.BufferAttribute(Uint8Array.from(qu,v=>v*255),1,true));if(al)g.setAttribute('al',new T.BufferAttribute(Uint8Array.from(al),1,true));return piece(g,coul,E,D,Bg)};
 // Intérieur : anneaux qui rentrent depuis la lèvre. [retrait, hauteur, part vers l'axe]
 for(const bas of[0,1]){const S=bas?-1:1,an=[[0,0,0],[.30,.10,0],[.62,.75,0],[.85,1.15,0],[1.0,.62,0],[1.75,.72,0],[2.1,1.25,.12],[2.2,1.75,.45],[2.2,2.05,.78],[2.2,2.15,1]],K=an.length,pos=[],mac=[],qu=[],ix=[];
  for(let i=0;i<=N;i++){const s=-s0+tot*i/N,c=cadre(s),fin=Math.min(1,Math.min(i,N-i)/22);an.forEach(([r,h,x],k)=>{const q=pts[i].clone().addScaledVector(c.n,Math.min(r*(.25+.75*fin),Math.abs(pts[i].x)+3));q.y+=S*h*(.08+.92*fin)*(bas?.82:1);if(!bas&&k>1){const m=4.7;if(Math.abs(q.x)>m)q.x=Math.sign(q.x)*(m+(Math.abs(q.x)-m)*.15)}q.x*=1-x;q.z+=(Math.min(q.z,ZN-5.5)-q.z)*x;pos.push(q.x,q.y,q.z);mac.push(bas,bas?0:k<3?1:0);qu.push(k/(K-1))})}
  for(let i=0;i<N;i++)for(let k=0;k<K-1;k++){const a=i*K+k;bas?ix.push(a,a+1,a+K,a+1,a+K+1,a+K):ix.push(a,a+K,a+1,a+1,a+K,a+K+1)}
  const o=pos.length/3;pos.push(0,ligne(9,ZC,ZN)+S*.2,ZC-7);mac.push(.5,0);qu.push(1);for(const i of[0,N])for(let k=0;k<K-1;k++)ix.push(i*K+k,i*K+k+1,o);
  mets(pos,ix,mac,qu,`float br=n3(b*vec3(1.6,1.6,.9)),r=qu*9.;vec3 c=r<1.4?vec3(.10,.065,.075):r<5.4+br*.5?mix(vec3(.80,.36,.38),vec3(.93,.52,.51),step(.52,br)):mix(vec3(.60,.20,.23),vec3(.70,.27,.29),step(.5,fract(b.z*.62+abs(b.x)*.10+br*.25)));
   return r<1.4?c:mix(vec3(.17,.035,.055),c,smoothstep(ZC-1.,ZC+9.5,b.z));`)}
 // Dents : [distance au milieu, hauteur, demi-largeur, épaisseur, genre] ; genre 0 incisive, 1 croc, 2 molaire pointue
 const H=[[.42,1.05,.40,.30,0],[1.24,1.10,.41,.30,0],[2.06,1.30,.43,.34,0],[3.55,2.85,.78,.62,1],[5.35,1.25,.72,.36,2],[7.0,1.55,.86,.40,2],[8.9,1.95,1.02,.46,2],[10.75,1.6,.90,.44,2],[12.4,1.2,.72,.40,2]],
  Bs=[[.36,.90,.34,.28,0],[1.05,.95,.35,.28,0],[1.72,1.05,.36,.30,0],[2.72,2.55,.66,.54,1],[4.55,1.0,.62,.34,2],[6.1,1.3,.76,.38,2],[7.9,1.65,.94,.42,2],[9.7,1.15,.78,.40,2]],pos=[],mac=[],qu=[],ix=[],al=[];
 for(const[bas,li]of[[0,H],[1,Bs]])for(const m of[-1,1])li.forEach(([s,h,w,e,ge],j)=>{const c=cadre(m*s),S=bas?1:-1,ar=c.t.clone().multiplyScalar(m),o=pos.length/3,R=10,Q=16,ra=c.p.clone().addScaledVector(c.n,ge===1?1.18:1.32);ra.y-=S*.95;h+=.55;
  for(let i=0;i<=R;i++){const t=i/R,pr=ge===1?Math.pow(1-Math.pow(t,1.5),.80):ge===0?Math.pow(1-Math.pow(t,5),.6):Math.pow(1-Math.pow(t,1.35),.82),q=ra.clone();q.y+=S*h*t;if(ge===1)q.addScaledVector(ar,.55*t*t).addScaledVector(c.n,-.32*Math.sin(t*2.6));if(ge===2)q.addScaledVector(ar,.22*t);
   for(let k=0;k<Q;k++){const a=k/Q*2*Math.PI,x=q.clone().addScaledVector(c.t,Math.cos(a)*w*pr).addScaledVector(c.n,Math.sin(a)*e*(ge===0?1-t*.55:pr));pos.push(x.x,x.y,x.z);mac.push(bas,-h*t-.01);qu.push(t);al.push(ge===1&&!bas?255:0)}}
  for(let i=0;i<R;i++)for(let k=0;k<Q;k++){const a=o+i*Q+k,b=o+i*Q+(k+1)%Q;ix.push(a,b,a+Q,b,b+Q,a+Q)}});
 mets(pos,ix,mac,qu,`float br=n3(b*vec3(2.2,1.1,2.2));vec3 c=mix(mix(vec3(.90,.80,.62),vec3(.96,.92,.82),max(croc,max(max(lev.x,lev.y),dent))),vec3(.995,.975,.92),smoothstep(.16,.46,qu+(br-.5)*.2));return c*mix(.74,1.,smoothstep(ZC,ZC+5.,b.z));`,al);
 // Langue : large, creusée au milieu, bout arrondi et relevé
 {const pos=[],mac=[],qu=[],ix=[],A=30,Q=28,z0=ZC-3,z1=ZN-4.3,demi=z=>{let m=9;for(const p of pts)if(Math.abs(p.z-Math.max(z,ZC+.3))<.5)m=Math.min(m,Math.abs(p.x));return m};
  for(let i=0;i<=A;i++){const t=i/A,z=z0+(z1-z0)*t,w=Math.max(.02,Math.min(3.5,demi(z)-2.0)*Math.sqrt(Math.max(0,1-Math.pow(t,5)))),y=ligne(9,Math.max(z,ZC),ZN)-.95+1.15*Math.sin(t*2.7)+.35*t*t,ep=.85*Math.sqrt(Math.max(0,1-Math.pow(t,6)));
   for(let k=0;k<Q;k++){const a=k/Q*2*Math.PI,u=Math.cos(a),h=Math.sin(a);pos.push(u*w,y+h*ep-(h>0?.42*Math.exp(-u*u*9)*(1-t*.6):0)*Math.min(1,ep),z);mac.push(1,0);qu.push(h>0?1-Math.abs(u):0)}}
  for(let i=0;i<A;i++)for(let k=0;k<Q;k++){const a=i*Q+k,b=i*Q+(k+1)%Q;ix.push(a,a+Q,b,b,a+Q,b+Q)}
  mets(pos,ix,mac,qu,`float br=n3(b*vec3(1.4,1.4,.7)),x=abs(b.x);vec3 c=mix(vec3(.96,.47,.47),vec3(1.,.63,.60),step(.55,br));if(x<.13+br*.12&&qu>.5)c=vec3(.74,.29,.32);return mix(vec3(.42,.12,.14),c,smoothstep(ZC-2.,ZC+4.5,b.z));`)}
};// Repère du croc droit sur la babine : point, tangente horizontale
const croc=(ch,ZN)=>{let i=0;ch.forEach((p,j)=>{if(p[2]>ZN-6&&Math.abs(p[0])<Math.abs(ch[i][0]))i=j});const pas=ch[Math.min(ch.length-1,i+4)][0]>ch[i][0]?1:-1;let d=0,j=i;while(d<3.55){d+=Math.hypot(...ch[j+pas].map((v,k)=>v-ch[j][k]));j+=pas}const a=ch[j-pas*4],b=ch[j+pas*4],x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z);return[ch[j][0],ch[j][2],x/l,z/l]};
return{decl,bouge,couper,garnir,croc,ZC}})();

// La chouette s'envole : grandes ailes dépliées plume par plume, braises dans les fentes, étincelles. États : 0 repos, 1 ailes ouvertes, 2 vol.
window.creerChouetteVol=scene=>{const{T,BRUIT}=Peinture,R=creerChouetteNuit(scene,1),{lot,fin,plaque,tube,V,al,ECORCE}=R.outils,U=R.U,jeter=[],mel=(a,b,k)=>a+(b-a)*k,bor=x=>Math.max(0,Math.min(1,x)),liss=x=>{x=bor(x);return x*x*(3-2*x)};
// L'aile droite est construite une fois, la gauche est son miroir. Repère : x vers le bout, y en haut, z devant.
const cote=[1,-1].map(s=>{const a=new T.Group(),m=new T.Group();a.position.set(s*9.5,31.5,-3.2);m.scale.x=s;a.add(m);R.corps.add(a);return{a,m,s}}),W=cote[0].m,OS=[11,12,6],plumes=[];
const plume=(u,rang,L,l,z)=>{const G=new T.Group(),o=lot();G.rotation.order='ZYX';for(const f of[1,-1])plaque(o,V(0,0,f*z),V(1,0,0),V(0,0,f),{L,W:l,lev:.05-rang*.005,cou:.035,ep:.34,rag:.04,bomb:.09,pointe:rang?.75:.62,ex:1.15,bout:1});fin(G,o,ECORCE);W.add(G);plumes.push({G,u,rang,L})};
const N=17;for(let i=0;i<N;i++){const u=i/(N-1);plume(u,0,u<.5?mel(13,18.5,u*2):mel(20,25,Math.sin((u-.5)*2*2.3))-(u>.95?2:0),1.75,.30)}
for(let i=0;i<14;i++)plume((i+.4)/14.4,1,mel(8.5,11.5,i/13),1.75,.85);for(let i=0;i<13;i++)plume((i+.2)/13.4,2,mel(5.5,6.6,i/12),1.65,1.35);
// Le bras : une vraie branche
const bras=OS.map((l,i)=>{const G=new T.Group();W.add(G);tube(G,[[-.6,0,0],[l*.35,.5,.2],[l*.7,-.2,0],[l+(i>1?3:.5),.2,0]],1.75-i*.4,i>1?.1:1.4-i*.4);return G});tube(bras[1],[[1,.4,0],[-.8,3,.3],[-1,5.6,-.4]],.75,.05);tube(bras[2],[[.4,.3,0],[.2,2.8,.5],[1.4,5.2,.2]],.65,.05);
// Braises : une bande par fente, recalculée à chaque image, prise en sandwich entre les deux faces des plumes
const NB=9,bG=new T.BufferGeometry(),bP=new Float32Array((N-1)*3*NB*3),bA=new Float32Array((N-1)*3*NB*3),bI=[];for(let i=0;i<N-1;i++)for(let j=0;j<NB;j++)for(let k=0;k<3;k++){const n=(i*NB+j)*3+k;bA.set([j/(NB-1),k-1,i],n*3);if(j<NB-1&&k<2)bI.push(n,n+1,n+3,n+1,n+4,n+3)}
bG.setAttribute('position',new T.BufferAttribute(bP,3).setUsage(T.DynamicDrawUsage));bG.setAttribute('v',new T.BufferAttribute(bA,3));bG.setIndex(bI);
const tps={value:0},bM=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{feu:U.feu,temps:tps},vertexShader:'attribute vec3 v;varying vec3 w;void main(){w=v;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float feu,temps;varying vec3 w;'+BRUIT+`void main(){float a=n3(vec3(w.x*7.-temps*1.7,w.y*1.6,w.z*3.7)),b=n3(vec3(w.x*17.-temps*3.,w.y*3.,w.z*5.1+4.)),q=feu*(1.35-w.x*1.05)*(.50+a*.85+b*.40);q=mix(q,floor(q*6.+.5)/6.,.75);vec3 c=mix(vec3(.62,.07,.02),vec3(1.,.40,.05),smoothstep(.18,.62,q));c=mix(c,vec3(1.,.84,.38),smoothstep(.75,1.25,q));gl_FragColor=vec4(c,clamp(q*2.1-.12,0.,1.)*smoothstep(1.,.82,w.x));}`});jeter.push(bG,bM);
{const o=new T.Mesh(bG,bM);o.frustumCulled=false;o.renderOrder=2;W.add(o)}
W.children.forEach(o=>cote[1].m.add(o.clone()));const M2=cote[1].m.children,M1=W.children;
// Étincelles
const NE=260,et=Array.from({length:NE},()=>({p:V(0,-99,0),v:V(0,0,0),t:9,d:1,g:1})),eG=new T.BufferGeometry(),eP=new Float32Array(NE*3),eV=new Float32Array(NE*2);eG.setAttribute('position',new T.BufferAttribute(eP,3));eG.setAttribute('q',new T.BufferAttribute(eV,2));
const eM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:{value:2000}},vertexShader:'attribute vec2 q;uniform float px;varying float v;void main(){v=q.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=px*q.y*(.35+.65*q.x)/gl_Position.w;}',fragmentShader:'varying float v;void main(){float r=length(gl_PointCoord-.5);if(r>.5||v<=0.)discard;vec3 c=mix(vec3(.9,.12,.02),v>.55?vec3(1.,.85,.42):vec3(1.,.46,.08),smoothstep(0.,.4,v));gl_FragColor=vec4(c,smoothstep(.5,.28,r)*min(1.,v*3.));}'});jeter.push(eG,eM);{const o=new T.Points(eG,eM);o.frustumCulled=false;o.renderOrder=5;scene.add(o)}
let ne=0,reste=0;const Z=V(0,0,0),etincelle=(force)=>{const i=5+Math.floor(Math.random()*(N-5)),j=3+Math.floor(Math.random()*6),n=(i>N-2?N-2:i)*NB*3+j*3+1,c=cote[Math.random()*2|0];Z.set(bP[n*3],bP[n*3+1],bP[n*3+2]);c.m.localToWorld(Z);const o=et[ne=(ne+1)%NE];o.p.copy(Z);o.v.set((Math.random()-.5)*14+c.s*4*force,(Math.random()-.35)*14-force*9,-6-Math.random()*16*force);o.t=0;o.d=.8+Math.random()*1.5;o.g=Math.random()*6.28;o.k=.35+Math.random()*.55};
// Pose d'une aile : o = ouverture 0..1, angles des trois os, tr = traîne des plumes
const pt=[V(0,0,0),V(0,0,0),V(0,0,0),V(0,0,0)],poser=(o,a1,a2,a3,tr)=>{const A=[mel(-1.05,a1,o),mel(-1.75,a2,o),mel(-1.75,a3,o)];for(let i=0;i<3;i++){pt[i+1].set(pt[i].x+Math.cos(A[i])*OS[i],pt[i].y+Math.sin(A[i])*OS[i],0);bras[i].position.copy(pt[i]);bras[i].rotation.z=A[i]}
 for(const f of plumes){const u=f.u,e=u<.5?u*2:u*2-1;let x,y,t;if(u<.5){const d=e*(OS[0]+OS[1]),k=d<OS[0]?0:1,q=(d-(k?OS[0]:0))/OS[k];x=mel(pt[k].x,pt[k+1].x,q);y=mel(pt[k].y,pt[k+1].y,q);t=mel(A[0]-1.95,A[1]-1.42,e)}else{x=mel(pt[2].x,pt[3].x,e);y=mel(pt[2].y,pt[3].y,e);t=mel(A[1]-1.42,A[2]-.10,e)}
  t=mel(-1.62+.10*u,t,o);const b=tr*(.35+.65*u)*(1-f.rang*.3);f.G.position.set(x,y+f.rang*.35,0);f.G.rotation.set(0,b,t);f.t=t;f.b=b}
 for(let i=0;i<N-1;i++){const P=plumes[i],Q=plumes[i+1];for(let j=0;j<NB;j++){const v=.02+j/(NB-1)*.80,X=[P,Q].map(f=>{const l=f.L*v,c=Math.cos(f.b)*l;return[f.G.position.x+Math.cos(f.t)*c,f.G.position.y+Math.sin(f.t)*c,f.G.position.z-Math.sin(f.b)*l]});for(let k=0;k<3;k++)for(let m=0;m<3;m++)bP[((i*NB+j)*3+k)*3+m]=mel(X[0][m],X[1][m],k/2)}}bG.attributes.position.needsUpdate=true;
 M1.forEach((m,i)=>{M2[i].position.copy(m.position);M2[i].quaternion.copy(m.quaternion)})};
let e=0,t=0,d=9,o=0,vo=0,h=0,vh=0,ph=0,souffle=0,re=0;const vers=(a,b,v,dt)=>a+(b-a)*(1-Math.exp(-dt*v));
return{...R,etat:i=>{if(i===e)return;if(i===2){ph=Math.PI*.35}e=i;d=0;R.etat([0,3,4][i])},recul:()=>re,hauteur:()=>h,jeter:()=>{R.jeter();jeter.forEach(x=>x.dispose())},maj:dt=>{t+=dt;d+=dt;tps.value=t;
 // décollage : elle se ramasse, puis pousse ; atterrissage : elle garde les ailes ouvertes jusqu'au sol
 const elan=e===2?Math.sin(bor(d/.42)*Math.PI):0,envol=e===2&&d>.32,sol=h<1.5;o=vers(o,e||!sol?1:0,e?6.5:5,dt);vo=vers(vo,envol||!sol?1:0,5,dt);
 const cad=e===2?(d<1.7?9.2:6.0):7.4;if(vo>.02)ph+=dt*cad;const S=Math.sin(ph),C=Math.cos(ph),coup=Math.max(0,-C);  // C<0 : l'aile s'abat
 vh=envol?vers(vh,(24-h)*2.4+coup*16-6,4,dt):vers(vh,h>0?-13-h*.5:0,4,dt);h=Math.max(0,h+vh*dt);if(!h&&vh<0)vh=0;
 const v=vo*o,q=liss(o),res=Math.sin(t*1.5),am=(e===2&&d<1.7?.70:.56);
 const a1=mel(.52+res*.03,.18+am*S,vo),a2=mel(.80+res*.04,.10+(am+.16)*Math.sin(ph-.55),vo),a3=mel(1.02+res*.05,-.02+(am+.34)*Math.sin(ph-1.05),vo);poser(q,a1,a2,a3,mel(.10,.12-.34*C,vo)*q);
 for(const{a,m,s}of cote){a.visible=o>.04;const k=mel(.35,1,liss(o*1.6));m.scale.set(s*k,k,k);a.rotation.set(mel(.05,.24-.20*C,v),s*mel(.10,-.22+.22*S,v),0)}
 R.ailes.forEach(a=>{a.visible=o<.30;a.scale.setScalar(1-o*.6)});
 // feu : couve au repos, vit ailes ouvertes, ravivé par chaque battement
 souffle=vers(souffle,v>.1?coup*v:0,v>.1&&coup*v>souffle?16:3.2,dt);U.feu.value=vers(U.feu.value,o<.1?0:mel(.50+.10*Math.sin(t*2.1)+.05*Math.sin(t*5.3),.46+souffle*.62,v)*q,14,dt);U.leve.value=q*(.75+souffle*.5);U.haut.value=h;
 re=vers(re,e?1:h>1?1:0,2.6,dt);
 R.g.position.set(Math.sin(t*.6)*2*v,h-elan*0,0);const pen=mel(.06+.05*q,.40+.05*C,v)+elan*.22;R.corps.rotation.set(pen,0,Math.sin(t*.6+1)*.05*v);R.corps.position.y=7.5-elan*3.2;
 R.pattes.rotation.x=.62*v;R.pattes.position.set(0,2.2*v,-6.5*v);R.pattes.scale.y=1-elan*.22;
 R.maj(dt);
 reste+=dt*(o>.6?mel(9,16+souffle*120,v):0);while(reste>1){reste--;etincelle(v)}
 et.forEach((s,i)=>{s.t+=dt;const k=1-s.t/s.d;if(k>0){s.v.multiplyScalar(Math.exp(-dt*1.3));s.v.y+=dt*9;s.v.x+=Math.sin(t*3+s.g)*dt*16;s.v.z+=Math.cos(t*2.6+s.g)*dt*12;s.p.addScaledVector(s.v,dt)}eP.set([s.p.x,s.p.y,s.p.z],i*3);eV.set([Math.max(0,k),s.k||0],i*2)});eG.attributes.position.needsUpdate=eG.attributes.q.needsUpdate=true;eM.uniforms.px.value=innerHeight*Math.min(devicePixelRatio,3)*2.6}}};

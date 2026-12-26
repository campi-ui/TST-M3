// La chouette s'envole : grandes ailes dépliées plume par plume, braises dans les fentes, étincelles. États : 0 repos, 1 ailes ouvertes, 2 vol.
window.creerChouetteVol=scene=>{const{T,BRUIT}=Peinture,R=creerChouetteNuit(scene,1),{lot,fin,plaque,tube,V,al,ECORCE}=R.outils,U=R.U,jeter=[],mel=(a,b,k)=>a+(b-a)*k,bor=x=>Math.max(0,Math.min(1,x)),liss=x=>{x=bor(x);return x*x*(3-2*x)};
// L'aile droite est construite une fois, la gauche est son miroir. Repère : x vers le bout, y en haut, z devant.
const cote=[1,-1].map(s=>{const a=new T.Group(),m=new T.Group();a.position.set(s*9.5,31.5,-3.2);m.scale.x=s;a.add(m);R.corps.add(a);return{a,m,s}}),W=cote[0].m,OS=[15,17,9],plumes=[];
const plume=(u,rang,L,l,z)=>{const G=new T.Group(),o=lot();G.rotation.order='ZYX';for(const f of[1,-1])plaque(o,V(0,0,f*z),V(1,0,0),V(0,0,f),{L,W:l,lev:.05-rang*.005,cou:.035,ep:.34,rag:.04,bomb:.09,pointe:rang?.75:.62,ex:1.15,bout:1});fin(G,o,ECORCE);W.add(G);plumes.push({G,u,rang,L})};
const N=21;for(let i=0;i<N;i++){const u=i/(N-1);plume(u,0,u<.5?mel(18,27,u*2):mel(29,38,Math.sin((u-.5)*2*2.3))-(u>.95?3:0),2.25,.36)}
for(let i=0;i<17;i++)plume((i+.4)/17.4,1,mel(12.5,17.5,i/16),2.25,.95);for(let i=0;i<16;i++)plume((i+.2)/16.4,2,mel(7.5,9.5,i/15),2.1,1.55);
// Le bras : une vraie branche
const bras=OS.map((l,i)=>{const G=new T.Group();W.add(G);tube(G,[[-.6,0,0],[l*.35,.5,.2],[l*.7,-.2,0],[l+(i>1?3:.5),.2,0]],2.2-i*.5,i>1?.1:1.75-i*.5);return G});tube(bras[1],[[1,.4,0],[-.8,3,.3],[-1,5.6,-.4]],.75,.05);tube(bras[2],[[.4,.3,0],[.2,2.8,.5],[1.4,5.2,.2]],.65,.05);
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
let e=0,t=0,d=9,o=0,vo=0,h=0,vh=0,ph=0,souffle=0,re=0,pla=0,pb=[0,0,0],vb=[0,0,0],vx=0,roul=0,pen=.06;const vers=(a,b,v,dt)=>a+(b-a)*(1-Math.exp(-dt*v)),tete0=R.tete.position.clone(),H=V(0,0,0),q1=new T.Quaternion(),q2=new T.Quaternion(),un=new T.Quaternion(),eu=new T.Euler();
return{...R,etat:i=>{if(i===e)return;if(i===2)ph=Math.PI*.35;if(i===1&&!e)vb[0]-=5;e=i;d=0;R.etat([0,3,4][i])},recul:()=>re,hauteur:()=>h,jeter:()=>{R.jeter();jeter.forEach(x=>x.dispose())},maj:dt=>{t+=dt;d+=dt;tps.value=t;
 // décollage : elle se ramasse, puis pousse ; atterrissage : elle garde les ailes ouvertes jusqu'au sol
 const elan=e===2?Math.sin(bor(d/.55)*Math.PI):0,envol=e===2&&d>.42,sol=h<1.5;o=vers(o,e||!sol?1:0,e?5.5:4.5,dt);vo=vers(vo,envol||!sol?1:0,5,dt);
 // quatre ou cinq grands coups d'aile, puis elle plane un instant
 pla=vers(pla,e===2&&d>3&&(d-3)%7.6>5.6?1:0,3.2,dt);const C0=Math.cos(ph),cad=(e===2&&d<1.9?8.2:e===2?5.3:6.6)*(C0<0?1.22:.86)*mel(1,.42,pla);if(vo>.02)ph+=dt*cad;const S=Math.sin(ph),C=Math.cos(ph),fo=mel(1,.20,pla),coup=Math.max(0,-C)*fo;
 vh=envol?vers(vh,(24-h)*2.2,4,dt):vers(vh,h>0?-14-h*.5:0,4,dt);h=Math.max(0,h+vh*dt);if(!h&&vh<0)vh=0;
 const v=vo*o,q=liss(o),res=Math.sin(t*1.7),bal=Math.sin(t*.95),am=(e===2&&d<1.9?.80:.70)*fo;
 // trajectoire : un huit lent, le corps s'incline dans le virage
 const cx=Math.sin(t*.62)*9*v,cz=Math.sin(t*1.24)*5*v,vir=Math.cos(t*.62);roul=vers(roul,-vir*.26*v,4,dt);
 const a1=mel(.50+res*.05,.16+.10*pla+am*S,vo),a2=mel(.80+res*.07,.10+.04*pla+(am+.20*fo)*Math.sin(ph-.60),vo),a3=mel(1.05+res*.09,-.04+.18*pla+(am+.42*fo)*Math.sin(ph-1.15),vo);poser(q,a1,a2,a3,mel(.10,.14-.38*C*fo,vo)*q);
 for(const{a,m,s}of cote){a.visible=o>.04;const k=mel(.26,1.08,liss(o*1.5));m.scale.set(s*k,k,k);a.rotation.set(mel(.05+res*.04,.24-.24*C*fo,v),s*mel(.12+res*.03,-.20+.26*S*fo,v),s*bal*.05*q*(1-v))}
 R.ailes.forEach(a=>{a.visible=o<.30;a.scale.setScalar(1-o*.6)});
 // feu : couve au repos, vit ailes ouvertes, ravivé par chaque battement
 souffle=vers(souffle,v>.1?coup*v:0,v>.1&&coup*v>souffle?16:3.2,dt);U.feu.value=vers(U.feu.value,o<.1?0:mel(.50+.12*Math.sin(t*2.1)+.05*Math.sin(t*5.3),.44+souffle*.62,v)*q,14,dt);U.leve.value=q*(.75+souffle*.9+(1-v)*.18*res);
 re=vers(re,e?1:h>1?1:0,2.6,dt);
 // corps : il monte quand l'aile s'abat, se cabre, puis replonge
 const bob=-Math.sin(ph-.35)*6.2*fo*v;U.haut.value=Math.max(0,h+bob);pen=vers(pen,mel(.06+q*(.13+.05*bal),.40+.10*pla+.24*Math.cos(ph-.25)*fo,v)+elan*.26,16,dt);
 // bas du corps et queue : trois ressorts qui traînent derrière le mouvement
 const but=[mel(q*(-.10+.05*res),.16+.20*pla-.46*Math.cos(ph-1.0)*fo,v)+elan*.55,mel(.16*bal*q,.34*Math.sin(t*.62+.9),v),mel(.13*bal*q,vir*.30+.05*S,v)];for(let i=0;i<3;i++){vb[i]+=((but[i]-pb[i])*150-vb[i]*13)*dt;pb[i]+=vb[i]*dt}U.plie.value.set(...pb);U.gonfle.value=q*(.04+.05*res)*(1-v)+v*(.02+.10*coup)+.012*res;
 R.g.position.set(cx,Math.max(0,h+bob*bor(h/7)),cz);R.g.rotation.y=v*vir*.22;R.corps.rotation.set(pen,.07*bal*q*(1-v),roul+.05*bal*q*(1-v));R.corps.position.set(-1.3*bal*q*(1-v),7.5-elan*2.6+q*(1-v)*(.5+.5*res),0);
 // tête : elle reste presque droite et fixe sa proie pendant que le corps travaille dessous
 R.plus[0]=-(pen-.40)*.85*v-(1-v)*(pen-.06)*.5;R.plus[1]=-R.corps.rotation.y*.7-vir*.16*v;R.plus[2]=-(roul+R.corps.rotation.z*(1-v))*.72;R.tete.position.set(tete0.x,tete0.y-bob*.24-elan*1.2,tete0.z+v*(1.0+.9*C*fo)+q*(1-v)*(.8+.5*res));
 // pattes : plantées au sol, elles pendent et se balancent en vol
 R.corps.updateMatrix();H.set(0,6-33,0).applyEuler(eu.set(pb[0]*.8,pb[1]*.8,pb[2]*.8,'ZXY')).add(V(0,33,0)).applyMatrix4(R.corps.matrix);R.pattes.forEach((p,i)=>{q1.copy(R.corps.quaternion).multiply(q2.setFromEuler(eu.set(pb[0]*.8+.18+.22*Math.sin(ph-1.9+i*.5)*fo,pb[1]*.6,pb[2]*.8+(i?1:-1)*.05,'ZXY')));p.quaternion.copy(un).slerp(q1,v);const z=V(0,13,0).applyQuaternion(p.quaternion);p.position.set((H.x-z.x)*v,(H.y-z.y)*v,(H.z-z.z)*v);p.scale.y=1-elan*.22});
 R.maj(dt);
 reste+=dt*(o>.6?mel(9,16+souffle*120,v):0);while(reste>1){reste--;etincelle(v)}
 et.forEach((s,i)=>{s.t+=dt;const k=1-s.t/s.d;if(k>0){s.v.multiplyScalar(Math.exp(-dt*1.3));s.v.y+=dt*9;s.v.x+=Math.sin(t*3+s.g)*dt*16;s.v.z+=Math.cos(t*2.6+s.g)*dt*12;s.p.addScaledVector(s.v,dt)}eP.set([s.p.x,s.p.y,s.p.z],i*3);eV.set([Math.max(0,k),s.k||0],i*2)});eG.attributes.position.needsUpdate=eG.attributes.q.needsUpdate=true;eM.uniforms.px.value=innerHeight*Math.min(devicePixelRatio,3)*2.6}}};

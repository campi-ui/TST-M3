// La chouette dans la nuit : elle guette (0), elle ouvre les yeux (1), elle allume (2). scene reçoit la chouette, les faisceaux, le sol et la poussière.
window.creerChouetteNuit=scene=>{const{T,BRUIT}=Peinture,V=(x,y,z)=>new T.Vector3(x,y,z);
const U={clair:{value:0},ouv:{value:0},lum:{value:0},trait:{value:new T.Vector2(.07,.34)},oe:{value:[V(),V()]},di:{value:[V(0,0,1),V(0,0,1)]}};
// Lumière d'un point du monde dans les deux faisceaux
const PHARE=`float phare(vec3 P){float s=0.;for(int i=0;i<2;i++){vec3 v=P-oe[i];float t=dot(v,di[i]),r=length(v-di[i]*t),R=3.4+max(t,0.)*.17;s+=step(0.,t)*smoothstep(R,R*.72,r)*exp(-t*.004);}return min(s,1.4);}`;
const nuit={U,tete:[.13,0,0],decl:'uniform float clair,ouv,lum;uniform vec2 trait;uniform vec3 oe[2],di[2];varying vec3 vW;',
oeil:`vec3 d=normalize(b);float a=acos(clamp(d.z,-1.,1.)),k=a+(n3(vec3(atan(d.y,d.x)*5.,a*2.,1.))-.5)*.2;vec3 N=vec3(.05,.03,.05);if(d.z<0.||a>.80)return N+vec3(.5,.22,.02)*lum*smoothstep(1.15,.8,a)*step(0.,d.z);vec2 q=abs(d.xy-reg)-trait;if(max(q.x,q.y)<0.)return N;
 vec3 br=k<.34?vec3(1.,.80,.22):k<.56?vec3(1.,.52,.08):vec3(.88,.24,.05),bl=mix(vec3(.80,.83,.86),vec3(.60,.65,.76),step(.5,d.x*.6-d.y*.7+k*.4)),lu=k<.42?vec3(1.,.97,.72):k<.64?vec3(1.,.88,.42):vec3(1.,.72,.18);return mix(mix(br,bl,ouv),lu,lum);`,
fin:`vec3 B=c;c*=mix(vec3(.085,.10,.19),vec3(.32,.35,.52),clair);float gr=(g-.5)*.35+(fin-.5)*.15;
 c+=(B*.8+.05)*vec3(.42,.56,.86)*smoothstep(.46,.60,dot(n,vec3(-.80,.56,-.20))+gr)*mix(.42,.85,clair);
 for(int i=0;i<2;i++){vec3 v=oe[i]+di[i]*4.-vW;float q=(.35+.65*max(0.,dot(n,normalize(v))))/(1.+dot(v,v)/70.);q=q*(1.+gr*1.2);q=mix(q,floor(q*7.+.5)/7.,.65);c+=B*q*(vec3(1.,.34,.07)*.75*(1.-ouv)+vec3(1.,.76,.32)*2.1*lum);}
 gl_FragColor=vec4(c,1.);`};
const R=creerChouette({nuit,rond:1,taille:4.9,hautP:.42,basP:.02,pente:.42}),Q=R.Q,jeter=[],pose=(G,m,o,ou)=>{m.renderOrder=o;ou.add(m);jeter.push(G,m.material);return m};scene.add(R.g);
const mat=(v,f,plus)=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,temps:{value:0}},vertexShader:'uniform float temps,lum;'+v,fragmentShader:'uniform float temps,lum;uniform vec3 oe[2],di[2];'+BRUIT+PHARE+f,blending:plus?T.AdditiveBlending:T.NormalBlending}),mats=[];
// Sol : ombre douce et flaque de lumière
{const G=new T.PlaneGeometry(520,520),m=mat('varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}','varying vec3 w;void main(){float n=n3(w*vec3(.10,1.,.22))-.5,f=phare(w+vec3(n*7.,0.,n*4.))*lum;f=min(1.,f*.72);f=mix(f,floor(f*4.+.5)/4.,.7);float o=.55*smoothstep(1.,.45,length(w.xz/vec2(21.,18.)));vec3 c=mix(vec3(.05,.06,.12),vec3(.96,.74,.40),f);gl_FragColor=vec4(c,max(o*(1.-f),f*.80));}');mats.push(m);const o=pose(G,new T.Mesh(G,m),-1,scene);o.rotation.x=-Math.PI/2}
// Faisceaux : cônes peints par couches, et halo devant chaque oeil
const LG=230,f3=[];R.yeux.forEach((P,i)=>{const s=i?1:-1,a=new T.Group();a.position.copy(P);a.rotation.set(.40,s*.06,0);R.tete.add(a);f3.push(a);
 const G=new T.CylinderGeometry(3.4+LG*.17,3.4,LG,56,40,true);G.translate(0,LG/2,0);G.rotateX(Math.PI/2);
 const m=mat('varying vec3 w,n,p;void main(){p=position;n=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',`varying vec3 w,n,p;void main(){if(w.y<.05)discard;float t=p.z/${LG}.,k=pow(abs(dot(normalize(n),normalize(cameraPosition-w))),1.7),a=atan(p.y,p.x),b=n3(vec3(cos(a)*5.,sin(a)*5.,p.z*.035-temps*.25)),q=k*exp(-t*2.6)*(1.-t)*smoothstep(2.,9.,p.z)*(.72+.56*b);q=mix(q,floor(q*7.+b)/7.,.6);gl_FragColor=vec4(mix(vec3(1.,.62,.20),vec3(1.,.86,.50),q),q*lum*.92);}`,1);mats.push(m);pose(G,new T.Mesh(G,m),2,a);
 const H=new T.PlaneGeometry(2,2),h=mat('varying vec2 u;varying float de;void main(){u=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,5.6,1.);vec3 z=normalize(mat3(modelViewMatrix)*vec3(0.,0.,1.));de=max(0.,dot(z,normalize(-c.xyz)));c.xy+=u*(9.+15.*de);c.z+=4.;gl_Position=projectionMatrix*c;}','varying vec2 u;varying float de;void main(){float r=length(u),a=atan(u.y,u.x),b=n3(vec3(cos(a)*3.,sin(a)*3.,temps*.5)),q=pow(max(0.,1.-r*(1.+.22*(b-.5))),2.2);q=mix(q,floor(q*6.+b)/6.,.45);gl_FragColor=vec4(1.,.74,.30,q*lum*(.18+.62*de));}',1);mats.push(h);pose(H,new T.Mesh(H,h),3,a).frustumCulled=false});
// Poussière : invisible dans le noir, elle s'allume dans le faisceau
{const n=1100,p=[],q=[];for(let i=0;i<n;i++){p.push((Math.random()-.5)*150,Math.random()*62,Math.random()*170-12);q.push(Math.random())}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('gr',new T.Float32BufferAttribute(q,1));
 const m=mat('attribute float gr;uniform float px;varying vec3 w;varying float o;void main(){w=position+vec3(sin(temps*.31+gr*40.)*4.,sin(temps*.23+gr*71.)*3.,cos(temps*.27+gr*23.)*4.);o=.55+.45*sin(temps*(1.+gr*2.)+gr*90.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_PointSize=px*(.35+gr*gr*.75)/gl_Position.w;}','varying vec3 w;varying float o;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(1.,.93,.70,phare(w)*lum*o*smoothstep(.5,.3,r));}',1);m.uniforms.px={value:2000};mats.push(m);pose(G,new T.Points(G,m),4,scene).frustumCulled=false}
// Les trois états : paupières [haut, bas, pente], sourcils levés, pupille
const POSES=[{h:.42,b:.02,p:.42,s:0,x:.07,y:.34},{h:-.35,b:-.40,p:0,s:1,x:.055,y:.30},{h:-.30,b:-.36,p:.10,s:.8,x:.038,y:.44}],c={...POSES[0]};let e=0,t=0,d=9,re=0,fu=0;
const tr=[0,0,0],vers=(a,b,v,dt)=>a+(b-a)*(1-Math.exp(-dt*v)),X=new T.Quaternion();
return{...R,etat:i=>{if(i!==e){e=i;d=0;fu=0}},recul:()=>re,allume:()=>U.lum.value,jeter:()=>{R.jeter();jeter.forEach(o=>o.dispose())},maj:(dt,cam)=>{t+=dt;d+=dt;const P=POSES[e];for(const k in P)c[k]=vers(c[k],P[k],e?20:7,dt);
 // sursaut quand les yeux s'ouvrent
 const sur=e===1?Math.exp(-d*5)*Math.sin(d*22):0;Q.basP=c.b;Q.pente=c.p;R.fixe(c.h-sur*.12);U.trait.value.set(c.x,c.y*(1+sur*.4));for(const[G,s]of R.sourcils){G.position.set(s*c.s*.5,c.s*(3.3+sur*1.6),-c.s*1.2);G.rotation.z=-s*c.s*.02}
 U.ouv.value=vers(U.ouv.value,e?1:0,e?16:6,dt);U.clair.value=vers(U.clair.value,e?1:0,e?7:3,dt);re=vers(re,e===2?1:0,2.5,dt);
 // tête : elle fixe, elle penche la tête, puis elle balaie
 const A=e===0?[.17+Math.sin(t*.7)*.02,Math.sin(t*.35)*.10,0]:e===1?[.04,d<.5?0:Math.sin(d*.5)*.14,d<.5?0:-.24*Math.min(1,(d-.5)*4)]:[.20+.07*Math.sin(d*.83),.62*Math.sin(d*.62),.05*Math.sin(d*.62)];for(let i=0;i<3;i++)tr[i]=vers(tr[i],A[i],e===1?13:e?5:4,dt);nuit.tete=tr;
 const cl=R.maj(dt);R.ailes.forEach((a,i)=>a.rotation.z+=(i?1:-1)*(U.clair.value*.05+sur*.05));
 // allumage : deux ratés puis plein feu ; un clignement coupe la lumière
 const v=e===2?(d<.25?0:d<.32?.7:d<.44?.08:d<.50?.5:d<.60?.15:1):0;fu=vers(fu,v,v>fu?26:14,dt);U.lum.value=fu*(1-.94*cl**2)*(.97+.03*Math.sin(t*9));
 R.g.updateMatrixWorld(true);f3.forEach((a,i)=>{a.getWorldPosition(U.oe.value[i]);U.di.value[i].set(0,0,1).applyQuaternion(a.getWorldQuaternion(X))});for(const m of mats){m.uniforms.temps.value=t;if(m.uniforms.px)m.uniforms.px.value=(window.innerHeight*Math.min(devicePixelRatio,3))*2.6}}}};

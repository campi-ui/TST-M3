// La patte commune à tous les personnages : gouache, aucun contour, grain et touches de pinceau.
window.Peinture=(()=>{
const T=THREE,U={soleil:{value:new T.Vector3(-.45,.75,.5).normalize()},ombre:{value:new T.Color(.80,.66,.60)}};
const lire=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const BRUIT=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// couleur = GLSL : vec3 couleur(vec3 b, vec3 nb, float al, float qu) ; b position de repos, mac : voir gueule.js, al < 0 sur la peau, 0..1 sur une touffe
const matiere=(couleur,uniforms={},decl='',bouge='')=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,...uniforms},
 vertexShader:`${decl}attribute vec3 base;attribute float al,qu;attribute vec2 mac;varying vec3 vB,vP,vNB,vN;varying float vA,vQ;
 #include <common>
 #include <skinning_pars_vertex>
 void main(){vB=base;vP=position;vNB=normal;vA=(al*255.-1.)/254.;vQ=qu;
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 ${bouge}
 #include <skinning_vertex>
 vN=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}`,
 fragmentShader:`uniform vec3 soleil,ombre;varying vec3 vB,vP,vNB,vN;varying float vA,vQ;${decl}${BRUIT}
 ${couleur}
 void main(){vec3 n=normalize(vN);float g=n3(vP*.55),fin=n3(vP*vec3(5.,5.,2.2)),sec=n3(vP*vec3(2.6,2.6,.7)+9.);
  vec3 c=couleur(vB,normalize(vNB),vA,vQ);
  float l=dot(n,soleil)*.5+.5+(g-.5)*.20+(fin-.5)*.10+(vA>=0.?(vA-.5)*.10:0.);
  float froid=step(c.r,c.b+.12)*step(.4,c.r);c*=mix(mix(ombre,vec3(.80,.86,.90),froid),vec3(1.),smoothstep(.30,.44,l));c*=mix(vec3(.90,.86,.86),vec3(1.),smoothstep(.50,.62,l));
  c*=1.+(fin-.5)*.13;c=mix(c,c*1.13+.03,step(.735,sec)*step(.55,l)); // grain et poils de pinceau
  gl_FragColor=vec4(c,1.);}`});
// Ressort : la pointe p0 d'un objet traîne derrière lui, dépasse, revient. maj rend son décalage dans le repère de l'objet
const ressort=(o,p0,{k=120,a=9,max=6}={})=>{const x=new T.Vector3(),v=new T.Vector3(),W=new T.Vector3(),d=new T.Vector3();let pret=0;return(dt,vent)=>{W.copy(p0).applyMatrix4(o.matrixWorld);const e=o.matrixWorld.getMaxScaleOnAxis();if(!pret||x.distanceTo(W)>max*6*e){x.copy(W);v.set(0,0,0);pret=1}
 for(let n=Math.max(1,Math.ceil(dt*120)),h=dt/n,i=0;i<n;i++){d.subVectors(W,x).multiplyScalar(k).addScaledVector(v,-a);if(vent)d.addScaledVector(vent,e);v.addScaledVector(d,h);x.addScaledVector(v,h)}
 d.copy(x);o.worldToLocal(d).sub(p0);return d.clampLength(0,max)}};
return{T,U,lire,matiere,BRUIT,ressort}})();

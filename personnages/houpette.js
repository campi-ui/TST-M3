// Houpette : mèches courbes et effilées, à section aplatie, enfoncées dans le crâne.
window.houpette=(genre,piece)=>{const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
let gr=11;const R=(a,b)=>{gr=gr*16807%2147483647;return a+(b-a)*gr/2147483647};
let L=[];// [départ, contrôle, pointe, largeur]
if(genre==='flamme')L=[
 [[0,74,37],[0,81,33],[4,83,28],2.6],[[-2.6,74,41],[-5,82,39],[-3,86,35],2.5],[[2.6,74,42],[5,82,40],[9.5,84,37],2.6],
 [[0,74.5,46],[-1,86,46],[5,92.5,43],3.3],[[-3.2,74,48],[-7,82,50],[-5,88.5,50],2.7],[[3.4,74,48],[7,81,50],[12,82.5,49],2.6],
 [[-.5,73,52],[-2.5,83.5,57],[4,88,56.5],3.4],[[-3.4,72,53],[-7,77.5,59],[-6,82.5,60.5],2.5],[[3.2,72,53],[6,79,58.5],[11,79,59.5],2.5],
 [[.8,71,55.5],[1,77,62],[6.5,78,64],2.3],[[-1.6,71,55.5],[-3.5,74.5,61.5],[-7.5,73,63],1.9]];
if(genre==='crete'){for(let i=0;i<7;i++){const z=56-i*3.35,h=[7,11,13.5,13.5,12,9.5,7][i],y=[70.8,73.6,75,75.2,74.6,73,70.6][i];L.push([[0,y-1.5,z],[.4*(-1)**i,y+h*.85,z+3.6-i*.5],[1.1*(-1)**i,y+h*(.96-i*.05),z-7.5-i*.5],3.1-.12*Math.abs(i-2)])}
 for(const s of[-1,1])for(let i=0;i<4;i++){const z=54-i*4.6,y=72.4+[0,1.2,1.2,.4][i];L.push([[s*2.6,y-1,z],[s*5.2,y+6.5+i*.4,z+1.5],[s*4.4,y+8.2,z-6.5],2.2])}
 L.push([[-1.2,70.4,56],[-2.6,74.6,62],[-6,73,63.5],1.9],[[1.2,70.4,56],[2,76,61.5],[5.2,77.2,62.5],1.9])}
if(genre==='bataille')for(let j=0;j<4;j++)for(let i=0;i<[4,5,5,3][j];i++){const n=[4,5,5,3][j],u=n>1?i/(n-1)*2-1:0,z=[55.5,51,45.5,39.5][j],b=V(u*[3.6,4.8,4.6,3][j],[70.6,73,74.4,73.6][j]-Math.abs(u)*1.1-1,z),l=R(6.5,11.5)*(1-Math.abs(u)*.18),d=V(u*.75+R(-.32,.32),1,[.55,.18,-.15,-.55][j]+R(-.2,.2)).normalize(),c=b.clone().addScaledVector(d,l*.62),e=c.clone().add(V(R(-3.6,3.6)+u*1.5,l*.32,R(-1.5,2)));L.push([b.toArray(),c.toArray(),e.toArray(),R(1.9,2.7)])}
const pos=[],al=[],qu=[],ix=[],N=14,K=10,centre=V(0,62,46);
for(const[a,b,c,w]of L){ // racine toujours enfoncée sous la surface du crâne
 a[2]=Math.max(a[2],36.2);{const q=1-((a[2]-46)/12.6)**2-(a[0]/12.8)**2,y=62.2+12.2*Math.sqrt(Math.max(0,q)),d=Math.min(0,y-a[1]);a[1]+=d;b[1]+=d*.7;c[1]+=d*.5}
const A=V(...a),B=V(...b),C=V(...c),o=pos.length/3,teinte=R(0,1);
 for(let i=0;i<=N;i++){const t=i/N,p=A.clone().multiplyScalar((1-t)**2).addScaledVector(B,2*t*(1-t)).addScaledVector(C,t*t),g=B.clone().sub(A).multiplyScalar(1-t).addScaledVector(C.clone().sub(B),t).normalize();
  const f=V(p.x*.5,.25,Math.max(.35,(p.z-46)*.12+.8)).normalize(),s=new T.Vector3().crossVectors(g,f).normalize(),n=new T.Vector3().crossVectors(s,g).normalize(),r=w*Math.pow(1-t,.72)*(.86+.55*Math.sin(Math.min(1,t*1.5)*Math.PI)*.7);
  for(let k=0;k<K;k++){const h=k/K*2*Math.PI,x=Math.cos(h),y=Math.sin(h),q=p.clone().addScaledVector(s,x*r).addScaledVector(n,Math.sign(y)*Math.pow(Math.abs(y),.8)*r*.52);pos.push(q.x,q.y,q.z);al.push(1+t*254);qu.push(20+teinte*90+(x*.5+.5)*120)}}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=o+i*K+k,b=o+i*K+(k+1)%K;ix.push(a,b,a+K,b,b+K,a+K)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
g.setAttribute('al',new T.BufferAttribute(Uint8Array.from(al),1,true));g.setAttribute('qu',new T.BufferAttribute(Uint8Array.from(qu),1,true));
piece(g,`float t=al,br=n3(vec3(qu*17.,t*2.2,b.z*.05)),g=n3(b*.9);vec3 c=mix(vec3(.955,.49,.075),vec3(.86,.38,.055),smoothstep(.12,.55,t+(g-.5)*.35));
 if(br>.66)c=vec3(.995,.63,.20);else if(br<.27)c*=vec3(.80,.72,.65);        // traits de pinceau dans le sens du poil
 c=mix(c,vec3(.50,.19,.05),step(.86,t+(br-.5)*.22)*.85);return c;`)};

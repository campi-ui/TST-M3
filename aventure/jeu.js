// Règles, mise en scène, commandes et caméra.
{
const T=THREE,$=i=>document.getElementById(i),{sin,cos,PI,max,min,abs,hypot,atan2}=Math,M=Monde,{X,H,S,scene}=M,Ur=Perso.U;
const borne=(v,a=0,b=1)=>max(a,min(b,v)),ang=(a,b)=>atan2(sin(a-b),cos(a-b)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rendu=new T.WebGLRenderer({canvas:$('vue'),antialias:true,powerPreference:'high-performance'});rendu.setPixelRatio(min(devicePixelRatio,2));rendu.shadowMap.enabled=true;rendu.shadowMap.type=T.PCFShadowMap;
const cam=new T.PerspectiveCamera(60,1,.15,230);
const R=Perso.renard(),P3=Perso.souris();scene.add(R.g,P3.g);

/* ---------- État ---------- */
const P={x:X(2),z:2,y:0,vy:0,v:0,a:PI,sol:true,etourdi:0},F={x:0,z:-19,y:0,a:0,i:0,vit:0,saut:null,cible:null};
let etape='titre',cp={z:2,d:0},temps=0,t0=0,chutes=0,vus=0,noir=0,noirVers=0,apresNoir=null,secousse=0,alerte=0,cycle=0,prises=[];
const spot={x:0,z:0,r:3.3,on:0},monte={v:0,d:0,ph:0,choc:0,prochaine:0};
const route=[{z:-34,d:1.6},{z:-41,d:-1.5},{z:-46,d:-1.5,saut:1.6},{z:-60,d:2.4},{z:-66,d:0},{z:-72,d:0,saut:1.6},{z:-90.5,d:1.2}];
M.gues.forEach((s,i)=>i%2&&route.push({z:s.z,d:s.x-X(s.z),saut:1.9,vite:1}));route.push({z:-133,d:0,saut:2.2});
const iHib=route.length;M.abris.forEach((a,i)=>route.push({z:a.z-5.5,d:(i%2?-1:1)*5.6,abri:i}));route.push({z:-208.5,d:0,fin:1});

/* ---------- Voix, bulles, sons ---------- */
let ac,muet=false,sortie;
const note=(f,d=.15,type='triangle',v=.12,f2=f,q=0)=>{if(!ac||muet)return;const t=ac.currentTime+q,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sortie);o.start(t);o.stop(t+d+.02)};
const souffle=(v=.05,d=.09,f=1800)=>{if(!ac||muet)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=ac.createBufferSource(),p=ac.createBiquadFilter(),g=ac.createGain();p.type='bandpass';p.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(p).connect(g).connect(sortie);s.start()};
const GAM=[0,3,5,7,10,12,15,17];let tMus=0,iMus=0;const musique=dt=>{if(!ac||muet)return;tMus-=dt;if(tMus>0)return;const nuit=M.uC.nuit.value,ch=etape==='monte';tMus=ch?.19:nuit>.6?.62:.42;iMus++;const b=nuit>.6?196:ch?262:233,k=GAM[(iMus*5+(iMus>>3)*3)%8];if(ch||Math.random()<.72)note(b*Math.pow(2,k/12),ch?.24:.9,'sine',.035);if(iMus%8===0)note(b/2,ch?.5:1.6,'triangle',.045)};
$('son').onclick=()=>{muet=!muet;$('ondes').setAttribute('d',muet?'M17 9l5 6M22 9l-5 6':'M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11');$('son').setAttribute('aria-label',muet?'Remettre le son':'Couper le son')};
const pops=[],pop=(t,x,y,z,g=1)=>{const e=document.createElement('div');e.className='pop';e.textContent=t;$('pops').append(e);pops.push({e,p:V(x,y,z),t:0,g})};
let recitT=0;const recit=(t,d=5)=>{$('recit').textContent=t;$('recit').classList.add('la');recitT=d};
const carton=(t)=>{$('carton').textContent=t;$('carton').classList.remove('la');void $('carton').offsetWidth;$('carton').classList.add('la')};
let dia=null;const parler=(l,fin,cine=true)=>{dia={l,i:0,t:0,fin,cine};montrer()};
const montrer=()=>{const[q,t]=dia.l[dia.i];$('bulle').hidden=false;$('bulle').className=q==='R'?'renard':'pepin';$('texte').textContent=t;$('bulle').style.animation='none';void $('bulle').offsetWidth;$('bulle').style.animation='';for(let i=0;i<min(7,t.length/7);i++)note((q==='R'?210:520)*(1+Math.random()*.25),.07,q==='R'?'triangle':'square',q==='R'?.07:.022,(q==='R'?190:560),i*.075)};
const suite=()=>{if(!dia||dia.t<.25)return;dia.t=0;if(++dia.i>=dia.l.length){const f=dia.fin;dia=null;$('bulle').hidden=true;f&&f()}else montrer()};
const fondu=f=>{noirVers=1;apresNoir=f};

/* ---------- Sol et collisions ---------- */
const solA=(x,z,y)=>{let h=H(x,z),s0=null;for(const s of M.solides){if(s.top>90)continue;const d=hypot(x-s.x,z-s.z);if(d<s.r&&y>=s.top-.5&&s.top>h){h=s.top;s0=s}}for(const b of M.buches)if(abs(z-b.z)<b.hw&&y>=b.top-.5&&b.top>h){h=b.top;s0=b}return[h,s0]};
const heurter=()=>{for(const s of M.solides){if(s.champi||P.y>=s.top-.5)continue;const dx=P.x-s.x,dz=P.z-s.z,d=hypot(dx,dz)||.01,m=s.r+(s.nenu||s.pierre?0:.3);if(d<m){P.x=s.x+dx/d*m;P.z=s.z+dz/d*m}}
  for(const b of M.buches)if(P.y<b.top-.5&&abs(P.z-b.z)<b.hw+.25)P.z=b.z+(P.z>b.z?1:-1)*(b.hw+.25);
  const dm=M.riv(P.z)>.4?7.5:8.6,d=P.x-X(P.z);if(abs(d)>dm)P.x=X(P.z)+Math.sign(d)*dm;P.z=min(P.z,9)};

/* ---------- Commandes ---------- */
const man={x:0,y:0,id:null,ox:0,oy:0},tou=new Set();let veutSauter=0;
const lacher=()=>{man.id=null;man.x=man.y=0;$('manche').hidden=true},joue=()=>etape!=='titre'&&etape!=='fini'&&!(dia&&dia.cine);
const vue=$('vue');
const bas=e=>{if(dia&&dia.cine){suite();return}if(!joue()||man.id!==null)return;man.id=e.pointerId;man.ox=e.clientX;man.oy=e.clientY;try{vue.setPointerCapture(e.pointerId)}catch{}const s=$('manche');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstElementChild.style.transform=''};
vue.addEventListener('pointerdown',bas);vue.addEventListener('pointermove',e=>{if(e.pointerId!==man.id)return;let x=(e.clientX-man.ox)/46,y=(e.clientY-man.oy)/46;const l=hypot(x,y);if(l>1){x/=l;y/=l}man.x=x;man.y=y;$('manche').firstElementChild.style.transform=`translate(${x*38}px,${y*38}px)`});
for(const t of['pointerup','pointercancel','lostpointercapture'])vue.addEventListener(t,e=>{if(e.pointerId===man.id)lacher()});
for(const t of['touchmove','gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
$('saut').addEventListener('pointerdown',e=>{e.preventDefault();if(dia&&dia.cine)suite();else veutSauter=.14});$('saut').addEventListener('click',e=>{if(e.detail===0)veutSauter=.14});$('bulle').addEventListener('pointerdown',suite);
addEventListener('keydown',e=>{if(etape==='titre'||etape==='fini')return;if(/^Arrow| /.test(e.key))e.preventDefault();if(e.key===' '||e.key==='Enter'){if(e.repeat)return;if(dia&&dia.cine)suite();else veutSauter=.14;return}tou.add(e.key.length===1?e.key.toLowerCase():e.key)});addEventListener('keyup',e=>tou.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>{tou.clear();lacher()});
const entree=()=>{let x=man.x,y=man.y;const k=(...l)=>l.some(q=>tou.has(q))?1:0;if(tou.size){x=k('ArrowRight','d')-k('ArrowLeft','a','q');y=k('ArrowDown','s')-k('ArrowUp','w','z');const l=hypot(x,y);if(l>1){x/=l;y/=l}}return[x,y]};
const cap=z=>atan2(X(z-3)-X(z+3),-6); // direction du sentier

/* ---------- Déroulé ---------- */
const placer=(z,d=0)=>{P.x=X(z)+d;P.z=z;P.y=H(P.x,z);P.vy=0;P.v=0;P.a=cap(z);P.sol=true};
const mettreRenard=i=>{const w=route[i];F.i=i;F.saut=null;F.x=X(w.z)+w.d;F.z=w.z;F.y=solA(F.x,F.z,99)[0];F.a=cap(w.z)};
const tousPris=()=>M.lucioles.filter(l=>l.pris).length;
const majHud=()=>{$('nb').textContent=tousPris()};
const garder=()=>{try{localStorage.renardAventure=JSON.stringify({e:etape,l:M.lucioles.map(l=>+l.pris)})}catch{}};
const ETAPES={sentier(){etape='sentier';placer(-6);F.i=0;F.x=X(-17);F.z=-17;F.y=H(F.x,F.z);cp={z:-6,d:0};carton('Suis le renard');recit('Glisse ton doigt pour marcher. Le bouton fait sauter.',7);garder()},
  ruisseau(){etape='ruisseau';cp={z:-89.5,d:0};carton('Le ruisseau');garder()},
  hibou(){etape='hibou';cp={z:-135,d:0};carton('Le bois du hibou');cycle=0;alerte=0;garder();parler([['R','Chut… Le hibou chasse, par ici.'],['R','Quand ses yeux s’allument, file sous un champignon.'],['P','Et toi ?'],['R','Moi, je suis un peu trop gros pour lui.']])},
  appel(){etape='appel';cp={z:-203,d:0};recit('Le renard t’attend. Approche-toi de lui.',5);garder()},
  monte(){etape='monte';monte.v=5;monte.d=0;monte.choc=0;P3.assis=1;P.v=0;F.saut=null;lacher();carton('Accroche-toi !');recit('Glisse à gauche et à droite. Saute par-dessus les troncs !',5);garder();note(392,.2);note(523,.2,'triangle',.12,523,.12);note(659,.4,'triangle',.12,659,.24)},
  colline(){etape='colline';P3.assis=0;F.x=X(-577)-1.6;F.z=-577;F.y=H(F.x,F.z);F.a=PI+.25;placer(-575.5,3.1);P.a=PI-.2;finT=0;garder();parler([['P','Oh… le soleil se lève.'],['R','C’est ici que les lucioles viennent dormir.'],['P','Et moi, je vois ma maison, là, en bas !'],['R','Alors tu n’es plus perdu, petite souris.'],['P','Tu reviendras me chercher ?'],['R','Demain soir. Promis.']],fin)}};
let finT=0;const fin=()=>{etape='fini';const n=tousPris(),tot=M.lucioles.length;$('gt').textContent='À demain, renard';$('gp').textContent=`${n} luciole${n>1?'s':''} sur ${tot} ${n>1?'t’ont suivi':'t’a suivi'} jusqu’à la colline, en ${temps/60|0} min ${String(temps%60|0).padStart(2,'0')} s.${chutes?` ${chutes} plongeon${chutes>1?'s':''} dans le ruisseau.`:''}${vus?` Repéré ${vus} fois par le hibou.`:' Le hibou ne t’a jamais vu.'}`;$('jouer').textContent='Rejouer';$('reprendre').hidden=true;$('titre').hidden=false;$('hud').hidden=true;try{delete localStorage.renardAventure}catch{}[523,659,784,1046].forEach((q,i)=>note(q,.5,'triangle',.1,q,i*.16))};
const rideau=[];{ // Feuilles qui cachent le renard au début
  const mat=M.vc({side:T.DoubleSide}),gs=[...M.V1,...M.V2].map(([a,b,c])=>M.feuille(4.6,1.25,.55,a,b,c)),cx=X(-12),cy=3.75,q=(dx,dy,n)=>{const z=V(dx,dy,0).normalize(),y=n.clone().addScaledVector(z,-n.dot(z)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y,z),y,z))};
  for(let i=0;i<40;i++){const ext=i<22,n=ext?22:18,a=i/n*2*PI+(ext?0:.17),r=ext?6.9:5.55+.5*sin(i*1.9),dx=cos(a),dy=sin(a),m=new T.Mesh(gs[(i*5+(i>>2))%gs.length],mat),b=.34*sin(i*2.3);m.castShadow=true;scene.add(m);
    const f=q(-dx*cos(b)+dy*sin(b),-dy*cos(b)-dx*sin(b),V(.15*sin(i),.45,1)),o=q(dx*.5+dy*.9,dy*.5-dx*.9-.3,V(0,.6,1));rideau.push({m,f,o,p:V(cx+dx*r*(ext?.92:1.12),cy+dy*r,-11.6+(ext?.0:.5)+(i%3)*.16),q:V(cx+dx*(r+1.6)*1.1,cy+dy*(r+1.3),-11.8),k:0,ph:i*1.7})}}
let ouvre=0,ouvreVers=0;
const intro=()=>{etape='intro';placer(-3.2,0);F.x=X(-17.6)+1;F.z=-17.6;F.y=H(F.x,F.z)-1.35;F.a=0;ouvre=0;ouvreVers=0;temps=0;chutes=vus=0;
  parler([['P','Il y a quelqu’un ?']],()=>{ouvreVers=1;souffle(.2,.9,2400);t0=0;etape='sort'})};
const demarrer=(e)=>{try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();sortie=ac.createGain();sortie.gain.value=.9;sortie.connect(ac.destination)}ac.resume()}catch{}$('titre').hidden=true;$('hud').hidden=false;majHud();aller(e)};
const aller=e=>{dia=null;$('bulle').hidden=true;P3.assis=0;R.E.joie.value=0;camP=null;R.E.lueur.value=e==='intro'?2.2:1;if(e!=='intro')ouvre=ouvreVers=1;if(e==='intro'){for(const l of M.lucioles){l.pris=false;l.g.scale.setScalar(1);l.g.position.set(l.x,l.y,l.z)}prises=[];majHud();return intro()}
  if(e==='sentier')ETAPES.sentier();if(e==='ruisseau'){placer(-88);mettreRenard(6);ETAPES.ruisseau()}if(e==='hibou'){placer(-135);mettreRenard(iHib-1);ETAPES.hibou()}if(e==='appel'||e==='monte'){placer(-203);mettreRenard(route.length-1);ETAPES.appel()}if(e==='colline')ETAPES.colline()};

/* ---------- Renard guide ---------- */
function guider(dt){
  const w=route[F.i],ecart=F.z-P.z;let vit=0;
  if(F.saut){const s=F.saut;s.t+=dt/s.d;const k=min(1,s.t);F.x=s.x0+(s.x1-s.x0)*k;F.z=s.z0+(s.z1-s.z0)*k;F.y=s.y0+(s.y1-s.y0)*k+sin(k*PI)*s.h;F.a+=ang(atan2(s.x1-s.x0,s.z1-s.z0),F.a)*min(1,dt*12);R.jouer('Run');R.maj(dt,.75);if(k===1){F.saut=null;F.i=s.i;souffle(.08,.12,500)}return}
  const limite=etape==='sentier'?6:etape==='ruisseau'?iHib-1:route.length-1,dx=X(w.z)+w.d-F.x,dz=w.z-F.z,d=hypot(dx,dz);let attend=false;
  if(d>.5){vit=etape==='hibou'?6:d>7||P.z<F.z+7?8.6:4.2;const a=atan2(dx,dz);F.a+=ang(a,F.a)*min(1,dt*6);F.x+=dx/d*min(d,vit*dt);F.z+=dz/d*min(d,vit*dt)}
  else{const n=route[F.i+1],pres=hypot(F.x-P.x,F.z-P.z);let part=n&&F.i<limite&&(pres<(n.vite||w.vite?11:10.5)||P.z<F.z-2);if(etape==='hibou'&&w.abri!==undefined){const ab=M.abris[w.abri];part=n&&P.z<ab.z+2.4}
    if(part&&dia===null){if(n.saut){const x1=X(n.z)+n.d,l=hypot(x1-F.x,n.z-F.z);F.saut={t:0,d:max(.5,l/11),x0:F.x,z0:F.z,y0:F.y,x1,z1:n.z,y1:solA(x1,n.z,99)[0],h:n.saut,i:F.i+1}}else F.i++}else attend=true}
  if(attend){const vers=cap(F.z)+(F.i%2?1:-1)*(etape==='appel'?1.5:.95);F.a+=ang(vers,F.a)*min(1,dt*2.5);if(t0>9&&hypot(F.x-P.x,F.z-P.z)>17&&!dia&&etape!=='hibou'){t0=0;parler([['R',['Par ici, petite souris !','Tu viens ?','Je t’attends !'][Math.random()*3|0]]],null,false)}}
  if(M.riv(F.z)<.3||d>.5||F.i<6)F.y+=(solA(F.x,F.z,F.y+1.5)[0]-F.y)*min(1,dt*14);
  R.jouer(vit>6?'Run':vit?'Walk':'Survey');R.maj(dt,vit>6?1.05:vit?1.25:1);R.vise=attend||etape==='appel'?V(P.x,P.y+1,P.z):null}

/* ---------- Pépin ---------- */
const plouf=()=>{chutes++;pop('PLOUF !',P.x,M.EAU+1.4,P.z,1.2);souffle(.3,.5,700);note(320,.4,'sine',.12,90);fondu(()=>{placer(cp.z,cp.d);const s=cp.s;if(s){P.x=s.x;P.z=s.z;P.y=s.top}})};
function marcher(dt){
  const[ix,iy]=noirVers?[0,0]:entree(),f=min(1,hypot(ix,iy)),yaw=camYaw,vx=(ix*cos(yaw)+iy*sin(yaw)),vz=(-ix*sin(yaw)+iy*cos(yaw)),VM=6.6;
  P.v+=((f>.1?f*VM:0)-P.v)*min(1,dt*(P.sol?12:9));if(f>.1){P.dx=vx/f;P.dz=vz/f;P.a+=ang(atan2(vx,vz),P.a)*min(1,dt*13)}
  P.x+=(P.dx||0)*P.v*dt;P.z+=(P.dz||0)*P.v*dt;heurter();
  veutSauter-=dt;P.coyote=P.sol?.12:(P.coyote||0)-dt;if(veutSauter>0&&P.coyote>0){P.vy=9.2;P.sol=false;P.coyote=0;veutSauter=0;note(360,.16,'sine',.10,720)}
  const[h,s]=solA(P.x,P.z,P.y);P.vy-=24*dt;const ny=P.y+P.vy*dt;
  if(ny<=h||P.sol&&P.vy<=0&&P.y-h<.35){if(!P.sol&&P.vy<-5)souffle(.06,.08,500);if(s&&s.champi&&P.vy<-4){P.vy=14.5;P.y=h;P.sol=false;pop('BOING !',P.x,P.y+1.6,P.z);note(180,.35,'sine',.16,620)}else{P.y=h;P.vy=0;P.sol=true}}else{P.y=ny;P.sol=false}
  if(P.sol&&P.v>1){P.pas=(P.pas||0)+P.v*dt;if(P.pas>1.25){P.pas=0;souffle(.022,.05,s?900:2300)}}
  if(etape==='ruisseau'){for(const g of M.gues)if(g.nenu){const dessus=P.sol&&s===g;g.t=borne(g.t+(dessus?dt/1.35:-dt/1.2),0,1);const y=g.y0-S(.45,1,g.t)*1.5;g.top=y;g.nenu.position.y=y-.08;g.nenu.rotation.z=dessus?sin(Ur.temps.value*9)*.04*g.t:0;if(dessus){P.y=y}}if(P.sol&&s&&s.pierre)cp={z:s.z,d:0,s};if(P.y<M.EAU-.25&&!noirVers)plouf()}
  P3.maj(dt,P.v,P.sol,P.vy)}

/* ---------- Hibou ---------- */
function guetter(dt){
  const o=M.hibou,c=6.6;cycle+=dt;const k=cycle%c,ouvert=k>2.3,feu=k>3.05&&!noirVers;
  o.yeux.forEach(({pa})=>{pa.position.y+=((ouvert?1.05:.08)-pa.position.y)*min(1,dt*12);pa.scale.y+=((ouvert?.35:1)-pa.scale.y)*min(1,dt*12)});if(ouvert&&k-dt<=2.3){pop('HOU…',o.g.position.x+4,o.g.position.y+3.4,o.g.position.z+2,1.1);note(330,.35,'sine',.13,300);note(300,.6,'sine',.13,260,.4);spot.x=P.x+(Math.random()<.5?-1:1)*9;spot.z=P.z-3}
  const tx=feu?spot.x:P.x,tz=feu?spot.z:P.z,loc=V(tx,H(tx,tz),tz).sub(V(o.g.position.x,o.g.position.y+3,o.g.position.z));o.t.rotation.y+=ang(atan2(loc.x,loc.z),o.t.rotation.y)*min(1,dt*5);o.t.rotation.x+=(.42-o.t.rotation.x)*dt*3;
  spot.on+=((feu?1:0)-spot.on)*min(1,dt*10);o.lum.visible=o.fais.visible=spot.on>.03;
  const ab=M.abris.find(a=>hypot(a.x-P.x,a.z-P.z)<a.r&&P.y<a.y+2);
  if(feu){const dx=P.x-spot.x,dz=P.z-spot.z,d=hypot(dx,dz)||1,v=min(d,(ab?2.2:4.6)*dt);spot.x+=dx/d*v;spot.z+=dz/d*v}
  const y=H(spot.x,spot.z);o.lum.position.set(spot.x,y+.16,spot.z);o.lum.scale.setScalar(spot.r*max(.01,spot.on));const a=V(o.g.position.x+.8,o.g.position.y+3,o.g.position.z+1.4),b=V(spot.x,y,spot.z),L=a.distanceTo(b);o.fais.position.copy(a);o.fais.scale.set(spot.r*spot.on,L,spot.r*spot.on);o.fais.quaternion.setFromUnitVectors(V(0,-1,0),b.sub(a).normalize());
  const vu=feu&&!ab&&hypot(P.x-spot.x,P.z-spot.z)<spot.r*.93&&!dia;alerte=borne(alerte+(vu?dt/.75:-dt/.8));$('alerte').style.opacity=alerte;
  if(ab&&ab.z<cp.z-1){cp={z:ab.z,d:ab.x-X(ab.z)-Math.sign(ab.x-X(ab.z))*1.3};if(ab===M.abris[0])recit('Bien caché ! Attends que la lumière s’éteigne, puis cours au suivant.',5)}
  if(alerte>=1&&!noirVers){vus++;alerte=0;pop('HOU !',P.x,P.y+2.4,P.z,1.5);note(420,.7,'sawtooth',.09,160);secousse=.4;fondu(()=>{placer(cp.z,cp.d);cycle=0;spot.on=0;recit('Le renard a fait du bruit pour distraire le hibou. Réessaie !',4)})}}

/* ---------- Chevauchée ---------- */
const dos=V();
function chevaucher(dt){
  const[ix]=entree(),finir=F.z<M.ARRET+22;monte.choc=max(0,monte.choc-dt);monte.v+=((finir?6:monte.choc?7:16.5)-monte.v)*min(1,dt*(monte.choc?6:1.1));
  monte.vd=(monte.vd||0)+((finir?-monte.d*1.2:ix*9.5)-(monte.vd||0))*min(1,dt*6);monte.d=borne(monte.d+monte.vd*dt,-6.4,6.4);
  F.z-=monte.v*dt;F.x=X(F.z)+monte.d;const h=H(F.x,F.z);
  veutSauter-=dt;if(veutSauter>0&&F.y-h<.25&&!finir){F.vy=13.5;veutSauter=0;note(240,.25,'sine',.13,560);monte.air=1}F.vy=(F.vy||0)-27*dt;F.y+=F.vy*dt;if(F.y<=h){if(monte.air&&F.vy<-6){souffle(.13,.14,420);secousse=.12}F.y=h;F.vy=0;monte.air=0}else if(!monte.air&&F.y-h<.6){F.y=h;F.vy=0}
  for(const b of M.buches)if(!b.touche&&abs(F.z-4-b.z)<1.3&&b.z<M.MONTE&&F.y<b.top-.55){b.touche=1;monte.choc=.8;secousse=.5;F.vy=7.5;monte.air=1;pop('BOUM !',F.x,F.y+5,F.z,1.2);note(110,.3,'square',.1,50);souffle(.25,.2,300)}
  F.a=atan2(X(F.z-3)-X(F.z+3)+monte.vd*.55*6/16,-6);R.g.rotation.x=0;R.jouer('Run');R.maj(dt,monte.air?.35:monte.v/12.5);R.vise=null;
  monte.ph+=dt*monte.v*.9;monte.pas=(monte.pas||0)+dt*monte.v;if(monte.pas>4.6&&!monte.air){monte.pas=0;souffle(.06,.07,380)}
  if(F.z<M.ARRET&&!noirVers)fondu(()=>{camP=null;ETAPES.colline()})}

/* ---------- Boucle de jeu ---------- */
function jouer(dt){
  Ur.temps.value+=dt;t0+=dt;temps+=etape==='titre'||etape==='fini'?0:dt;ouvre+=(ouvreVers-ouvre)*min(1,dt*1.9);
  if(noirVers){noir=min(1,noir+dt*3.4);if(noir===1){const f=apresNoir;noirVers=0;apresNoir=null;f&&f()}}else noir=max(0,noir-dt*2.4);
  if(dia){dia.t+=dt;if(dia.t>dia.l[dia.i][1].length*.062+1.7)suite()}recitT-=dt;if(recitT<0)$('recit').classList.remove('la');
  if(etape==='titre'){F.x=X(-17.6)+1;F.z=-17.6;F.y=H(F.x,F.z)-1.35;F.a=0;R.E.lueur.value=2.2;placer(-3.2);R.jouer('Survey');R.vise=V(P.x,2.4,P.z);R.maj(dt);P3.maj(dt,0,true)}
  else if(etape==='intro'||etape==='sort'||etape==='parle'){R.vise=V(P.x,P.y+1.2,P.z);let v=0;if(etape==='sort'&&t0>.5){R.E.lueur.value+=(1-R.E.lueur.value)*dt*2;if(F.z<-14.6){v=2.6;F.z+=v*dt}else if(t0>2.6){etape='parle';parler([['R','Tiens… une souris qui n’a pas peur du renard ?'],['P','Si, un peu. Mais je suis perdu, et la nuit va tomber.'],['R','Alors tu as de la chance. Je connais la forêt par cœur.'],['R','Suis-moi, petite souris. Et reste près de moi.']],()=>{R.E.joie.value=0;camP=null;ETAPES.sentier()})}}
    F.y=H(F.x,F.z)-(etape==='intro'?1.35:etape==='sort'?1.35*(1-S(.2,1.3,t0)):0);R.jouer(v?'Walk':'Survey');R.maj(dt,.9);R.E.joie.value=dia&&dia.l[dia.i][0]==='R'&&dia.i!==0?1:0;P3.maj(dt,0,true)}
  else if(etape==='colline'||etape==='fini'){finT+=dt;R.vise=dia&&dia.l[dia.i][0]==='R'?V(P.x,P.y+1,P.z):V(F.x+4,F.y+5,F.z-40);R.jouer('Survey');R.maj(dt,.7);R.E.joie.value=etape==='fini'||dia&&dia.i>2?1:0;P3.maj(dt,0,true)}
  else if(etape==='monte')chevaucher(dt);
  else{if(!(dia&&dia.cine))marcher(dt);else P3.maj(dt,P.v=0,true);guider(dt);
    if(etape==='sentier'){if(P.z<-85&&F.i>=6){ETAPES.ruisseau();parler([['R','De pierre en pierre. Les nénuphars s’enfoncent, ne traîne pas !']],null,false)}}
    else if(etape==='ruisseau'&&P.z<-132.5&&P.sol)ETAPES.hibou();
    else if(etape==='hibou'){guetter(dt);if(P.z<-200){spot.on=0;M.hibou.lum.visible=M.hibou.fais.visible=false;alerte=0;$('alerte').style.opacity=0;ETAPES.appel()}}
    else if(etape==='appel'&&!dia&&!noirVers&&hypot(F.x-P.x,F.z-P.z)<4.6&&F.i===route.length-1)parler([['R','Bravo. Tu n’as même pas tremblé.'],['P','Mes moustaches, si.'],['R','La colline est loin. Allez, grimpe sur mon dos !']],()=>fondu(()=>{camP=null;ETAPES.monte()}))}
  // Lucioles : on les attrape, puis elles suivent
  const q=etape==='monte'?V(F.x,F.y+4.6,F.z):V(P.x,P.y+.8,P.z),rp=etape==='monte'?3.4:1.35;let n=0;for(const l of M.lucioles){if(!l.pris){if(abs(l.z-q.z)<6&&hypot(l.x-q.x,(l.y-q.y)*(etape==='monte'?.6:1),l.z-q.z)<rp&&joue()){l.pris=true;prises.push(l);majHud();pop('+1',l.x,l.y+.7,l.z,.7);const b=[0,2,4,7,9][prises.length%5];note(660*Math.pow(2,b/12),.3,'sine',.12);note(990*Math.pow(2,b/12),.35,'sine',.07,990*Math.pow(2,b/12),.07)}else l.g.position.y=l.y+sin(Ur.temps.value*2+l.i)*.14}}
  for(const l of prises){const a=Ur.temps.value*.9+n*2.399,r=.9+(n%5)*.28+(etape==='monte'?1.1:0),h=1.3+(n%4)*.35+sin(a*1.7)*.2;const b=etape==='monte'?q:V(P.x,P.y,P.z);l.g.position.lerp(V(b.x+cos(a)*r,b.y+h,b.z+sin(a)*r+.6),min(1,dt*(etape==='monte'?9:5)));l.g.scale.setScalar(.62);n++}
  musique(dt)}

/* ---------- Image ---------- */
let camP=null,camL=V(),camYaw=0,LA=1,HA=1,visee=V();
const taille=()=>{LA=innerWidth;HA=innerHeight;rendu.setSize(LA,HA,false);cam.aspect=LA/HA};addEventListener('resize',taille);taille();
const poser=(dt)=>{R.g.position.set(F.x,F.y,F.z);R.g.rotation.y=F.a;
  if(etape==='monte'){R.g.updateMatrixWorld(true);R.os[3].getWorldPosition(dos);P3.g.position.set(dos.x+sin(F.a)*.25,dos.y+.95,dos.z+cos(F.a)*.25);P3.g.scale.setScalar(1.3);P3.g.rotation.set(0,F.a,-monte.vd*.02);P3.maj(dt,0,!monte.air,F.vy||0);P.x=F.x;P.z=F.z;P.y=F.y}
  else{P3.g.scale.setScalar(1);P3.g.position.set(P.x,P.y,P.z);P3.g.rotation.set(0,P.a,0)}
  for(const r of rideau){const k=borne(ouvre*1.25-(r.ph%1)*.25),b=k*k*(3-2*k);r.m.visible=camP===null||F.z>-60&&P.z>-14;r.m.quaternion.slerpQuaternions(r.f,r.o,b);r.m.position.lerpVectors(r.p,r.q,b);if(etape==='titre'||ouvre<.5)r.m.rotateX(sin(Ur.temps.value*(sin(Ur.temps.value*.6)>.6?19:1.6)+r.ph)*.025)}
  // Caméra
  const po=LA<HA,but=V(),vers=V();let fov=po?60:44,vif=5;
  if(etape==='titre'||etape==='intro'||etape==='sort'||etape==='parle'){const x=X(-12);if(etape==='titre'){but.set(x+.5,2.1,po?3.4:2.6);vers.set(x+(po?0:-1.6),po?2.7:2.6,-11);fov=po?58:44}else if(dia&&dia.l[dia.i][0]==='P'){but.set(P.x+1.5,1.5,P.z-3.6);vers.set(P.x-.1,P.y+.95,P.z);fov=po?48:36}else{const k=S(0,1,(F.z+17.6)/3);but.set(P.x+1.5,1.9+k*.2,P.z+3.4-k*.9);vers.set(F.x,(po?3.2:4.4)+k*.5,F.z+4);fov=po?54:38}vif=etape==='titre'?20:3.2}
  else if(etape==='colline'||etape==='fini'){const k=S(0,9,finT),a=PI+.5-k*1.0,mx=(F.x+P.x)/2+.1,mz=F.z-.6,r=po?16.5:13;if(dia&&dia.i===0||finT<3){but.set(mx+2.5,F.y+4.8,F.z+(po?15:12));vers.set(mx,F.y+3.4,F.z-10)}else{but.set(mx+sin(a)*r,F.y+3.6,mz+cos(a)*r);vers.set(mx,F.y+(etape==='fini'?(po?.6:2.6):2.6),mz)}if(etape==='fini'){but.set(mx+3.5,F.y+4.6,F.z+(po?21:16));vers.set(mx+(po?-.4:-4),F.y+(po?2.6:3.6),F.z-10)}fov=po?52:40;vif=1.6}
  else{const m=etape==='monte',zc=m?F.z:P.z,x=m?F.x:P.x,y=m?H(F.x,F.z)+(F.y-H(F.x,F.z))*.35:P.y,a=cap(zc-(m?6:2)),lat=(x-X(zc)),bx=X(zc)+lat*(m?.75:.8),D=m?(po?16.5:14):(po?7.6:7),h=m?(po?9.6:8):(po?3.9:3.2);
    but.set(bx-sin(a)*D,0,zc-cos(a)*D);but.y=max(y+h,H(but.x,but.z)+1.6);vers.set(bx+sin(a)*(m?7:4.5),y+(m?2.6:1.5),zc+cos(a)*(m?7:4.5));if(m){but.x+=po?4.2:4.8;vers.x+=po?.5:0}if(m)fov=(po?62:50)+monte.v*.35;vif=m?7:4.2;
    if(dia&&dia.cine&&!m){const mx=(F.x+P.x)/2,mz=(F.z+P.z)/2,q=max(7,hypot(F.x-P.x,F.z-P.z));but.set(mx-sin(a)*q*1.25+cos(a)*q*.5,P.y+3.4,mz-cos(a)*q*1.25-sin(a)*q*.5);vers.set(mx+(F.x-mx)*.45,P.y+2.3,mz+(F.z-mz)*.45);vif=2.6;fov=po?56:40}}
  if(!camP){camP=but.clone();camL.copy(vers);cam.fov=fov}const k=1-Math.exp(-vif*dt);camP.lerp(but,k);camL.lerp(vers,1-Math.exp(-vif*1.35*dt));cam.fov+=(fov-cam.fov)*k;
  secousse=max(0,secousse-dt);const s=calme?0:secousse*.7;cam.position.set(camP.x+(Math.random()-.5)*s,camP.y+(Math.random()-.5)*s,camP.z);cam.lookAt(camL);cam.updateProjectionMatrix();cam.updateMatrixWorld();camYaw=atan2(-(camL.x-camP.x),-(camL.z-camP.z));
  for(const l of M.lucioles){l.g.visible=abs(l.g.position.z-cam.position.z)<95;l.halo.quaternion.copy(cam.quaternion);l.halo.scale.setScalar(1+sin(Ur.temps.value*3+l.i)*.14)}};
const pt=V(),ecran=p=>{pt.copy(p).project(cam);return{x:(pt.x+1)*LA/2,y:(1-pt.y)*HA/2,ok:pt.z<1}};
const interface_=dt=>{$('noir').style.opacity=noir;const cine=!!(dia&&dia.cine)||/intro|sort|parle|colline/.test(etape);$('hud').classList.toggle('cine',cine);
  if(dia){const r=dia.l[dia.i][0]==='R',p=r?R.os[6].getWorldPosition(V()).add(V(0,1.5,0)):P3.g.position.clone().add(V(0,1.75,0)),e=ecran(p),b=$('bulle'),w=b.offsetWidth,h=b.offsetHeight,x=borne(e.ok?e.x:LA/2,w/2+12,LA-w/2-12),y=borne(e.ok?e.y-18:HA*.3,h+66,HA*.80);b.style.transform=`translate(${x-w/2}px,${y-h}px)`;b.style.setProperty('--q',borne((e.ok?e.x:x)-(x-w/2),26,w-26)+'px')}
  for(let i=pops.length;i--;){const p=pops[i];p.t+=dt;const e=ecran(pt.copy(p.p).add(V(0,p.t*.9,0)).clone()),k=min(1,p.t*8);p.e.style.transform=`translate(${e.x}px,${e.y}px) translate(-50%,-100%) rotate(-7deg) scale(${p.g*k*(1+max(0,.22-p.t))})`;p.e.style.opacity=e.ok?(p.t>.8?1-(p.t-.8)*3:1):0;if(p.t>1.15){p.e.remove();pops.splice(i,1)}}
  $('saut').hidden=cine};
let av=0,fige=false,lent=16,nb=0,def=min(devicePixelRatio,2);const image=dt=>{poser(dt);M.eclairer(etape==='monte'?V(F.x,F.y,F.z-4):etape==='colline'||etape==='fini'?V(F.x,F.y,F.z):V(P.x,P.y,P.z-4),cam);interface_(dt);rendu.render(scene,cam)};
const boucle=ms=>{requestAnimationFrame(boucle);const dt=min(.045,(ms-av)/1000||0);lent+=((dt*1000)-lent)*.04;av=ms;if(fige)return;if(++nb>100&&lent>25&&def>1&&!document.hidden){nb=0;def=max(1,def-.25);rendu.setPixelRatio(def);taille()} // téléphone à la peine : moins de pixels
  jouer(dt);image(dt)};

/* ---------- Départ ---------- */
let sauve=null;try{sauve=JSON.parse(localStorage.renardAventure||'null')}catch{}
if(sauve&&ETAPES[sauve.e]&&sauve.e!=='sentier'){$('reprendre').hidden=false;$('reprendre').onclick=()=>{sauve.l.forEach((v,i)=>{if(v&&M.lucioles[i]){M.lucioles[i].pris=true;prises.push(M.lucioles[i])}});demarrer(sauve.e)}}
$('jouer').onclick=()=>{for(const b of M.buches)b.touche=0;$('jouer').textContent='Commencer l’aventure';$('gt').textContent='La souris et le renard';demarrer('intro')};
jouer(.01);image(.01);$('titre').classList.add('pret');$('jouer').disabled=false;$('jouer').textContent='Commencer l’aventure';requestAnimationFrame(boucle);
window.aventure={P,F,M,man,aller:e=>{$('titre').hidden=true;$('hud').hidden=false;aller(e)},saute:()=>veutSauter=.14,suite:()=>{if(dia){dia.t=1;suite()}},pas:(n,dt=1/30)=>{fige=true;for(let i=0;i<n;i++){jouer(dt);poser(dt)}},voir:()=>{fige=true;image(.001)},libre:()=>fige=false,etat:()=>({etape,dia:!!dia,cine:!!(dia&&dia.cine),z:+P.z.toFixed(1),fz:+F.z.toFixed(1),y:+P.y.toFixed(2),sol:P.sol,chutes,vus,cycle:cycle%6.6,n:tousPris(),temps:+temps.toFixed(0),noir:!!noirVers,choc:monte.choc}),info:()=>rendu.info.render,yaw:()=>camYaw};
}

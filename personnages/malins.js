// Variantes de l'humeur « malin » sur la tête retenue. Couples [côté droit, côté gauche] tels qu'on les voit de face.
{const h={tete:0,houpette:'crete',W:3.4,H:3.3,ey:62.0,ex:6.9,pente:.10,oh:22,ol:1.15,oe:6},P=[.22,.10,-99],G=[99,0,-99];
// coin : coins de gueule tirés ; lev : babine levée ; ouvre : mâchoire ; dent : croc sorti ; pau : paupières [hauteur, pente, paupière du bas] ; clo : oeil fermé
const base={coin:[1,0],lev:[1,0],ouvre:0,dent:0,pauD:P,pauG:P,clo:[0,0],reg:[.9,0]};
// garde : expressions retenues pour le jeu, en plus de Neutre, Sourire et Rire
window.MALINS=[
{nom:'L’actuel',garde:true,mot:'Babine levée d’un côté, pour comparer'},
{nom:'Bouche cousue',mot:'Sourire en coin, gueule fermée, aucune dent',lev:[0,0]},
{nom:'Le croc',garde:true,mot:'Gueule fermée, un seul croc qui dépasse',coin:[.9,.35],lev:[0,0],dent:1,reg:[.8,0]},
{nom:'Toutes dents',mot:'Les deux babines levées, dents serrées',coin:[1,1],lev:[1,1],pauD:[.12,.14,-99],pauG:[.12,.14,-99],reg:[.3,0]},
{nom:'Le clin d’œil',garde:true,mot:'Un œil fermé, l’autre bien ouvert',coin:[1,.2],lev:[.55,0],clo:[1,0],pauG:G,reg:[.5,0]},
{nom:'Le sceptique',mot:'Une paupière baissée, l’autre œil grand ouvert',coin:[1,0],lev:[0,0],pauD:G,pauG:[.02,.04,-99],reg:[.9,0]},
{nom:'Le mauvais coup',mot:'Yeux plissés, il ricane gueule entrouverte',coin:[1,.75],lev:[.35,.2],ouvre:.36,pauD:[.20,.12,-.42],pauG:[.20,.12,-.42],reg:[.5,.1]},
{nom:'Le sournois',garde:true,mot:'Yeux en fente, regard de côté, petit sourire',coin:[.65,.65],lev:[0,0],pauD:[.02,.03,-.50],pauG:[.02,.03,-.50],reg:[1.7,.22]}].map(v=>({...base,...v}));
window.STYLES=MALINS.map(v=>({...h,nom:v.nom,mot:v.mot}));
// Applique la variante ; q = 1 d'un coup, sinon en douceur
window.poserMalin=(M,v,oui,q=1)=>{const l=(u,k,c)=>u[k]+=(c-u[k])*q,o=+oui;l(M.coin.value,'x',o*v.coin[0]);l(M.coin.value,'y',o*v.coin[1]);l(M.lev.value,'x',o*v.lev[0]);l(M.lev.value,'y',o*v.lev[1]);l(M.ouvre,'value',o*v.ouvre);l(M.dent,'value',o*v.dent);
 M.malin.value=o;M.pauD.value.set(...v.pauD);M.pauG.value.set(...v.pauG);M.clo.value.set(o*v.clo[0],o*v.clo[1]);M.regard.value.set(o*v.reg[0],o*v.reg[1])}}

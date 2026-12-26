// Six regards pour la vilaine chouette
const ROND={rond:1,taille:4.9,hautP:-.35,basP:-.40,pente:0,sourcils:[4,3.1,-.06]};
window.VARIANTES=[
['La braise','Celle que tu as déjà : yeux de feu plissés',{}],
['L’œil rond','Yeux blancs bien ronds, gros contour noir, pupille en trait, comme le renard',{...ROND}],
['Le regard en coin','Les mêmes yeux ronds, mais elle t’observe de côté',{...ROND,reg:[.40,-.04],trait:[.06,.27],hautP:.02,sourcils:[4,2.5,-.02]}],
['La furieuse','Yeux ronds coupés net par les sourcils',{...ROND,hautP:.20,pente:.46,trait:[.06,.24],reg:[0,-.10],sourcils:[5,.5,0]}],
['Le masque de suie','Visage tout noir, on ne voit que les yeux ronds',{...ROND,noir:1,hautP:-.05,pente:.26,sourcils:[4,2.0,0]}],
['La lune jaune','Yeux ronds jaunes, trait très fin, regard fixe',{...ROND,iris:'mix(vec3(1.,.80,.20),vec3(1.,.67,.10),smoothstep(.45,.75,a))',trait:[.038,.44],taille:5.15,sourcils:[4,3.3,-.08]}]
].map(([nom,mot,o])=>({nom,mot,...o}));

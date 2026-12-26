// Six corps au choix pour la tête retenue (Les yeux ronds, crâne regonflé)
window.VARIANTES=[
['L’actuel','Celui que tu connais, pour comparer'],
['La rondouillette','Gros ventre rond, pattes courtes et potelées'],
['La brindille','Tout menu, longues pattes fines, salopette courte'],
['La poire','Épaules étroites, gros derrière, salopette bouffante'],
['Le bout de chou','Corps minuscule, la tête paraît énorme'],
['La trop grande salopette','Vêtement large qui tombe sur les pieds'],
].map(([nom,mot],i)=>({...TETES_CHOIX[5],nom,mot,corps:i,tete:6,R:5.6,ox:6.7,oy:38.2,inc:.74}));

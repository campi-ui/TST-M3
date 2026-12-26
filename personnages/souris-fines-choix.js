// Déclinaisons de « La brindille » avec la tête regonflée ; th = taille de la tête
window.VARIANTES=[
['La brindille','Le corps que tu as choisi, avec la nouvelle tête',1],
['La sauterelle','Très longues pattes, tout petit buste',.90],
['Le fil','Encore plus fine, bras et pattes comme des allumettes',.90],
['La petite brindille','Aussi menue mais plus courte, grosse tête d’enfant',1],
['Les longs bras','Bras qui pendent, grandes mains, grands pieds',.94],
['La cloche','Salopette évasée sur des pattes fines',.94],
].map(([nom,mot,th],i)=>({...TETES_CHOIX[5],nom,mot,th,corps:i,tete:6,R:5.6,ox:6.7,oy:38.2,inc:.74}));

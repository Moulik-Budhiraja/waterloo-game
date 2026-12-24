import type {Row} from '../localized-text-system/messages.ts'

function setting<const K extends string,const P extends Row['params']>(key:K,params:P,en:string,fr:string){
  return {id:`settings-menu.${key}` as const,owner:'settings-menu',context:'Settings · '+key,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
export const settingsMessages=[
  setting('screen.title',{},'Settings','Réglages'),
  setting('screen.empty',{},'Nothing to set here yet','Rien à régler ici pour l’instant'),
  setting('screen.failed',{},'Could not change this setting','Impossible de modifier ce réglage'),
  setting('screen.unsaved',{},'Not saved on this device. Your choices last until you close the game.',
    'Non enregistré sur cet appareil. Vos choix durent jusqu’à la fermeture du jeu.'),
  setting('screen.unread',{},'Older settings could not be read. Defaults are in use, and changes last until you close the game.',
    'Les anciens réglages n’ont pas pu être lus. Les réglages par défaut sont utilisés et vos changements durent jusqu’à la fermeture du jeu.'),
  setting('section.display',{},'Display','Affichage'),
  setting('section.graphics',{},'Graphics','Graphismes'),
  setting('section.controls',{},'Controls','Commandes'),
  setting('section.gameplay',{},'Gameplay','Jeu'),
  setting('section.language',{},'Language','Langue'),
  setting('range.less',{name:'literal'},'Decrease {name}','Diminuer · {name}'),
  setting('range.more',{name:'literal'},'Increase {name}','Augmenter · {name}'),
  setting('sample.speech',{name:'literal'},'{name}: See you at the library.','{name} : On se voit à la bibliothèque.'),
  setting('sample.sound',{},'[Door opens]','[Porte qui s’ouvre]'),
  setting('sample.off',{},'Subtitles are off','Les sous-titres sont désactivés'),
  setting('controls.title',{},'Controls for this device','Commandes de cet appareil'),
  setting('controls.arrows',{},'Arrow keys','Touches fléchées'),
  setting('controls.wheel',{},'Wheel','Molette'),
  setting('controls.click',{},'Click','Clic'),
  setting('controls.zoom',{},'Move the camera nearer or farther','Rapprocher ou éloigner la caméra'),
  setting('controls.use',{},'Punch or use the held item','Frapper ou utiliser l’objet en main'),
  setting('controls.interact',{},'Interact','Interagir'),
  setting('controls.throw',{},'Throw or put down what you carry','Lancer ou déposer ce que vous portez'),
  setting('controls.stick',{},'Stick','Manche'),
  setting('controls.push',{},'Move. Push to the edge to run','Se déplacer. Pousser au bord pour courir'),
  setting('controls.drag',{},'Drag the view','Glisser sur la vue'),
  setting('controls.jump',{},'Jump button','Bouton de saut'),
  setting('controls.sprint',{},'Sprint button','Bouton de sprint'),
  setting('controls.action',{},'Action button','Bouton d’action'),
  setting('controls.act',{},'Interact, punch or use the held item','Interagir, frapper ou utiliser l’objet en main')
] as const

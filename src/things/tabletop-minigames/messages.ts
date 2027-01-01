import type {Row} from '../localized-text-system/messages.ts'

function words<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:string,fr:string){
  return {id:`tabletop-minigames.game.${key}` as const,owner:'tabletop-minigames',context:'Last Knock · '+context,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
export const gameMessages=[
  words('ask','Prompt beside a seated person',{},'Ask to play Last Knock','Proposer une partie de Dernier coup'),
  words('start','Prompt in the seat beside them',{},'Play Last Knock','Jouer au Dernier coup'),
  words('beside','Just sat down beside them, with a mouse',{},'Click to play Last Knock with them.','Cliquez pour jouer au Dernier coup.'),
  words('leave','Prompt during a game',{},'Leave game','Quitter la partie'),
  words('rules','Accepted invitation',{},
    'Sit beside them to play. Take turns knocking once or twice on the counter. Whoever lands the seventh knock wins.',
    'Asseyez-vous à côté pour jouer. Frappez le comptoir une ou deux fois, à tour de rôle. Le septième coup gagne.'),
  words('hint','Start of a game, with a mouse and keys',{},
    'Point at the near half for one knock or the far half for two, then click or press Space.',
    'Visez la moitié proche pour un coup ou la moitié éloignée pour deux, puis cliquez ou appuyez sur Espace.'),
  words('hint-touch','Start of a game, on a touch screen',{},
    'Touch the near half for one knock or the far half for two, then press the knock button.',
    'Touchez la moitié proche pour un coup ou la moitié éloignée pour deux, puis appuyez sur le bouton pour frapper.'),
  words('full','No stool left beside them',{},'There is no free stool beside them.','Aucun tabouret n’est libre à côté.'),
  words('view','The view could not be placed',{},'You cannot see the counter well enough to play.','Vous ne voyez pas assez bien le comptoir pour jouer.'),
  words('one','Action and readout for one knock',{},'Knock once','Un coup'),
  words('two','Action and readout for two knocks',{},'Knock twice','Deux coups'),
  words('over','Two knocks would pass seven',{},'Only one left','Un seul coup'),
  words('throw','Action in the aiming exercise',{},'Throw','Lancer'),
  words('yours','Readout on the player’s turn',{},'Your turn','À vous'),
  words('theirs','Readout on the other turn',{},'Their turn','À l’autre'),
  words('count','Readout of a shared count',{count:'count',target:'count'},'{count} of {target}','{count} sur {target}'),
  words('target','Readout name of the scoring square in the aiming exercise',{low:'fixed1',high:'fixed1'},'Target {low}–{high}','Cible {low}–{high}'),
  words('least','Least effort that scores in the aiming exercise',{least:'fixed1'},'≥ {least}','≥ {least}'),
  words('spot','Readout name of the cursor in the aiming exercise',{u:'fixed3',v:'fixed3'},'{u} / {v}','{u} / {v}'),
  words('score','Score in the aiming exercise',{score:'count'},'{score}','{score}'),
  words('row','Readout name of the row exercise',{},'Position','Position'),
  words('won','Result',{},'Seven. You win.','Sept. Vous gagnez.'),
  words('lost','Result',{},'Seven. They win.','Sept. L’autre gagne.'),
  words('quit','The player left after a knock',{count:'count'},'You left at {count}. They win.','Partie quittée à {count}. L’autre gagne.'),
  words('stopped','The game could not go on',{},'The game stopped. Nobody wins.','La partie s’est arrêtée. Personne ne gagne.')
] as const satisfies readonly Row[]

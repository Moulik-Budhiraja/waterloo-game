import type {Pattern,Row} from '../localized-text-system/messages.ts'

/** Which part of a game it is. `three` to `five` exist only where a sport has that many. */
export const parts=['half1','half2','quarter1','quarter2','quarter3','quarter4','period1','period2','period3','overtime','shootout','only','rest','stopped'] as const
export type Part=typeof parts[number]
const by=(names:Record<Part,string>,tail=''):Pattern=>({select:'part',branches:Object.fromEntries(parts.map(p=>[p,names[p]+tail]))})
// The strip has room for about twelve characters beside the score. A longer name shrinks to a chevron.
const en=by({half1:'1st half',half2:'2nd half',quarter1:'Q1',quarter2:'Q2',quarter3:'Q3',quarter4:'Q4',
  period1:'P1',period2:'P2',period3:'P3',overtime:'OT',shootout:'Shootout',only:'Time',rest:'Break',stopped:'Stopped'})
const fr=by({half1:'MT1',half2:'MT2',quarter1:'1er quart',quarter2:'2e quart',quarter3:'3e quart',quarter4:'4e quart',
  period1:'P1',period2:'P2',period3:'P3',overtime:'Prol.',shootout:'Tirs',only:'Temps',rest:'Pause',stopped:'Arrêt'})
const timed=(p:Pattern):Pattern=>typeof p==='string'?p:{select:p.select,branches:Object.fromEntries(
  Object.entries(p.branches).map(([k,v])=>[k,v+' · {clock}']))}
function line<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`sports-rules.line.${key}` as const,owner:'sports-rules',context,channel:'interface',params,
    'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
function said<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:string,fr:string){
  return {id:`sports-rules.court.${key}` as const,owner:'sports-rules',context,channel:'interface',params,
    'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
const stages=['end','lawn','match','over','event','hole','frame','turn'] as const
const results=['won','lost','tied'] as const
/** What somebody says about a game. */
function told<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`sports-rules.talk.${key}` as const,owner:'sports-rules',context,channel:'speech',params,
    'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
const how=(won:string,lost:string,tied:string):Pattern=>({select:'result',branches:{won,lost,tied}})
export const sportsMessages=[
  {id:'sports-rules.talk.ask',owner:'sports-rules',context:'Conversation choice for somebody who knows about a game',channel:'interface',params:{},
    'en-CA':'Ask about the game','fr-CA':'Parler du match',status:'translated'} as const satisfies Row,
  told('played','A resident about a pickup game they were in',{result:results,us:'count',them:'count'},
    how('We won {us}–{them}.','We lost {us}–{them}.','We tied {us}–{them}.'),how('On a gagné {us} à {them}.','On a perdu {us} à {them}.','On a fait match nul, {us} à {them}.')),
  told('against','A resident about a game they were in, against a named team',{result:results,name:'literal',us:'count',them:'count'},
    how('We beat {name} {us}–{them}.','We lost to {name} {us}–{them}.','We tied {name} {us}–{them}.'),
    how('On a battu {name} {us} à {them}.','On a perdu contre {name} {us} à {them}.','On a fait match nul contre {name}, {us} à {them}.')),
  told('ended','A resident about a pickup game they watched to the end',{a:'count',b:'count'},'I watched them play. It ended {a}–{b}.','Je les ai regardés jouer. Ça s’est terminé {a} à {b}.'),
  told('part','A resident about a game they watched and left',{a:'count',b:'count'},'I saw part of it. It was {a}–{b} when I left.','J’en ai vu une partie. C’était {a} à {b} à mon départ.'),
  told('watched','A resident about a game between two teams that they watched',{winner:'literal',loser:'literal',a:'count',b:'count'},
    'I watched {winner} beat {loser} {a}–{b}.','J’ai vu {winner} battre {loser} {a} à {b}.'),
  told('heard','A resident about a game of a team they follow',{winner:'literal',loser:'literal',a:'count',b:'count'},
    'I heard {winner} beat {loser} {a}–{b}.','Il paraît que {winner} a battu {loser} {a} à {b}.'),
  told('level','A resident about a tied game between two teams',{winner:'literal',loser:'literal',a:'count',b:'count'},
    '{winner} and {loser} tied {a}–{b}.','{winner} et {loser} ont fait match nul, {a} à {b}.'),
  told('table','A resident about where their own team stands',{team:'literal',rank:'count',of:'count'},
    '{team}: number {rank} of {of} in the table.','{team} : rang {rank} sur {of} au classement.'),
  said('call','Prompt at the sideline: ask to play in the next pickup game',{},'Call next','Demander la prochaine'),
  said('quit','Prompt at the sideline: give up a place in the queue',{},'Leave the queue','Quitter la file'),
  said('pass','Prompt with the ball: throw it to a named teammate',{name:'literal'},'Pass to {name}','Passer à {name}'),
  said('shoot','Prompt with the ball: shoot at the basket',{},'Shoot','Tirer'),
  said('check','Prompt before the first play: give the ball back to the other side',{},'Check the ball','Rendre le ballon'),
  said('next','Somebody waiting says the player is in the next game',{name:'literal'},'{name}: “You’ve got next.”','{name} : « Tu joues la prochaine. »'),
  said('ahead','Somebody waiting says the player is in the queue behind others',{name:'literal',count:'count'},
    '{name}: “You’re in. People ahead of you: {count}.”','{name} : « C’est noté. Personnes devant toi : {count}. »'),
  said('straight','Somebody on the court says the player can come on now',{name:'literal'},'{name}: “We’re short. Come on.”','{name} : « Il nous manque quelqu’un. Viens. »'),
  said('picked','A captain picks the player, who has a minute to come',{name:'literal',seconds:'count'},
    '{name}: “You’re with us.” Step on the court within {seconds} s','{name} : « Tu es avec nous. » Entrez sur le terrain d’ici {seconds} s'),
  said('missed','The player did not come when called',{},'Someone took your place. You are first in the queue','Quelqu’un a pris votre place. Vous êtes en tête de la file'),
  said('dropped','The player was away for five minutes',{},'You were gone too long and lost your place in the queue','Absence trop longue : vous avez perdu votre place dans la file'),
  said('out','The player has left the queue or a game nobody took over',{},'You are out','Vous ne jouez plus'),
  said('left','The player left a live game and somebody took the place',{name:'literal'},'You left the game. {name} took your place','Vous avez quitté la partie. {name} vous remplace'),
  said('night','The player waits for a pickup game, and there are none until the morning',{},
    'No more games tonight. You keep your place for the morning','Il n’y a plus de partie ce soir. Vous gardez votre place pour le matin'),
  said('early','The player waits for a pickup game after midnight or early in the morning, and the first one is at nine',{},
    'No games before nine in the morning. You keep your place until then','Aucune partie avant neuf heures. Vous gardez votre place d’ici là'),
  said('weather','The player waits for a pickup game, and nobody starts one in rain or snow',{},
    'No new game in this weather. You keep your place until it clears','Pas de nouvelle partie par ce temps. Vous gardez votre place en attendant'),
  said('hurt','The player was knocked down in a live game, or cannot play, and somebody took the place',{name:'literal'},
    'You can’t play on. {name} took your place','Vous ne pouvez pas continuer. {name} vous remplace'),
  said('home','The player’s own game was left standing for hours, and everybody has gone',{},
    'Your game is over. Everyone went home','Votre partie est terminée. Tout le monde est rentré'),
  said('foul','Prompt during a pickup game: say that somebody just fouled the player',{},'Call foul','Demander la faute'),
  said('argue','Prompt beside an official: complain about the last whistle',{},'Argue','Contester'),
  said('called','The offender agrees that it was a foul',{name:'literal'},'{name}: “Yeah, my bad.” Your ball','{name} : « Ouais, c’est ma faute. » À vous le ballon'),
  said('refused','The offender says it was no foul, and the play starts again',{name:'literal'},'{name}: “That’s no foul.” Play it again','{name} : « Il n’y a pas faute. » On rejoue'),
  said('fouled','Somebody says that the player fouled them',{name:'literal'},'{name}: “Foul. Our ball.”','{name} : « Faute. Ballon à nous. »'),
  said('flagrant','The player hit somebody and is out of the pickup game',{},'You hit someone. You are out of this game','Vous avez frappé quelqu’un. Vous quittez la partie'),
  said('captains','An official will not discuss a call with somebody who is not the captain',{},'Official: “Captains only, please.”','Officiel : « Les capitaines seulement, s’il vous plaît. »'),
  said('heard','An official answers the first complaint and keeps the call',{},'Official: “I hear you. The call stands.”','Officiel : « Je vous entends. La décision reste. »'),
  said('technical','An official has had enough and gives a technical foul',{},'Official: “That’s enough. Technical foul.”','Officiel : « Ça suffit. Faute technique. »'),
  said('ejected','An official sends the player off, who has a minute to go',{seconds:'count'},'Official: “You’re out.” Leave the court within {seconds} s','Officiel : « C’est terminé pour vous. » Quittez le terrain d’ici {seconds} s'),
  said('off','Prompt at the bench of the player’s own side: ask to be replaced',{},'Come off','Sortir du jeu'),
  said('stay','Prompt at the bench: take back the request to be replaced',{},'Stay on','Rester en jeu'),
  said('skip','Prompt on the bench: let time pass until just before the player goes on again',{},'Next shift','Prochaine présence'),
  said('rate','Prompt beside an official after the final: rate the sportsmanship of the other side',{points:'literal'},'Rate opponents {points}','Noter l’adversaire {points}'),
  said('waiting','The player will be replaced at the next stop in play',{},'You come off at the next whistle','Vous sortez au prochain arrêt'),
  said('staying','The player no longer wants to be replaced',{},'You stay on','Vous restez en jeu'),
  said('benched','A teammate has gone on for the player',{name:'literal'},'{name} is on for you','{name} vous remplace'),
  said('on','The player goes on for a teammate',{name:'literal'},'You are on for {name}','Vous remplacez {name}'),
  said('onto','The player goes on where their side was short',{},'You are on','Vous entrez en jeu'),
  said('seat','The player came after the start and waits on the bench',{},'You are on the bench','Vous êtes sur le banc'),
  said('skipped','Time has passed on the bench and the player goes on in about a minute',{},'You are on in a minute','Vous entrez dans une minute'),
  said('period','Time has passed on the bench up to the end of a period or a break',{},'You sat until the clock ran out','Vous êtes resté sur le banc jusqu’au bout du temps'),
  said('unskipped','Time cannot be skipped now, or was interrupted',{},'You can’t wait that long now','Vous ne pouvez pas attendre aussi longtemps maintenant'),
  said('rated','What the player, as captain, gave the other side for sportsmanship',{count:'count'},'You gave your opponents {count} of 2','Vous donnez {count} sur 2 à l’adversaire'),
  line('foul','A foul has just been called',{kind:['common','hard','technical','flagrant']},
    {select:'kind',branches:{common:'Foul',hard:'Hard foul',technical:'Technical',flagrant:'Sent off'}},
    {select:'kind',branches:{common:'Faute',hard:'Faute dure',technical:'Technique',flagrant:'Exclusion'}}),
  line('clock','Part of a game and the time left in it',{part:parts,clock:'literal'},timed(en),timed(fr)),
  line('part','Part of a game without a clock',{part:parts},en,fr),
  line('target','A game played to a number of points',{points:'count'},'To {points}','Jusqu’à {points}'),
  line('set','The set in play and the points or games in it',{set:'count',a:'count',b:'count'},'S{set} · {a}–{b}','S{set} · {a}–{b}'),
  line('inning','The half inning in play',{half:['top','bottom'],n:'count'},{select:'half',branches:{top:'Top {n}',bottom:'Bottom {n}'}},
    {select:'half',branches:{top:'Début {n}',bottom:'Fin {n}'}}),
  line('stage','Which end, match, over, race, hole, frame or turn is in play',{stage:stages,n:'count'},
    {select:'stage',branches:{end:'End {n}',lawn:'End {n}',match:'Match {n}',over:'Over {n}',event:'Race {n}',hole:'Hole {n}',frame:'Frame {n}',turn:'Turn {n}'}},
    {select:'stage',branches:{end:'Bout {n}',lawn:'Mène {n}',match:'Match {n}',over:'Série {n}',event:'Course {n}',hole:'Trou {n}',frame:'Carreau {n}',turn:'Tour {n}'}}),
  line('game','A dodgeball game and the time left in it',{n:'count',clock:'literal'},'G{n} · {clock}','M{n} · {clock}'),
  line('round','A boxing round and the time left in it',{n:'count',clock:'literal'},'R{n} · {clock}','R{n} · {clock}'),
  line('sudden','The time is up, and the next person out decides the game',{},'Next out','Prochain out'),
  line('race','A single race',{},'Race','Course'),
  line('final','A game that has just ended',{},'Final','Final'),
  line('score','The two sides’ points',{a:'count',b:'count'},'{a}–{b}','{a}–{b}')
] as const

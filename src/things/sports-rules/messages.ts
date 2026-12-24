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
export const sportsMessages=[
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
  line('foul','A foul has just been called',{kind:['common','hard','technical','flagrant']},
    {select:'kind',branches:{common:'Foul',hard:'Hard foul',technical:'Technical',flagrant:'Sent off'}},
    {select:'kind',branches:{common:'Faute',hard:'Faute dure',technical:'Technique',flagrant:'Exclusion'}}),
  line('clock','Part of a game and the time left in it',{part:parts,clock:'literal'},timed(en),timed(fr)),
  line('part','Part of a game without a clock',{part:parts},en,fr),
  line('target','A game played to a number of points',{points:'count'},'To {points}','Jusqu’à {points}'),
  line('final','A game that has just ended',{},'Final','Final'),
  line('score','The two sides’ points',{a:'count',b:'count'},'{a}–{b}','{a}–{b}')
] as const

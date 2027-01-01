import type {Pattern,Row} from '../localized-text-system/messages.ts'
import {parts,type Part} from '../sports-rules/messages.ts'

const owner='simulated-local-sports-results'
function row<const K extends string,const C extends Row['channel'],const P extends Row['params']>(key:K,channel:C,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`${owner}.${key}` as const,owner,context,channel,params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
const pick=(select:string,branches:Record<string,Pattern>):Pattern=>({select,branches})
/** How a game stands in a list: in play, stopped, or over and how it was decided. */
export const states=['live','rest','stopped','final','overtime','shootout','award','corrected','replay','late'] as const
export const waits=['scheduled','projected','delayed','postponed','cancelled','unconfirmed','abandoned'] as const
/** What kind of account a broadcast gives: of now, of a moment ago, or of a game that is over. */
export const kinds=['live','delayed','replay','final','corrected'] as const
/** The letters W, L and D of a run. */
export const runs=['won','lost','drawn'] as const
/** Every sport of the edition, its name in camel case. */
export const sports=['football','baseball','softball','mensIceHockey','womensIceHockey','mensBasketball','womensBasketball','mensVolleyball','womensVolleyball','mensSoccer','womensSoccer',
  'mensRugby','womensRugby','mensLacrosse','womensLacrosse','fieldHockey','mensTennis','womensTennis','squash','swimming'] as const
const pair='{home} {a}, {away} {b}',meet='{away} at {home}',visit='{away} chez {home}'
const sides={home:'literal',a:'count',away:'literal',b:'count'} as const
const when=(words:Record<Part,string>,start:string):Pattern=>pick('part',Object.fromEntries(parts.map(p=>[p,start+words[p]])))
export const resultsMessages=[
  row('phone.title','interface','Heading and phone choice for the scores of local teams',{},'Local scores','Résultats locaux'),
  row('phone.game','interface','One game in the list of scores, home team first',{state:states,...sides},
    pick('state',{live:`Live: ${pair}`,rest:`Break: ${pair}`,stopped:`Stopped: ${pair}`,final:`Final: ${pair}`,overtime:`Final, overtime: ${pair}`,shootout:`Final, shootout: ${pair}`,
      award:`Awarded: ${pair}`,corrected:`Corrected final: ${pair}`,replay:`Replay: ${pair}`,late:`Delayed feed: ${pair}`}),
    pick('state',{live:`En cours : ${pair}`,rest:`Pause : ${pair}`,stopped:`Arrêt : ${pair}`,final:`Final : ${pair}`,overtime:`Final, prolongation : ${pair}`,shootout:`Final, tirs de barrage : ${pair}`,
      award:`Match accordé : ${pair}`,corrected:`Final corrigé : ${pair}`,replay:`Reprise : ${pair}`,late:`Diffusion différée : ${pair}`})),
  row('phone.next','interface','A game that is still to come, with its date and time',{state:waits,home:'literal',away:'literal',date:'instant',time:'minute'},
    pick('state',{scheduled:`${meet}, {date}, {time}`,projected:`${meet}, {date}, {time} (projected)`,delayed:`Delayed: ${meet}, {date}, {time}`,postponed:`Postponed: ${meet}, from {date}, {time}`,
      cancelled:`Cancelled: ${meet}, {date}, {time}`,unconfirmed:`Date to be confirmed: ${meet}, around {date}, {time}`,abandoned:`Abandoned: ${meet}, {date}, {time}`}),
    pick('state',{scheduled:`${visit}, {date}, {time}`,projected:`${visit}, {date}, {time} (prévision)`,delayed:`Retardé : ${visit}, {date}, {time}`,postponed:`Reporté : ${visit}, prévu le {date}, {time}`,
      cancelled:`Annulé : ${visit}, {date}, {time}`,unconfirmed:`Date à confirmer : ${visit}, vers le {date}, {time}`,abandoned:`Abandonné : ${visit}, {date}, {time}`})),
  row('phone.reason','interface','Why a game is late or stopped',{why:['storm','venue','danger','other']},
    pick('why',{storm:'Waiting for the storm to pass',venue:'Waiting for the ground to be free',danger:'Waiting for the ground to be safe',other:'Waiting for the ground to open'}),
    pick('why',{storm:'En attente de la fin de l’orage',venue:'En attente d’un terrain libre',danger:'En attente d’un terrain sûr',other:'En attente de l’ouverture du terrain'})),
  row('phone.time','interface','When the scores on the page were confirmed',{state:['current','stale'],date:'instant',time:'minute'},
    pick('state',{current:'As of {date}, {time}',stale:'No connection. Last confirmed {date}, {time}'}),
    pick('state',{current:'En date du {date}, {time}',stale:'Aucune connexion. Dernière confirmation : {date}, {time}'})),
  row('phone.order','interface','Says which of the two teams in each line is at home',{},'Home team first','Équipe locale en premier'),
  row('phone.sport','interface','A university sport',{sport:sports},
    pick('sport',{football:'Football',baseball:'Baseball',softball:'Softball',mensIceHockey:'Men’s hockey',womensIceHockey:'Women’s hockey',mensBasketball:'Men’s basketball',womensBasketball:'Women’s basketball',
      mensVolleyball:'Men’s volleyball',womensVolleyball:'Women’s volleyball',mensSoccer:'Men’s soccer',womensSoccer:'Women’s soccer',mensRugby:'Men’s rugby',womensRugby:'Women’s rugby',
      mensLacrosse:'Men’s lacrosse',womensLacrosse:'Women’s lacrosse',fieldHockey:'Field hockey',mensTennis:'Men’s tennis',womensTennis:'Women’s tennis',squash:'Squash',swimming:'Swimming'}),
    pick('sport',{football:'Football',baseball:'Baseball',softball:'Softball',mensIceHockey:'Hockey masculin',womensIceHockey:'Hockey féminin',mensBasketball:'Basketball masculin',womensBasketball:'Basketball féminin',
      mensVolleyball:'Volleyball masculin',womensVolleyball:'Volleyball féminin',mensSoccer:'Soccer masculin',womensSoccer:'Soccer féminin',mensRugby:'Rugby masculin',womensRugby:'Rugby féminin',
      mensLacrosse:'Crosse masculine',womensLacrosse:'Crosse féminine',fieldHockey:'Hockey sur gazon',mensTennis:'Tennis masculin',womensTennis:'Tennis féminin',squash:'Squash',swimming:'Natation'})),
  row('phone.latest','interface','Heading of the last finished game of a team',{date:'instant'},'Latest, {date}','Dernier match, {date}'),
  row('phone.coming','interface','Heading of the next game of a team',{},'Next game','Prochain match'),
  row('phone.pick','interface','Asks for one of the sports in the list below',{},'Choose a sport','Choisissez un sport'),
  row('phone.none','interface','There are no scores to show',{},'No games this week','Aucun match cette semaine'),
  row('phone.unavailable','interface','Scores could not be loaded and none were loaded before',{},'Scores unavailable','Résultats non disponibles'),
  row('phone.rank','interface','Where a team stands in its league',{rank:'count',of:'count'},'League: {rank} of {of}','Ligue : {rank} sur {of}'),
  row('phone.division','interface','Where a team stands in its division',{division:['east','central','midwest','west'],rank:'count',of:'count'},
    pick('division',{east:'East Division: {rank} of {of}',central:'Central Division: {rank} of {of}',midwest:'Midwest Division: {rank} of {of}',west:'West Division: {rank} of {of}'}),
    pick('division',{east:'Division Est : {rank} sur {of}',central:'Division Centrale : {rank} sur {of}',midwest:'Division Midwest : {rank} sur {of}',west:'Division Ouest : {rank} sur {of}'})),
  row('phone.unranked','interface','A team whose league has no finals yet',{},'Not ranked yet','Pas encore au classement'),
  row('phone.hockey','interface','Record of a hockey team: wins, losses, extra time losses and points',{won:'count',lost:'count',late:'count',points:'count'},
    pick('points',{one:'Record {won}–{lost}–{late}, {points} point',other:'Record {won}–{lost}–{late}, {points} points'}),
    pick('points',{one:'Fiche {won}–{lost}–{late}, {points} point',many:'Fiche {won}–{lost}–{late}, {points} points',other:'Fiche {won}–{lost}–{late}, {points} points'})),
  row('phone.share','interface','Record of a team ranked by its share of wins',{won:'count',lost:'count',share:'literal'},'Record {won}–{lost}, {share}','Fiche {won}–{lost}, {share}'),
  row('phone.record','interface','Record of a team: wins, losses, draws and points',{won:'count',lost:'count',drawn:'count',points:'count'},
    pick('points',{one:'Record {won}–{lost}–{drawn}, {points} point',other:'Record {won}–{lost}–{drawn}, {points} points'}),
    pick('points',{one:'Fiche {won}–{lost}–{drawn}, {points} point',many:'Fiche {won}–{lost}–{drawn}, {points} points',other:'Fiche {won}–{lost}–{drawn}, {points} points'})),
  row('phone.totals','interface','What a team has scored and allowed in its season',{scored:'count',allowed:'count'},'Scored {scored}, allowed {allowed}','Pour {scored}, contre {allowed}'),
  row('phone.streak','interface','Games in a row with the same outcome, as the usual letter and a number',{kind:runs,n:'count'},
    pick('kind',{won:'Streak W{n}',lost:'Streak L{n}',drawn:'Streak D{n}'}),pick('kind',{won:'Série V{n}',lost:'Série D{n}',drawn:'Série N{n}'})),
  row('phone.ten','interface','Wins, losses and draws of the last ten games',{won:'count',lost:'count',drawn:'count'},'Last ten {won}–{lost}–{drawn}','Dix derniers {won}–{lost}–{drawn}'),
  row('phone.playoffs','interface','The record below is that of the playoffs',{},'Playoffs','Séries éliminatoires'),
  row('phone.provisional','interface','A table in which games are still to come',{},'Season in progress','Saison en cours'),
  row('phone.inferred','interface','A place that the league has no published rule for',{},'Tied place decided by an assumed rule','Égalité départagée selon une règle présumée'),
  row('report.kind','speech','What kind of account of a game follows',{kind:kinds},
    pick('kind',{live:'Live.',delayed:'On a delay.',replay:'This is a replay.',final:'Final.',corrected:'A corrected final.'}),
    pick('kind',{live:'En direct.',delayed:'En différé.',replay:'Ceci est une reprise.',final:'Résultat final.',corrected:'Résultat final corrigé.'})),
  row('report.during','speech','A score during a game with the part of the game it is from, home team first',{part:parts,...sides},
    when({half1:'the first half',half2:'the second half',quarter1:'the first quarter',quarter2:'the second quarter',quarter3:'the third quarter',quarter4:'the fourth quarter',
      period1:'the first period',period2:'the second period',period3:'the third period',overtime:'overtime',shootout:'the shootout',only:'the game',rest:'the break',stopped:'a stoppage'},pair+', in '),
    when({half1:'en première demie',half2:'en deuxième demie',quarter1:'au premier quart',quarter2:'au deuxième quart',quarter3:'au troisième quart',quarter4:'au quatrième quart',
      period1:'en première période',period2:'en deuxième période',period3:'en troisième période',overtime:'en prolongation',shootout:'aux tirs de barrage',only:'pendant le match',rest:'à la pause',stopped:'pendant un arrêt'},pair+', ')),
  row('report.break','speech','A score at the break that follows a numbered part of a game',{n:'ordinal',...sides},
    pick('n',{one:`${pair}, at the break after the {n}st`,two:`${pair}, at the break after the {n}nd`,few:`${pair}, at the break after the {n}rd`,other:`${pair}, at the break after the {n}th`}),
    pick('n',{one:`${pair}, à la pause après la {n}re`,other:`${pair}, à la pause après la {n}e`})),
  row('report.inning','speech','A score during a baseball game with its half inning',{half:['top','bottom'],n:'ordinal',...sides},
    pick('half',Object.fromEntries((['top','bottom'] as const).map(h=>[h,pick('n',Object.fromEntries([['one','st'],['two','nd'],['few','rd'],['other','th']].map(([k,end])=>[k,`${pair}, in the ${h} of the {n}${end}`])))]))),
    pick('half',Object.fromEntries(([['top','début'],['bottom','fin']] as const).map(([h,w])=>[h,pick('n',{one:`${pair}, en ${w} de {n}re manche`,other:`${pair}, en ${w} de {n}e manche`})])))),
  row('report.final','speech','A final score, home team first',{how:['regulation','overtime','shootout','default'],...sides},
    pick('how',{regulation:pair,overtime:`${pair}, in overtime`,shootout:`${pair}, in a shootout`,default:`${pair}, awarded by the league`}),
    pick('how',{regulation:pair,overtime:`${pair}, en prolongation`,shootout:`${pair}, aux tirs de barrage`,default:`${pair}, accordé par la ligue`})),
  row('report.ahead','speech','A game that has not begun',{home:'literal',away:'literal',date:'instant',time:'minute'},`${meet}, {date} at {time}`,`${visit}, le {date} à {time}`),
  row('report.off','speech','A game that will not be played as planned',{state:['delayed','postponed','cancelled','unconfirmed','abandoned'],home:'literal',away:'literal'},
    pick('state',{delayed:`${meet} is delayed`,postponed:`${meet} is postponed`,cancelled:`${meet} is cancelled`,unconfirmed:`${meet} has no date yet`,abandoned:`${meet} was abandoned`}),
    pick('state',{delayed:`${visit} est retardé`,postponed:`${visit} est reporté`,cancelled:`${visit} est annulé`,unconfirmed:`${visit} n’a pas encore de date`,abandoned:`${visit} a été abandonné`}))
] as const satisfies readonly Row[]

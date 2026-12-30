import {freeze} from '../localized-text-system/catalogue.ts'

export const families=['possession','rally','innings','ends','elimination','race','card','bout'] as const
export type Family=typeof families[number]
/** Times are milliseconds. `players` is the smallest and largest full side. */
export type Ruleset=Readonly<{
  id:string,sport:string,family:Family,players:readonly [number,number],minimum:number,
  /** Has a start time, a roster and a default. An informal game just needs people. */
  organised:boolean
  periods?:Readonly<{count:number,ms:number,clock:'running'|'stopped',breaks?:readonly number[],
    /** A running clock stops with the ball from here to the end of the last period while the margin is this small. */
    late?:Readonly<{ms:number,margin:number}>}>
  shotMs?:number
  /** The points one scoring play can be worth. */
  scoring:readonly number[]
  /** What a conversion after the largest score can be worth. */
  converts?:readonly number[]
  target?:number,margin?:number,cap?:number
  /** First to `to` wins a set, and `last` replaces it in the deciding one. */
  sets?:Readonly<{best:number,to:number,margin:number,cap?:number,last?:number}>
  serverScores?:boolean
  /** Games inside a set, and the tie-break that settles a level set. */
  games?:Readonly<{to:number,margin:number,tie:number}>
  /** Matches of a team tie. The doubles are worth one point together. */
  rubbers?:Readonly<{doubles?:number,singles:number}>
  /** Each side serves two in a row, or whoever won the last set serves first in the next. */
  twos?:boolean,winnerServes?:boolean
  /** Between sets, games or races. */
  restMs?:number
  /** Leads that end the game, each after so many innings. With `runner`, extra innings start with somebody on second. */
  innings?:Readonly<{count:number,runs?:number,mercy?:readonly (readonly [number,number])[],runner?:boolean}>
  ends?:number
  overs?:number
  /** How pieces at rest count: the nearest ones, the nearest and ringers, or what each is worth on a board. */
  settle?:'nearest'|'ringers'|'cancel',within?:number
  /** One side throws all of its pieces before the other starts. */
  pairs?:boolean
  /** Races in a meet, what each place is worth, and the time in milliseconds that a middling runner needs. */
  race?:Readonly<{events:number,points?:readonly number[],par:number}>
  /** Turns of each person, and whether the lower total wins. */
  turns?:number,low?:boolean
  /** The winner of a tie: another period, first to a number of points, a shootout or nobody. */
  overtime?:Readonly<{ms?:number,target?:number,skaters?:number,once?:boolean,rest?:number}>
  shootout?:number,shootoutGoal?:boolean
  draw?:boolean
  fouls?:Readonly<{
    /** Shooting fouls give free throws worth the attempt. */
    throws?:boolean
    /** Two shots for every team foul from this one on in a period. */
    bonus?:number
    out?:number
    minorMs?:number,majorMs?:number,minors?:number}>
  offside?:boolean
  downs?:Readonly<{count:number,yards:number,snapMs?:number}>
  stallMs?:number
  changes:'dead'|'fly'|'point'|'none'
  fallback:readonly [number,number]
  /** Values no governing page has confirmed yet. Such a row cannot open a match. */
  unconfirmed?:readonly string[]
}>
const min=60000
type Extra=Omit<Ruleset,'id'|'sport'|'family'|'players'|'minimum'|'organised'|'scoring'|'changes'|'fallback'>&
  Partial<Pick<Ruleset,'organised'|'scoring'|'changes'|'fallback'>>
function row(family:Family,id:string,sport:string,players:number|[number,number],minimum:number,extra:Extra):Ruleset{
  return freeze({id,sport,family,players:typeof players==='number'?[players,players] as const:players,minimum,
    organised:true,scoring:[1],changes:'dead' as const,fallback:[1,0] as const,...extra})
}
const possession=row.bind(null,'possession'),rally=row.bind(null,'rally'),innings=row.bind(null,'innings')
const halves=(minutes:number,rest?:number,late?:{ms:number,margin:number})=>({count:2,ms:minutes*min,clock:'running' as const,
  ...(rest?{breaks:[rest*min]}:{}),...(late?{late}:{})})
const quarters=(minutes:number)=>({count:4,ms:minutes*min,clock:'stopped' as const})
const minors={minorMs:2*min,majorMs:5*min}

export const rulesets:readonly Ruleset[]=freeze([
  possession('basketball-pickup','basketball',[3,5],2,{organised:false,scoring:[1,2],target:11,margin:2,cap:15}),
  possession('basketball-3x3','basketball',3,2,{scoring:[1,2],target:21,shotMs:12000,overtime:{target:2},fouls:{throws:true},
    periods:{count:1,ms:10*min,clock:'stopped'}}),
  possession('basketball-league','basketball',5,4,{scoring:[2,3],periods:halves(20,5,{ms:2*min,margin:10}),
    overtime:{ms:2*min},fouls:{throws:true,bonus:11}}),
  possession('basketball-varsity','basketball',5,2,{scoring:[2,3],shotMs:24000,overtime:{ms:5*min},
    periods:{...quarters(10),breaks:[2*min,15*min,2*min]},fouls:{throws:true,bonus:5,out:5}}),
  possession('soccer-small','soccer',6,4,{periods:halves(20),shootout:5,changes:'fly'}),
  // Laurier's sheet for seven a side, read 24 December 2026: five at least, halves of twenty minutes, no offside and five penalties.
  possession('soccer-sevens','soccer',7,5,{periods:halves(20),shootout:5,changes:'fly'}),
  possession('soccer-league','soccer',11,7,{periods:halves(25,5),shootout:5,offside:true,changes:'fly'}),
  // Nine a side and halves of thirty minutes, as in soccer for children of eleven and twelve (chosen).
  possession('soccer-youth','soccer',9,6,{periods:halves(30,5),offside:true,draw:true,changes:'fly'}),
  possession('soccer-varsity','soccer',11,7,{periods:halves(45,15),offside:true,draw:true}),
  possession('hockey-shinny','hockey',[3,6],2,{organised:false,target:7,changes:'fly'}),
  possession('hockey-league','hockey',6,6,{periods:halves(22,undefined,{ms:2*min,margin:1}),shootout:3,changes:'fly',
    fouls:{minorMs:3*min,majorMs:6*min,minors:3}}),
  // A Varsity Blues report has overtime and then a shootout. Seven minutes, three skaters and three shots are chosen.
  possession('hockey-varsity','hockey',6,4,{periods:{count:3,ms:20*min,clock:'stopped'},overtime:{ms:7*min,skaters:3,target:1,once:true},
    shootout:3,changes:'fly',fouls:minors}),
  possession('ball-hockey','ball-hockey',4,3,{periods:halves(20,3),overtime:{ms:2*min,once:true},shootout:3,changes:'fly',fouls:minors}),
  possession('broomball','broomball',6,4,{periods:halves(20),shootout:3,changes:'fly',fouls:minors}),
  possession('flag-football','football',5,4,{scoring:[6,2],converts:[1,2],periods:halves(20),downs:{count:4,yards:25,snapMs:20000}}),
  // The Canadian amateur rule book has twelve a side and gives no smallest number, so ten is chosen.
  possession('football-varsity','football',12,10,{scoring:[6,3,2,1],converts:[1,2],periods:quarters(15),downs:{count:3,yards:10}}),
  possession('ultimate','ultimate',6,4,{periods:halves(18,5),stallMs:10000,changes:'point'}),
  possession('tube-polo','water-polo',7,5,{periods:halves(18)}),
  // World Rugby's laws 3, 5 and 8: at most fifteen a side, halves of forty minutes and 5, 2 and 3 points. Twelve is chosen.
  possession('rugby-varsity','rugby',15,12,{scoring:[5,3],converts:[2],periods:halves(40)}),
  // Ten a side and four quarters of fifteen minutes, as in college field lacrosse. Eight is chosen.
  possession('lacrosse-varsity','lacrosse',10,8,{periods:quarters(15)}),
  // The world rules of 2026: at most eleven a side and four quarters of fifteen minutes. Seven and the draw are chosen.
  possession('field-hockey-varsity','field-hockey',11,7,{periods:quarters(15),draw:true}),

  rally('volleyball-league','volleyball',6,4,{sets:{best:3,to:25,margin:2,cap:30,last:15},restMs:min}),
  rally('volleyball-varsity','volleyball',6,6,{sets:{best:5,to:25,margin:2,last:15},restMs:3*min}),
  rally('volleyball-beach','beach-volleyball',2,2,{sets:{best:3,to:21,margin:2,last:15},restMs:min,changes:'none'}),
  rally('volleyball-beach-league','beach-volleyball',4,3,{sets:{best:3,to:21,margin:2,last:15},restMs:min}),
  // Tennis games run to six by two, and a seven point tie-break settles 6-6.
  rally('tennis','tennis',[1,2],1,{sets:{best:3,to:6,margin:2,cap:7},games:{to:4,margin:2,tie:7},restMs:2*min,changes:'none'}),
  // Ontario's 2025 championship, York's report of 11 October 2025, read 24 December 2026: six singles worth a point each and one
  // point for the better of three doubles, so 7-0 and 5-2. Eight on a sheet and six at least are chosen.
  rally('tennis-varsity','tennis',[6,8],6,{rubbers:{doubles:3,singles:6},changes:'none'}),
  rally('pickleball','pickleball',[1,2],1,{sets:{best:1,to:11,margin:2},serverScores:true,changes:'none'}),
  rally('badminton','badminton',[1,2],1,{sets:{best:3,to:21,margin:2,cap:30},winnerServes:true,restMs:2*min,changes:'none'}),
  rally('badminton-2027','badminton',[1,2],1,{sets:{best:3,to:15,margin:2,cap:21},winnerServes:true,restMs:2*min,changes:'none'}),
  rally('squash','squash',1,1,{sets:{best:5,to:11,margin:2},winnerServes:true,restMs:2*min,changes:'none'}),
  // Ontario's championship notes of 2 February 2017, read 24 December 2026: six matches, and the side with more of them wins.
  rally('squash-varsity','squash',6,6,{rubbers:{singles:6},draw:true,changes:'none'}),
  rally('table-tennis','table-tennis',[1,2],1,{sets:{best:5,to:11,margin:2},twos:true,restMs:min,changes:'none'}),
  rally('roundnet','roundnet',2,2,{sets:{best:1,to:21,margin:2},changes:'none'}),

  innings('slo-pitch','slo-pitch',10,10,{innings:{count:7,runs:6,mercy:[[12,5],[20,4]],runner:true},fallback:[7,0]}),
  innings('cricket','cricket',11,8,{innings:{count:1},overs:20,draw:true}),
  // Official Baseball Rules of 2024, from Baseball Canada, read 24 December 2026: nine innings (7.01(a)), more with a runner on
  // second while level (7.01(b)), and a side that cannot place nine players forfeits (7.03(b)). A league may play seven instead.
  innings('baseball-varsity','baseball',9,9,{innings:{count:9,runner:true}}),
  // The WBSC's softball rules for 2026 to 2029 and its tournament regulations of 3 March 2026 (C7.4), read 24 December 2026: seven
  // innings, a runner on second from the eighth, and leads of 15, 10 and 7 after three, four and five that end it.
  innings('softball-varsity','softball',9,9,{innings:{count:7,mercy:[[7,5],[10,4],[15,3]],runner:true}}),

  row('ends','curling','curling',4,3,{ends:8,scoring:[1,2,3,4,5,6,7,8],settle:'nearest',within:1.97}),
  row('ends','bowls','lawn-bowling',[1,4],1,{ends:21,target:21,scoring:[1,2,3,4,5,6,7,8],settle:'nearest',changes:'none'}),
  row('ends','horseshoes','horseshoes',[1,2],1,{target:21,margin:2,scoring:[1,2,3,4,6],settle:'ringers',within:.1524,pairs:true,changes:'none'}),
  row('ends','cornhole','cornhole',[1,2],1,{target:21,scoring:[1,2,3,4,5,6,7,8,9,10,11,12],settle:'cancel',changes:'none'}),
  row('elimination','dodgeball','dodgeball',8,5,{periods:{count:7,ms:8*min,clock:'running'},restMs:min}),
  row('race','footrace','running',[1,8],1,{race:{events:1,par:12000},draw:true,changes:'none'}),
  // Ontario's meet of 4 October 2025 had 34 races, 17 for each side of the draw. Its results do not print the points, so those of
  // American college dual meets are chosen, as are 20 swimmers and eight at least.
  row('race','swimming-varsity','swimming',[8,20],8,{race:{events:17,points:[9,4,3,2,1],par:60000},restMs:3*min,draw:true,changes:'none'}),
  row('card','golf','golf',[1,4],1,{turns:18,low:true,draw:true,changes:'none'}),
  row('card','bowling','bowling',[1,5],1,{turns:10,draw:true,changes:'none'}),
  // One judged performance each, in hundredths of a point.
  row('card','routine','gymnastics',[1,6],1,{turns:1,draw:true,changes:'none'}),
  // Ontario's amateur boxing rules, part IV, read 24 December 2026: three rounds of three minutes with a minute between them, ten
  // points for the better boxer and seven to nine for the other, and five judges.
  row('bout','boxing','boxing',1,1,{periods:{count:3,ms:3*min,clock:'stopped',breaks:[min,min]},changes:'none'})
])

const ids=/^[a-z0-9]+(-[a-z0-9]+)*$/,whole=(n:unknown,low=0)=>Number.isSafeInteger(n)&&(n as number)>=low
/** Another item's row, such as a youth copy that changes only side, time or target. */
export function valid(r:Ruleset){
  const p=r?.periods
  return !!r&&typeof r==='object'&&typeof r.id==='string'&&ids.test(r.id)&&r.id.length<=60&&typeof r.sport==='string'&&
    ids.test(r.sport)&&families.includes(r.family)&&Array.isArray(r.players)&&r.players.length===2&&r.players.every(n=>whole(n,1))&&
    r.players[0]<=r.players[1]&&whole(r.minimum,1)&&r.minimum<=r.players[0]&&typeof r.organised==='boolean'&&
    Array.isArray(r.scoring)&&r.scoring.length>0&&r.scoring.every(n=>whole(n,1))&&['dead','fly','point','none'].includes(r.changes)&&
    Array.isArray(r.fallback)&&r.fallback.length===2&&r.fallback.every(n=>whole(n))&&
    (r.converts===undefined||Array.isArray(r.converts)&&r.converts.every(n=>whole(n,1)))&&
    [r.target,r.margin,r.cap,r.shotMs].every(n=>n===undefined||whole(n,1))&&
    (!p||whole(p.count,1)&&whole(p.ms,1)&&['running','stopped'].includes(p.clock)&&(!p.breaks||p.breaks.every(n=>whole(n))))&&
    // A possession game has to be able to end.
    (r.family==='possession'?!!p||!!r.target:
      r.family==='rally'?r.rubbers?whole(r.rubbers.singles)&&whole(r.rubbers.doubles??0)&&r.rubbers.singles+(r.rubbers.doubles??0)>0:
        !!r.sets&&whole(r.sets.best,1)&&r.sets.best%2===1&&whole(r.sets.to,1)&&whole(r.sets.margin,1):
      r.family==='innings'?!!r.innings&&whole(r.innings.count,1):
      r.family==='ends'?whole(r.ends,1)||whole(r.target,1):
      r.family==='race'?!!r.race&&whole(r.race.events,1)&&whole(r.race.par,1):
      r.family==='card'?whole(r.turns,1):!!p)
}

const newBadminton=Date.parse('2027-01-04T00:00:00-05:00')
/** The world changed badminton's scoring on 4 January 2027. A match keeps the rules of its start. */
export const dated=(id:string,start:number)=>id==='badminton'&&start>=newBadminton?'badminton-2027':id

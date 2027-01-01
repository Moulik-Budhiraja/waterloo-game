// Every move belongs to one of three families. `contacts` land one at a time and the
// physical owner confirms each. An aimed release is graded when it arrives. A steered
// game takes one step for each fresh press.
export type Actor=string
export type Result=Readonly<{winner?:Actor,score:number}>
type Common<S>=Readonly<{
  id:string,version:1,players:readonly [least:number,most:number],hands:0|1|2
  start:(players:readonly Actor[])=>S
  turn:(s:S)=>Actor|undefined
  result:(s:S)=>Result|undefined
  // Public numbers only. Nothing unplayed or hidden belongs here.
  shown:(s:S)=>Readonly<Record<string,number>>
}>
export type Placement<S>=Common<S>&Readonly<{
  profile:'placement'
  legal:(s:S,who:Actor)=>readonly number[]
  pick:(at:{u:number,v:number})=>number
  // Best first, from what the player in question may know.
  rank:(s:S,who:Actor)=>readonly number[]
  land:(s:S,who:Actor)=>S
  pass:(s:S,who:Actor)=>S
}>
export type Aim<S>=Common<S>&Readonly<{profile:'aim',grade:(s:S,effort:number,at?:{u:number,v:number})=>S}>
export type Steer<S>=Common<S>&Readonly<{profile:'steer',step:(s:S,right:number)=>S}>
export type Rules=Placement<any>|Aim<any>|Steer<any>

type Knock=Readonly<{count:number,turn:number,players:readonly Actor[],last?:Actor}>
export const target=7
// First to land the seventh knock. The two players share one rising count.
export const lastKnock:Placement<Knock>={
  id:'last-knock',version:1,players:[2,2],hands:1,profile:'placement',
  start:players=>({count:0,turn:0,players}),
  turn:s=>s.count<target?s.players[s.turn%s.players.length]:undefined,
  legal:s=>[1,2].filter(n=>s.count+n<=target),
  pick:({v})=>v>=.5?2:1,
  rank:(s)=>{
    const left=(n:number)=>target-s.count-n,worth=(n:number)=>left(n)===0?2:[3,6].includes(left(n))?1:0
    return [1,2].filter(n=>left(n)>=0).sort((a,b)=>worth(b)-worth(a)||b-a)
  },
  land:(s,who)=>({...s,count:s.count+1,last:who}),
  pass:s=>({...s,turn:s.turn+1}),
  result:s=>s.count<target?undefined:{winner:s.last,score:s.count},
  shown:s=>({count:s.count,target})
}

export const square={low:.4,high:.6,least:.5} as const
const centred=(n:number)=>n>=square.low&&n<=square.high
// Two contract exercises. They check the shared controls where no real equipment uses them yet.
export const targetPractice:Aim<Readonly<{score:number,tries:number,player:Actor}>>={
  id:'target-practice',version:1,players:[1,1],hands:1,profile:'aim',
  start:([player])=>({score:0,tries:0,player}),turn:s=>s.player,result:()=>undefined,
  // A throw that leaves the surface still uses a try.
  grade:(s,effort,at)=>({...s,tries:s.tries+1,score:s.score+Number(effort>=square.least&&!!at&&centred(at.u)&&centred(at.v))}),
  shown:({score,tries})=>({score,tries})
}
export const fiveStep:Steer<Readonly<{place:number,player:Actor}>>={
  id:'five-step',version:1,players:[1,1],hands:1,profile:'steer',
  start:([player])=>({place:1,player}),turn:s=>s.player,result:()=>undefined,
  step:(s,right)=>({...s,place:Math.max(1,Math.min(5,s.place+Math.sign(right)))}),
  shown:({place})=>({place,places:5})
}

// From source: node tools/things/sports-rules/rates.mjs [games]   plays seeded games nobody watches, for two equal sides.
import {rulesets} from '../../../src/things/sports-rules/rulesets.ts'
import {advantage,playOn} from '../../../src/things/sports-rules/model.ts'
import {gather,initial} from '../../../src/things/sports-rules/families.ts'
import {newShifts} from '../../../src/things/sports-rules/bench.ts'
import {random} from '../../../src/geo.ts'
import {seed} from '../../../src/things/resident-model/index.ts'

const games=Number(process.argv[2]??100000)
/** What the sources and the spec's arithmetic ask for: the home side's share of decided games, and points a side from
 *  72 possessions of 0.95. Overtime comes on top of those. */
const cases=[
  {rules:'basketball-varsity',home:'a',won:[.64,.02]},
  {rules:'basketball-varsity',home:null,won:[.5,.01],points:[68.4,.3]},
  {rules:'hockey-varsity',home:'a',won:[.595,.02]},
  {rules:'soccer-varsity',home:'a',won:[.683,.02]},
  {rules:'basketball-league',home:null,won:[.5,.01]},
  // Eleven or ten attacks of .22 for seven and .14 for three, and the goals the spec gives.
  {rules:'football-varsity',home:null,won:[.5,.01],points:[21.56,.3]},
  {rules:'rugby-varsity',home:null,won:[.5,.01],points:[19.6,.3]},
  {rules:'lacrosse-varsity',home:null,won:[.5,.01],points:[10,.1]},
  {rules:'field-hockey-varsity',home:null,won:[.5,.01],points:[1.5,.03]},
  // The other families between equal sides. A home side wins a little more often.
  ...['volleyball-varsity','volleyball-league','tennis-varsity','squash-varsity','baseball-varsity','softball-varsity','slo-pitch','curling','dodgeball'].map(rules=>({rules,home:null,won:[.5,.015]})),
  ...['volleyball-varsity','baseball-varsity','softball-varsity','tennis-varsity','squash-varsity'].map(rules=>({rules,home:'a',won:[.6,.1]}))
]
let failed=0
for(const {rules,home,won,points} of cases){
  const r=rulesets.find(r=>r.id===rules),people=k=>Array.from({length:r.players[1]+3},(_,i)=>k+(i+1))
  const line=k=>({active:people(k).slice(0,r.players[1]),bench:people(k).slice(r.players[1])})
  const begin=gather(r,initial({a:line('a'),b:line('b')},r),0,0),t=performance.now(),n={a:0,b:0,draw:0}
  let sum=0,regular=0,extra=0,length=0,most=0
  for(let i=0;i<games;i++){
    const {state:s}=playOn(r,begin,newShifts(),{rng:random(seed('sports-rules/'+rules+'/'+home+'/'+i)),until:Infinity,rate:()=>50,home})
    if(s.phase!=='final')throw Error(rules+' '+i+' ended '+s.phase)
    n[s.winner]++;sum+=s.score.a+s.score.b;length+=s.at
    regular+=s.overtime?s.overtime.a+s.overtime.b:s.score.a+s.score.b;extra+=!!s.overtime||!!s.shootout
    most=Math.max(most,s.score.a,s.score.b)
  }
  const share=n.a/(n.a+n.b),mean=sum/games/2,four=regular/games/2,ok=Math.abs(share-won[0])<=won[1]&&(!points||Math.abs(four-points[0])<=points[1])
  if(!ok)failed++
  console.log(JSON.stringify({ok,rules,home:home?advantage[r.sport]:0,games,won:+share.toFixed(4),wanted:won,drawn:+(n.draw/games).toFixed(4),
    points:+mean.toFixed(3),...(points?{asked:points}:{}),beforeOvertime:+four.toFixed(3),overtime:+(extra/games).toFixed(4),most,minutes:+(length/games/60000).toFixed(2),
    ms:+((performance.now()-t)/games).toFixed(3)}))
}
process.exitCode=failed?1:0

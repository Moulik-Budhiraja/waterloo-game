// Turns what already happens in the game into feelings. Everything here only
// reads: the encounter reducer, perception's records and the city's receipts.
import type {Context} from '../feature-modules/index.ts'
import type {Residents,Observation} from '../resident-model/index.ts'
import type {Perception,Pose} from '../perception/index.ts'
import type {Reaction} from '../../encounters.ts'

type Feel=(id:string,event:string,options?:{cause?:string})=>unknown
type Seen={f:Reaction,hits:number,impact:number,mode:Reaction['mode'],fled:boolean}
type Record={sequence:number,ids:readonly string[],minute:number}
type Evidence={visible?:{action?:string,points:{role:string}[]},heard?:{kind:string,subtype?:string}}
const blows=new Set(['strike','projectile'])

export function producers(ctx:Context,r:Residents,perception:Perception,feel:Feel,soothe:(id:string,cause:string)=>unknown,
  witnesses:()=>boolean){
  const {city,people:crowd,player}=ctx,encounters=crowd.encounters
  const seen=new Map<number,Seen>(),records:Record[]=[]
  let elapsed=player.elapsed,incidents=city.state.data.incidents?.length??0
  // People already in an encounter when this starts have had their events.
  for(const [n,f] of encounters.active)seen.set(n,{f,hits:f.hits,impact:f.impact,mode:f.mode,fled:f.mode==='run'})

  const remembered=(id:string,filter:{kind:string,from:number},sequence:number)=>
    r.recall(id,filter).filter(m=>m.sequence===sequence) as Observation[]
  const off=r.subscribe(undefined,e=>{
    if(!e.kinds.includes('observation'))return
    if(e.producer==='perception')records.push({sequence:e.sequence,ids:e.ids,minute:e.minute})
    else if(e.producer==='city')for(const id of e.ids)
      for(const m of remembered(id,{kind:'conversation',from:e.minute},e.sequence)){
        if(m.outcome==='handoff')feel(id,'helped',{cause:'player'})
        if(m.outcome==='apology')soothe(id,'player')
      }
    else if(e.producer==='household')for(const id of e.ids)
      for(const m of remembered(id,{kind:'books',from:e.minute},e.sequence))
        if(m.outcome==='delivered')feel(id,'helped',{cause:m.actor??undefined})
  })

  /** Whether anybody else can see this person at chest height. */
  function watched(f:Reaction){
    const sample={world:'waterloo',revision:0,points:[{x:f.x,y:f.y+1,z:f.z,role:'torso'}]}
    const sees=(p:Pose)=>Math.hypot(p.x-f.x,p.z-f.z)<=40&&!!perception.probe(p,sample).visible
    return sees({world:'waterloo',x:player.x,y:player.y,z:player.z,yaw:player.heading})||
      crowd.selected.some(s=>s.id!==f.id&&encounters.active.get(s.id)?.mode!=='down'&&
        sees({world:'waterloo',x:s.x,y:s.y,z:s.z,yaw:s.a,stance:s.seat?'seated':undefined}))
  }
  return {stop:off,update(){
    const hurt=new Set<string>(),receipts=city.state.data.incidents??[]
    if(receipts.length<incidents)incidents=0
    const mine=new Set(receipts.slice(incidents).map(i=>i.victim))
    incidents=receipts.length
    for(const [n,f] of encounters.active){
      const old=seen.get(n),same=old?.f===f?old:undefined,id=r.resolve('city',n)
      const next:Seen={f,hits:f.hits,impact:f.impact,mode:f.mode,fled:same?.fled??false}
      seen.set(n,next)
      if(!id||f.fatal)continue
      if(f.hits>(same?.hits??0)){
        hurt.add(id)
        feel(id,'struck',{cause:'player'})
      // A restored fall is dated a second back, and a driver pulled out of a
      // car has a fresh reaction that already names the car.
      }else if(f.impact!==same?.impact&&f.impact>=elapsed&&(same||!f.vehicle)){
        hurt.add(id)
        feel(id,'hit-by-vehicle',{cause:mine.has(n)?'player':undefined})
      }
      if(f.mode==='run'&&!next.fled){
        next.fled=true
        feel(id,'fled',{cause:f.hits||mine.has(n)?'player':undefined})
      }
      if(same?.mode==='down'&&f.mode!=='down'&&witnesses()&&watched(f))feel(id,'fell-in-public')
    }
    for(const n of seen.keys())if(!encounters.active.has(n))seen.delete(n)
    elapsed=player.elapsed
    for(const {sequence,ids,minute} of records.splice(0)){
      if(!witnesses())continue
      const rows=ids.map(id=>({id,facts:remembered(id,{kind:'perception',from:minute},sequence).map(m=>JSON.parse(m.outcome) as Evidence)}))
      // One commit holds every observer of one action. Someone who only heard
      // the thump shares it with those who saw what it was.
      const actions=rows.flatMap(o=>o.facts.flatMap(f=>f.visible?.action??[]))
      const thump=rows.some(o=>o.facts.some(f=>f.heard?.kind==='impact'))
      if(actions.length?!actions.some(a=>blows.has(a)):!thump||!hurt.size)continue
      for(const {id,facts} of rows)if(!hurt.has(id)&&facts.length)
        feel(id,'saw-violence',{cause:facts.some(f=>f.visible?.points.some(p=>p.role==='face'))?'player':undefined})
    }
  }}
}

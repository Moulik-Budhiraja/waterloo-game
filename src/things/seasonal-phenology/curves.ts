import {freeze} from '../game-clock/calendar.ts'
import {knot,type DatePair,type Snapshot} from './calendar.ts'
import {valid,type Profile,type Triple} from './profiles.ts'

export type Condition=Readonly<{
  dead?:boolean,removed?:boolean,juvenile?:boolean,harvested?:boolean,
  fertility?:'unknown'|'fertile'|'sterile'|'nonfruiting',sex?:'male'|'female'
}>

export function lifecycle(p:Profile,c:Condition){
  valid(c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).every(k=>['dead','removed','juvenile','harvested','fertility','sex'].includes(k))&&
    [c.dead,c.removed,c.juvenile,c.harvested].every(v=>v===undefined||typeof v==='boolean')&&
    (c.fertility===undefined||['unknown','fertile','sterile','nonfruiting'].includes(c.fertility))&&
    (c.sex===undefined||c.sex==='male'||c.sex==='female'),'condition')
  const {dead,removed,juvenile,harvested,fertility='unknown',sex}=c
  valid(!(dead&&removed)&&(!harvested||p.form==='crop'&&!dead&&!removed&&!juvenile),'lifecycle')
  const absent=removed?'removed':dead?'dead':harvested?'harvested':null
  const nonfruiting=p.nonfruiting||sex==='male'||fertility==='sterile'||fertility==='nonfruiting'
  valid(!(fertility==='fertile'&&nonfruiting),'fertility')
  const seeds=!absent&&!juvenile&&!nonfruiting&&p.release.length>0
  return {absent,juvenile:!!juvenile,seeds,inferred:seeds&&fertility==='unknown'}
}

export function dates(p:Profile,{year,spring,autumn}:Snapshot){
  function shift(date:DatePair){return date[0]<9?spring:autumn}
  function triple(w:Triple){
    // Move a whole window by the offset of its unshifted peak.
    const delta=shift(w[1])
    return {start:knot(year,w[0],delta),peak:knot(year,w[1],delta),end:knot(year,w[2],delta)}
  }
  return freeze({year,B:knot(year,p.B,spring),F:knot(year,p.F,spring),C:knot(year,p.C,autumn),
    P:knot(year,p.P,autumn),E:knot(year,p.E,autumn),flowers:p.flowers.map(triple),release:p.release.map(triple),
    harvest:p.harvest?knot(year,p.harvest,shift(p.harvest)):null})
}

type Dates=ReturnType<typeof dates>
type Life=ReturnType<typeof lifecycle>
export function sample(p:Profile,when:Dates,position:number,life:Life){
  const {B,F,C,P,E,harvest}=when,{absent,juvenile,seeds,inferred}=life
  const evergreen=p.form==='evergreen',deciduous=p.form==='deciduous'
  const ramp=(a:number,b:number)=>Math.max(0,Math.min(1,(position-a)/(b-a)))
  const G=absent?0:ramp(B,F),K=absent||evergreen?0:ramp(C,P),D=absent||evergreen?0:ramp(P,E)
  const state=absent??(position<B||position>=E?'dormant':position<F?'expanding':
    evergreen||position<C?'full':position<P?'turning':'shedding')
  const green=evergreen&&!absent?1:G*(1-K),coloured=G*(K-D),dry=absent?0:p.h*(1-G+D)
  const cover=p.form==='moss'&&!absent?1:green+coloured+dry
  const leaf=deciduous&&!absent?p.h*G+(1-p.h)*D:0
  function channel(windows:Dates['flowers'],enabled:boolean){
    let intensity=0
    const counters=windows.map(({start,peak,end})=>{
      if(!enabled)return 0
      const counter=ramp(peak,end)
      intensity=Math.max(intensity,ramp(start,peak)-counter)
      return counter
    })
    return {intensity,counters}
  }
  const flowers=channel(when.flowers,!absent),release=channel(when.release,seeds)
  return freeze({key:p.key,dates:when,state,evergreen,juvenile,h:p.h,G,K,D,green,coloured,dry,cover,leaf,
    flower:flowers.intensity,showy:p.showy,petals:flowers.counters,release:release.intensity,seeds:release.counters,
    seedAvailable:seeds,fertilityInferred:inferred,harvest:absent||harvest===null?0:ramp(harvest-7,harvest)})
}

export type Plant=ReturnType<typeof sample>
export function difference(p:Profile,from:Plant,through:Plant){
  const years=through.dates.year-from.dates.year
  function total(a:number[],b:number[]){
    return a.reduce((sum,n,i)=>sum+(years+(b[i]-n)),0)
  }
  const living=from.state!=='removed'&&from.state!=='dead'&&from.state!=='harvested'
  return Object.freeze({from,through,leaf:living&&p.form==='deciduous'?years+(through.leaf-from.leaf):0,
    petal:living?total(from.petals,through.petals):0,seed:from.seedAvailable?total(from.seeds,through.seeds):0})
}

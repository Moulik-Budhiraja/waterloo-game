import {names,over,type Side,type State} from './families.ts'
import type {Ruleset} from './rulesets.ts'

export const acts=['wait','rest','attack','defend','serve','receive','bat','field','throw','dodge','run','turn','box'] as const
/** Where somebody in a match should be now, in world metres, and what they are there for. */
export type Intent=Readonly<{match:string,side:Side,act:typeof acts[number],x:number,y:number,z:number}>
type Spot={act:Intent['act'],u:number,v:number}
/** Fielders from the pitcher out, as shares of the ground from the home plate, which is in the middle of one end. */
const fielders:readonly (readonly [number,number])[]=[[.33,0],[-.02,0],[.42,.36],[.6,.16],[.42,-.36],[.6,-.16],[.95,.42],[1,0],[.95,-.42],[.8,.2],[.8,-.2]]
/** A place on the ground for one person, along its length and across it. Side a starts at the negative end and attacks the positive one. */
export function spot(r:Ruleset,s:State,person:string,length:number,width:number):(Spot&{side:Side})|null{
  if(over(s.phase))return null
  const side=names.find(k=>s.line[k].active.includes(person)||s.line[k].bench.includes(person))
  if(!side)return null
  const {active,bench}=s.line[side],i=active.indexOf(person),n=active.length,own=((side==='a')===(s.period%2===1)?-1:1),x=s.extra
  const beside=(act:Spot['act'],k:number)=>({side,act,u:own*(1.5+k),v:width/2+1.5})
  if(i<0)return beside('wait',bench.indexOf(person))
  if(s.phase==='break'||s.phase==='suspended')return x?.kind==='bout'?{side,act:'rest',u:own*length*.45,v:own*width*.45}:beside('rest',i)
  /** Rows of three from the front of one's own half to its back. */
  const grid=(act:Spot['act'],push=0)=>{
    const rows=Math.ceil(n/3),row=Math.floor(i/3),here=Math.min(3,n-row*3)
    return {side,act,u:own*length*(.5*(row+.7)/rows-push),v:width*((i%3+.5)/here-.5)*.8}
  }
  const ball=s.ball===side
  switch(x?.kind){
    case undefined:return grid(ball?'attack':'defend',ball?.25:0)
    case 'rally':return ball&&!i?{side,act:'serve',u:own*(length/2+.3),v:width*.25}:grid('receive')
    case 'tie':return grid('receive')
    case 'innings':{
      if(ball){const next=(x.outs+x.runs)%n;return i===next?{side,act:'bat',u:-length/2,v:.9}:beside('wait',i)}
      const [u,v]=fielders[i%fielders.length]
      return {side,act:'field',u:length*(u-.5),v:width*v}
    }
    case 'ends':return ball&&!i?{side,act:'throw',u:-length/2,v:0}:{side,act:'wait',u:-length/2-1.5-i,v:own*Math.min(1.5,width/2)}
    case 'elimination':return x.in&&!x.in[side].includes(person)?beside('wait',i):grid('dodge')
    case 'race':{
      const all=x.field.length?x.field:names.flatMap(k=>s.line[k].active),lane=all.indexOf(person)
      return lane<0||x.gone[person]||x.times[person]!==undefined?beside('rest',i):{side,act:'run',u:-length/2,v:width*((lane+.5)/all.length-.5)}
    }
    case 'card':{
      const all=names.flatMap(k=>s.line[k].active),done=(p:string)=>x.cards[p]?.length??0
      return all.reduce((m,p)=>done(p)<done(m)?p:m)===person?{side,act:'turn',u:-length/2,v:0}:beside('wait',i)
    }
    case 'bout':return {side,act:'box',u:own*.6,v:0}
  }
}

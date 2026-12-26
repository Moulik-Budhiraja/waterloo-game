import {createInventory} from '../inventory-and-ownership/index.ts'
import {Grips} from '../held-props-and-grips/index.ts'
import {sampleBody} from '../character-animation/rig.ts'
import {assets} from './assets.ts'
import {emptyStock,stockroom} from './supply.ts'
import {owner,profile} from './kit.ts'
import {begin} from './live.ts'
import {draw} from './policy.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Edge,Navigation} from '../navigation/index.ts'
import type {Person} from '../../people.ts'
import {type Ground,type Pause,exclusion,minute,refusal,opportunities,habit} from './policy.ts'
import {site} from './perform.ts'
import {groups} from '../restaurant-seating/groups.ts'
import {molly,university} from './sites.ts'

const start=Date.UTC(2026,9,6,15)
export const a14={x:267.289256,y:7.659800,z:-255.955813}
const opens=opportunities(start,start+480*minute)[0]
const defaults:Pause={actor:'break-court-38',site:'site-way-39606058',service:'office',exit:'A14',
  opportunity:'shift',day:'2026-10-06',start:opens,end:opens+10*minute,now:opens,age:30,alive:true,
  released:true,open:true,confirmed:true,attendance:0,habit:0,starts:0,out:4.4/1.2,back:4.4/1.2}
export function courtGates(ctx:Context){
  const counts=(historical:boolean)=>{
    const values={paper:0,pod:0,both:0,neither:0}
    for(let i=0;i<1000;i++){
      const type=habit(i,historical)
      if(!historical&&!!refusal({...defaults,habit:i})!==(type==='neither'))throw Error('eligibility')
      values[type]++
    }
    return values
  }
  const ground:Ground={permitted:true,hardscape:true,diningKnown:true,source:'closed court A',clearance:1.8,
    doors:[[266.354376,-257.667099]],zones:[]}
  return {
    eligibility:()=>[counts(false),counts(true)],
    shift(changes:Partial<Pause>){
      const reason=refusal({...defaults,...changes})
      if(reason)return reason
      for(const group of groups(ctx.physics.streetActivity)){
        for(const p of [group,...group.places]){
          for(let i=0;i<=8;i++){
            const f=i/8
            if(Math.hypot(p.x-site.x-f*(a14.x-site.x),p.z-site.z-f*(a14.z-site.z))<=1.3)return 'dining'
          }
        }
      }
      return exclusion([site.x,site.z],ground)??'permitted'
    },
    restrictions(){
      const physics=ctx.physics
      const check=(x:number,z:number)=>physics.blocked(x,physics.height(x,z)+.2,z)
      const patio=molly(ctx)
      if(!patio)throw Error('Missing patio')
      const edge=(d:number)=>exclusion([0,0],{...ground,zones:[{kind:'patio',polygon:[[d,-1],[d,1],[20,1],[20,-1]]}]})
      return {b:exclusion([380.838714,-319.202281],{...ground,zones:[patio]}),bBlocked:check(380.838714,-319.202281),
        u:exclusion([16.597688,67.970882],{...ground,zones:[university]}),u7:check(16.246918,68.394509),
        buffer:[edge(9.30),edge(9.31)],court:exclusion([0,0],{...ground,permitted:false})}
    }
  }
}

// Only the closed test strip bypasses the street graph. Interpolate requests,
// then measure the actual result after the same clearance and physics as guidance.
export function strip(ctx:Context,body:Person,returning:boolean){
  const nav=ctx.get<Navigation>('navigation')
  const [from,to]=returning?[site,a14]:[a14,site]
  const edge:Edge={id:'court-A14-A6',row:0,start:14,end:6,a:[from.x,from.z],b:[to.x,to.z],
    width:1.8,kind:'walk',surface:'pavement',support:'ground'}
  let {x,y,z}=from,metres=0,frames=0
  const height=(a:number,b:number)=>ctx.physics.height(a,b)
  return (elapsed:number)=>{
    const target=Math.min(4.4,elapsed*1.2)
    while(metres<target-1e-7){
      const f=Math.min(target,metres+.02)/4.4
      const u=from.x+f*(to.x-from.x),v=from.z+f*(to.z-from.z)
      if(!nav.clearSection(edge,[x,z],[u,v],{mode:'walk',pace:1.2}))throw Error('obstructed at '+metres)
      const [east,south]=ctx.physics.move(x,z,y,u-x,v-z)
      if(Math.hypot(east-u,south-v)>1e-7||ctx.physics.wet(east,south))throw Error('access')
      metres+=Math.hypot(east-x,south-z)
      x=east;z=south;y=height(x,z)
      body.pose({x,y,z,elapsed:(returning?50:0)+metres/1.2,heading:returning?.5:site.heading,
        phase:metres/1.32*2*Math.PI,moving:metres<4.399?1:0,grounded:true,running:0,vy:0,land:0},height)
      frames++
    }
    return {x,y,z,metres,frames,arrived:Math.hypot(x-to.x,z-to.z)<1e-6}
  }
}

// Repeat the production path on an isolated ledger and rig. Only the crowd
// tick is supplied here, including its phase offset and post-pose grip pass.
export async function liveProbe(ctx:Context,person:Person,pod:boolean){
  const inventory=createInventory(),grips=new Grips(inventory),shop=stockroom(inventory,()=>780)
  grips.register(owner,1,[profile('paper',.084),profile('paper',.072,'short'),profile('pod',.0992),profile('lighter',.082)])
  const ctrl=new AbortController(),stock=emptyStock()
  const rig=person.body!,description=rig.description
  rig.description={...description,sockets:{...description.sockets,mouth:['Head',0,.04,-.105]}}
  const source=38,offset=source%71*1.9643
  let actor='walk-probe'
  while(draw('ownership',actor)>=850)actor+='a'
  shop.supply(actor,pod?94:0,stock)
  const local={...ctx,player:{elapsed:0},get:(id:string)=>id==='held-props-and-grips'?grips:ctx.get(id)} as Context
  const pool=assets(local),at={...site,a:site.heading,moving:0,phase:0}
  const events:string[]=[]
  function pose(time:number){
    local.player.elapsed=time
    person.pose({...at,heading:at.a,elapsed:time+offset,running:0,vy:0,land:0,grounded:true},(x,z)=>ctx.physics.height(x,z))
    sampleBody(person.body!,time)
    grips.finish(time)
  }
  try{
    pose(0)
    const action=await begin(local,shop,pool,{actor,source,person,age:30,key:actor,pod,stock,at,
      notify:e=>events.push(e.marker)},ctrl.signal)
    for(let i=1;i<=60*55;i++){
      const elapsed=i/60
      grips.advance(1/60);pose(elapsed)
      const reason=action.update({dt:1/60,elapsed,tick:i,local:ctx.clock.current()})
      if(reason)return {reason,events,elapsed,stock,held:inventory.held(actor).filter(v=>v.grip).length}
    }
    throw Error('probe timeout')
  }finally{ctrl.abort();grips.dispose();rig.description=description}
}

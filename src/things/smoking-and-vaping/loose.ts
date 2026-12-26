import {BufferGeometry,Group,Matrix4,Mesh,MeshStandardMaterial,Quaternion,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Grips} from '../held-props-and-grips/index.ts'
import type {Anchor} from '../held-props-and-grips/flight.ts'
import type {GameClock} from '../game-clock/index.ts'
import {iso} from '../game-clock/calendar.ts'
import type {assets} from './assets.ts'
import type {stockroom} from './supply.ts'
import {owner} from './kit.ts'
import {boundary,distance,minute} from './policy.ts'
import {support,type Survey} from './sites.ts'

export type Cast={actor:string,start:Anchor,end:Anchor,cursor:number,landed:boolean,cleanup:number,hot:boolean}
export function cleanupAt(clock:GameClock,instant:number){
  const first=instant+720*minute,day=clock.at(first).dayKey
  const dawn=clock.boundary(iso(day),360)
  return dawn<first?clock.boundary(iso(day+1),360):dawn
}
export function arc(c:Cast,f:number){
  const v=new V().fromArray(c.start.xyz).lerp(new V().fromArray(c.end.xyz),f)
  v.y+=.48*f*(1-f)
  return v
}
// Only accept a surveyed empty patch. Never assume a car park or the
// through strip of a public path is available for a voluntary cast.
export function landing(ctx:Context,id:string,actor:string,city:string,hand:Group,short:boolean,
  directions:V[],heading:number,site?:Survey):Cast|undefined{
  if(!site?.permitted)return
  const start=hand.position.clone().add(new V(0,short?.022:.028,0).applyQuaternion(hand.quaternion))
  const q=new Quaternion().setFromAxisAngle(new V(0,1,0),heading).multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),Math.PI/2))
  const at=(v:V):Anchor=>({anchor:id,city,room:'exterior',level:0,xyz:v.toArray(),q:q.toArray(),support:'pavement'})
  for(const d of directions){
    const end=start.clone().addScaledVector(d,.8),{x,z}=end
    if(!site.areas.some(a=>a.designated&&boundary([x,z],a.polygon)===0)||!support(ctx,[x,z]))continue
    end.y=ctx.physics.height(x,z)+.004
    const c={actor,start:at(start),end:at(end),cursor:0,landed:false,cleanup:0,hot:false}
    let clear=true
    for(let i=1;i<=48;i++){
      const p=arc(c,i/48)
      if(ctx.physics.blocked(p.x,p.y-.004,p.z,.015,.009,'arm')||
        ctx.people.selected.some(r=>distance([p.x,p.z],[r.x,r.z])<.32)||
        site.doors.some(door=>distance([p.x,p.z],door)<1.2)){clear=false;break}
    }
    if(clear)return c
  }
}

export function loose(ctx:Context,shop:ReturnType<typeof stockroom>,pool:ReturnType<typeof assets>,
  casts:Record<string,Cast>,landed:(id:string,c:Cast)=>void){
  const {inv}=shop,clock=ctx.get<GameClock>('game-clock'),grips=ctx.get<Grips>('held-props-and-grips')
  type Entry={ctrl:AbortController,group:Group,kind:string,revision:number}
  const units=new Map<string,Entry>()
  function remove(id:string){
    units.get(id)?.ctrl.abort()
    units.delete(id);delete casts[id]
  }
  function sync(id:string){
    if(!id.startsWith('["smoking-and-vaping",'))return
    const item=inv.get(id)
    if(!item||!('xyz' in item.place)){remove(id);return}
    const old=units.get(id)
    if(old?.revision===item.revision)return
    if(old){old.revision=item.revision;return}
    const ctrl=new AbortController(),group=new Group(),kind=item.def.kind
    units.set(id,{ctrl,group,kind,revision:item.revision})
    void pool.acquire(ctrl.signal).then(({copy,batch})=>{
      if(ctrl.signal.aborted)return
      const names=kind==='pod'?['battery','led','outlet']:kind==='lighter'?['tank','guard','valve','wheel']:['tipping','wrapper','ash','coal']
      for(const name of names)group.add(copy.getObjectByName(name)!)
      pool.show(group,batch,ctrl.signal)
    }).catch(()=>{ctrl.abort();units.delete(id)})
  }
  for(const v of inv.byProvider(owner))if('xyz' in v.place)sync(v.id)
  ctx.onCleanup(inv.subscribe({},event=>event.ids.forEach(sync)))
  ctx.onCleanup(()=>{for(const item of units.values())item.ctrl.abort();units.clear()})
  return (dt:number)=>{
    for(const [id,{group,kind}] of units){
      const v=inv.get(id)
      if(!v||!('xyz' in v.place)){remove(id);continue}
      const c=casts[id],flight=grips.flight(id)
      if(flight){
        const m=new Matrix4().fromArray(flight.pose)
        group.position.setFromMatrixPosition(m);group.quaternion.setFromRotationMatrix(m)
      }else if(c&&!c.landed){
        const end=Math.min(.4,c.cursor+dt)
        while(c.cursor<end){
          c.cursor=Math.min(end,c.cursor+1/120)
          const p=arc(c,c.cursor/.4)
          if(ctx.physics.blocked(p.x,p.y-.004,p.z,.015,.009,'arm')){
            const h=ctx.physics.height(p.x,p.z)
            if(!Number.isFinite(h))break
            c.end.xyz=[p.x,h+.004,p.z];c.cursor=.4;break
          }
        }
        group.position.copy(arc(c,c.cursor/.4))
        group.quaternion.fromArray(c.end.q).multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),2*Math.PI*c.cursor/.4))
        if(c.cursor>=.4&&shop.change(c.actor,[{kind:'settle',id,place:c.end}])){
          c.landed=true;c.hot=!ctx.physics.wet(group.position.x,group.position.z)
          c.cleanup=cleanupAt(clock,clock.now().instant)
          landed(id,c);ctx.checkpoint()
        }
      }else{
        if(c&&clock.now().instant>=c.cleanup&&shop.change(c.actor,[{kind:'retire',id,cause:'inferred morning cleaning'}])){
          remove(id);ctx.checkpoint();continue
        }
        group.position.fromArray(v.place.xyz);group.quaternion.fromArray(v.place.q)
      }
      if(kind==='paper'){
        const length=v.def.size[0]
        if(c)group.position.sub(new V(0,.042-length*.0005,0).applyQuaternion(group.quaternion))
        const paper=group.getObjectByName('wrapper')
        if(paper){
          paper.scale.y=(length-27.5)/56.5;paper.position.y=.018*(1-paper.scale.y)
          const coal=group.getObjectByName('coal') as Mesh<BufferGeometry,MeshStandardMaterial>
          coal.position.y=group.getObjectByName('ash')!.position.y=(84-length)/1000
          coal.material.color.set('#77736F')
        }
      }
    }
  }
}

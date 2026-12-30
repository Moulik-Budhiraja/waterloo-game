import {plays,shot} from '../../park-games.ts'
import {check,vec,type Vec} from '../physics-and-ragdoll/shapes.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {SportsEquipment} from './service.ts'
import type {Kind} from './profiles.ts'

function equipment(id:string):Kind{
  if(/hockey|rangers/.test(id))return 'puck'
  if(/football/.test(id))return 'football'
  if(/basketball|titans/.test(id))return 'basketball'
  if(/tennis/.test(id))return 'tennis'
  if(/pickleball/.test(id))return 'pickleball'
  if(/frisbee|disc/.test(id))return 'disc'
  if(/volleyball|roundnet|dodgeball/.test(id))return 'volleyball'
  if(/badminton/.test(id))return 'shuttle'
  if(/golf/.test(id))return 'golf'
  if(/curling/.test(id))return 'stone'
  if(/soccer|broomball/.test(id))return 'soccer'
  return 'baseball'
}
export function audit(service:SportsEquipment,physics:PhysicsService,origin:Vec,consumers:string[]){
  const legacy=()=>plays().map(p=>[p,...[-1,0,.25,.25+p.flight,3].map(t=>shot(p,t,()=>0))])
  const before=JSON.stringify(legacy()),checked:string[]=[]
  const count=physics.states().length
  for(const owner of consumers){
    const kind=equipment(owner)
    let active=false,returns=0,writes=0,contacts=0
    const variant=owner==='sport-slow-pitch'?{mass:.19,radius:.049}:owner==='sport-disc-golf'?{radius:.106}:
      owner==='sport-dodgeball'?{mass:.2,restitution:.45}:owner==='game-table-tennis'?{radius:.02,mass:.0027}:
      owner==='sport-bowling'?{mass:6,radius:.108}:undefined
    const r=service.register({kind,owner,id:'fixture',position:vec(origin).add(vec([2,.19,-4])).toArray(),
      velocity:[0,-4,0],variant,writePose(){if(!active)writes++},
      authority:{revision:1,profileRevision:1,transfer:0,acquire(){return active=true},returnBody(b){
        check(b.owner===owner&&active,owner);active=false;returns++
      }}})
    check(r.ok,r.ok?'':owner+' '+r.reason)
    const h=r.handle
    const off=service.on('contact',e=>{if(e.object===h&&e.parts)contacts++})
    check(active&&service.read(h)?.spin&&service.predict(h,.01)?.length===2,owner)
    if(kind==='stone')check(service.brush(h,owner,.5),owner)
    check(physics.states().length===count+1,owner)
    physics.advance(.085)
    check(contacts>0,owner+' contact')
    r.dispose();r.dispose();off()
    check(!active&&returns===1&&!writes&&!service.read(h)&&physics.states().length===count,owner)
    checked.push(owner)
  }
  check(before===JSON.stringify(legacy()),'authored play changed')
  return {checked,marks:plays().length}
}

// Run from source with Node 24 or newer. Probe the existing solver with bare test shapes.
import {PhysicsService} from '../../../../src/things/physics-and-ragdoll/service.ts'
import {Quaternion,Vector3} from 'three'
import assert from 'node:assert/strict'

for(const [kind,x] of [['tennis',.5],['die',0],['die',.65]]){
  const physics=new PhysicsService()
  const ball=kind==='tennis'
  const hits=[]
  physics.on('impact',event=>hits.push(event.time))
  assert(physics.surface('hard','hard',{friction:ball ? .2 : .6,restitution:ball ? Math.sqrt(23/30) : .2}).ok)
  function add(id,position,shape,options){
    const result=physics.registerBody({id,owner:'qa',position,parts:[{id:'body',shape}],...options})
    assert(result.ok,result.reason)
    return result.handle
  }
  add('bed',[0,.74,0],{kind:'box',half:ball?[1.37,.02,.7625]:[.6,.02,.4]},{mode:'static'})
  add('floor',[0,-.02,0],{kind:'box',half:[3,.02,3]},{mode:'static'})
  const piece=add(kind,[x,ball ? 1.08 : .9,0],ball?{kind:'sphere',radius:.02}:{kind:'box',half:[.008,.008,.008]},
    {mode:'awake',mass:ball ? .0027 : .005})
  let peak=0
  for(let tick=0;tick<360;tick++){
    physics.advance(1/120)
    if(hits.length===1)peak=Math.max(peak,physics.read(piece).position[1])
  }
  const {position,orientation,mode}=physics.read(piece)
  const up=new Vector3(0,1,0).applyQuaternion(new Quaternion(...orientation))
  console.log({kind,x,peak,position,mode,tilt:Math.acos(up.y)*180/Math.PI})
  physics.dispose()
}

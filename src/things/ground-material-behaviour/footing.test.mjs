import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {PlayerController} from '../player-controller/controller.ts'
import {Actions} from '../perception/actions.ts'
import {combine,dry} from './feel.ts'
import {createCarry,createFooting} from './footing.ts'

const dt=1/120
const near=(a,b,t,note='')=>assert(Math.abs(a-b)<=t,note+' '+a+' != '+b)
// Two floors that meet at z=-100, so the player crosses from one part to
// another by walking. `ground` names what each of them is.
function scene(ground={},{bound=true,floors=true}={}){
  const p=new Walker(),s=new PhysicsService(),state={reads:0,sent:[],carried:false,ground}
  const phys={plan:{terrain:{},floor:()=>0},bodies:s,height:()=>0,roof:()=>Infinity,swimmable:()=>false,wet:()=>false}
  const c=new PlayerController(p,phys,s,()=>{})
  if(floors)for(const [id,z] of [['near',-50],['far',-150]])
    assert(s.registerBody({id,owner:'test',position:[0,-.05,z],parts:[{id,shape:{kind:'box',half:[50,.05,50]}}],mode:'static'}).ok)
  p.teleport(0,0,-1,0)
  const send=c.coating.bind(c)
  c.coating=q=>{state.sent.push(q);return send(q)}
  const at=({z})=>{
    state.reads++
    const {kind='asphalt',...on}=state.ground[z>-100?'near':'far']??{}
    return combine(kind,{...dry,...on})
  }
  const footing=bound?createFooting(c,{at,carried:()=>state.carried,contact:()=>({room:null,body:p,time:p.elapsed})}):undefined
  let token=0
  return {p,s,c,state,footing,
    step(n=1,{forward=0,run=false,jump=false}={}){
      for(let i=0;i<n;i++){c.frame();c.collect(dt,{forward,jump:jump&&!i,run,right:0},0);s.advance(dt)}
    },
    request(owner){const {generation,step,session}=c.readMotion();return {owner,token:'t'+ ++token,generation,step,session}}
  }
}
function times(g){
  g.step(2)
  let up=0,down=0
  while(g.p.speed<5.8-1e-6&&up<400){g.step(1,{forward:1,run:true});up++}
  const from=g.p.z
  while(g.p.speed>1e-6&&down<400){g.step();down++}
  return [up*dt,down*dt,from-g.p.z]
}

test('run and stop follow the response of the ground',()=>{
  for(const [on,up,down,far] of [[{},.3,.2,.58],[{wetness:1},.3,.2,.58],[{snowDepthM:.05},.43,.29,.83],[{snowDepthM:.05,wetness:1},.6,.4,1.16],
    [{ice:1},1.5,1,2.9],[{ice:1,wetness:1},2,1.33,3.87]]){
    const got=times(scene({near:on}))
    near(got[0],up,.02,JSON.stringify(on));near(got[1],down,.02);near(got[2],far,.05)
  }
})
test('firm dry ground sends nothing and moves the player exactly as before',()=>{
  const a=scene(),b=scene({}, {bound:false})
  for(const g of [a,b])g.path=[]
  for(const [n,o] of [[60,{forward:1}],[80,{forward:1,run:true}],[1,{forward:1,run:true,jump:true}],[120,{forward:1,run:true}],[60,{}],[30,{forward:-1}]])
    for(let i=0;i<n;i++)for(const g of [a,b]){
      g.step(1,{...o,jump:o.jump&&!i})
      g.path.push([g.p.x,g.p.y,g.p.z,g.p.vx,g.p.vy,g.p.vz,g.p.phase,g.p.heading,g.p.grounded])
    }
  assert.deepEqual(a.path,b.path)
  assert.equal(a.state.sent.length,0)
  assert(a.path.some(v=>!v[8]))
})
test('sand caps a run, leaves a walk alone and ends on the first step off it',()=>{
  const g=scene({near:{kind:'sand'}})
  g.p.teleport(0,0,-97,0)
  g.step(60,{forward:1});near(g.p.speed,1.93,1e-9)
  g.step(24,{forward:1,run:true});near(g.p.speed,4.8,1e-9)
  while(g.p.z>-100)g.step(1,{forward:1,run:true})
  const z=g.p.z
  let n=0
  while(g.p.speed<5.8-1e-9&&n<60){g.step(1,{forward:1,run:true});n++}
  assert(n*dt<.1&&z-g.p.z<.5,n+' steps')
  assert.equal(g.c.coated,undefined)
})
test('the ground is read once per part, stride or half second, and sent only when it changes',()=>{
  const g=scene({near:{kind:'sand'}})
  g.step(2);const {reads}=g.state
  g.step(50);assert.equal(g.state.reads,reads)
  g.step(60);assert.equal(g.state.reads,reads+1)
  g.step(240,{forward:1,run:true})
  assert(g.state.reads<reads+100,String(g.state.reads))
  assert.equal(g.state.sent.length,1)
  // Ice arrives under a standing player, and goes again.
  g.step(60);g.state.ground={near:{ice:1}};g.step(70)
  near(g.c.coated.acceleration,.2,1e-9)
  g.state.ground={};g.step(70)
  assert.equal(g.c.coated,undefined)
})
test('a jump on ice carries no coating, and the landing brings it back',()=>{
  const g=scene({near:{ice:1}})
  g.step(100,{forward:1,run:true})
  assert(g.c.coated)
  g.step(1,{forward:1,run:true,jump:true})
  let air=0
  while(!g.p.grounded&&air<200){assert.equal(g.c.coated,undefined);g.step(1,{forward:1,run:true});air++}
  assert(air>50)
  g.step(1);assert.equal(g.c.coated.owner,'ground-material-behaviour')
})
test('an item that owns the footing wins, whichever comes first',()=>{
  for(const first of ['ours','theirs']){
    const g=scene({near:{ice:1}})
    if(first==='ours'){g.step(3);assert.equal(g.c.coated.owner,'ground-material-behaviour')}
    else g.step(1)
    const {part,revision}=g.c.readMotion().history
    assert(g.c.coating({...g.request('ice-and-snow-footing'),id:'one',part,revision,acceleration:1,traction:.1,cap:9}).ok)
    const sent=g.state.sent.length
    g.step(200,{forward:1,run:true})
    assert.equal(g.c.coated.owner,'ice-and-snow-footing');near(g.c.coated.traction,.1,0)
    assert.equal(g.state.sent.length,sent,'nothing more is sent')
    // Even a full grip of theirs is not undercut by ours.
    assert(!g.c.coating({...g.request('ground-material-behaviour'),id:'x',part,revision,acceleration:1,traction:.05,cap:1}).ok||g.c.coated.owner==='ice-and-snow-footing')
    assert.equal(g.c.coated.owner,'ice-and-snow-footing')
    g.c.uncoat('ice-and-snow-footing');g.step(3)
    assert.equal(g.c.coated.owner,'ground-material-behaviour')
  }
})
test('a vehicle, a new place and a stop each end the coating',()=>{
  const g=scene({near:{ice:1}})
  g.step(3);assert(g.c.coated)
  g.state.carried=true;g.step(2);assert.equal(g.c.coated,undefined)
  g.state.carried=false;g.step(2);assert(g.c.coated)
  g.p.teleport(0,0,-150,0);assert.equal(g.c.coated,undefined)
  g.step(5);assert.equal(g.c.coated,undefined)
  g.p.teleport(0,0,-20,0);g.step(3);assert(g.c.coated)
  // Stopped between a send and the solve that would apply it.
  g.p.teleport(0,0,-30,0);g.step(1);g.footing.stop()
  const {reads}=g.state
  g.step(3);assert.equal(g.c.coated,undefined);assert.equal(g.state.reads,reads)
})
test('soaked dirt and mud lower the cap as they soften',()=>{
  for(const [kind,wetness,pace] of [['dirt',0,5.8],['dirt',1,5],['mud',1,4.2]]){
    const g=scene({near:{kind,wetness}})
    g.step(120,{forward:1,run:true});near(g.p.speed,pace,1e-6,kind)
  }
})
test('a step carries by its ground until the player leaves it',()=>{
  let room=null,up=true,heard
  const carry=createCarry(()=>[1,room],()=>up)
  const p={x:0,y:0,z:0,heading:0,running:1},city={p,crowd:{encounters:{active:new Map()}},stepCarry:carry.share}
  const actions=new Actions({probe(_,e){heard=e.sound;return {}}},{},city),w={id:1,x:0,y:0,z:5,a:0}
  const reach=()=>{actions.following(w);return heard.R}
  assert.equal(reach(),undefined);assert.equal(heard.kind,'run')
  for(const [kind,run,walk] of [['gravel',18,9],['sand',6,3],['carpet',4.8,2.4]]){
    carry.step(combine(kind,dry))
    p.running=1;near(reach(),run,1e-9);p.running=0;near(reach(),walk,1e-9)
  }
  up=false;assert.equal(reach(),undefined);up=true;assert.equal(reach(),undefined)
  carry.step(combine('gravel',dry));room={};assert.equal(reach(),undefined)
  carry.step(combine('carpet',dry));near(reach(),2.4,1e-9)
  city.stepCarry=undefined;assert.equal(reach(),undefined)
})

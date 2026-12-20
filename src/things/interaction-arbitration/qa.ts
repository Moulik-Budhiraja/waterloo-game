import {fixed} from '../localized-text-system/screen.ts'
import type {WebGLRenderer} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Chase} from '../../camera.ts'
import type {LiftPanel} from '../../lift.ts'
import type {Activity} from '../../actions.ts'
import type {Waterloo} from '../../weather.ts'
import type {Barrier} from '../../physics.ts'
import {LocalIndex,intersects,type Point} from './geometry.ts'
import type {Handle,InteractionArbitration,Offer,View,Winner} from './index.ts'

type Game={go:(x:number,z:number,yaw:number,pitch:number)=>Promise<boolean>,freeze:()=>void,waterloo:Waterloo,
  update:(dt:number,snap:boolean)=>void,render:()=>void,chase:Chase,site:Activity,lift:LiftPanel,renderer:WebGLRenderer}
const poses={a:[36.028670850537864,41.05640842965837,.8849697571206094],b:[37.108849663566104,40.50013625537235,.06615204509147331]}
type Seat=keyof typeof poses
type Probe={id:Seat,at?:Seat,priority?:number,hold?:boolean,reach?:number,allowance?:number}
type Options={live?:boolean,aim?:Seat,probes?:Probe[],primary?:boolean,broken?:boolean}
export function fixture(ctx:Context,s:InteractionArbitration,read:(yaw:number)=>View){
  const {player:p,controls,people,camera,scene}=ctx
  const game=()=>(window as unknown as {walk:Game}).walk
  const events:unknown[]=[],effects:string[]=[],disposers:(()=>void)[]=[]
  let live=false,occupied=false,changed=false
  let enabled=false,ms=0,item='fists',obstacle:Barrier|undefined,late:Handle|undefined,visits=0
  let floor:Point|undefined
  let unsubscribe:(()=>void)|undefined
  function target(name:string):[number,number,number]{
    const [x,z]=poses[name as Seat]
    return [x,6.28,z]
  }
  function hide(){if(enabled)game().lift.sync()}
  function show(w?:Winner){
    const l=game().lift
    l.prompt.classList.remove('petAction')
    l.sync(w?.label,'',w&&[w.key,w.owner,w.generation,w.revision,w.activity].join(':'),'E',w?.text)
  }
  function unload(){while(disposers.length)disposers.pop()!()}
  function dispose(){
    if(!enabled)return
    s.cancel('reset');unload();unsubscribe?.();unsubscribe=undefined;hide();enabled=false
  }
  function providers({probes=[{id:'a'},{id:'b',priority:255}],primary,broken}:Options={}){
    unload()
    for(const q of probes){
      const [x,y,z]=target(q.at??q.id)
      const o:Offer={id:'seat',generation:1,slot:'interact',verb:'sit',revision:1,label:'Sit down',text:fixed('interaction.action.sit'),priority:q.priority??0,
        kind:'seat',intent:'sit',context:{owner:'life',target:q.id},policy:q.hold?{duration:.4,on:'crossing',tap:true}:undefined,
        space:{base:{x,y:5.664,z},aim:{x,y,z},radius:.317,reach:q.reach??1.77,allowance:q.allowance??.79}}
      const index=new LocalIndex<Offer>()
      index.put(o,o.space!.base,o.space!.reach)
      disposers.push(s.register({id:q.id,query:v=>index.near(v.feet),
        begin(h){late=h;if(!q.hold)effects.push(q.id);return true},
        hold(h,_,cross){if(cross&&h.report('commit'))effects.push('held')},
        release(h,_,tap){if(tap&&h.report('commit'))effects.push('tap')}}))
    }
    if(primary)disposers.push(s.register({id:'primary',query:()=>[{id:'fists',self:'fists',item:'fists',generation:1,
      slot:'primary',verb:'swing',revision:1,priority:0,kind:'item',label:'Swing',context:{owner:'combat'},intent:'fight'}],
      begin(){effects.push('swing');return true}}))
    if(broken)disposers.push(s.register({id:'broken',query(){throw Error('probe')},begin:()=>false}))
  }
  function aim(seat:Seat){p.heading=poses[seat][2];game().chase.place(p.heading,.78)}
  function draw(){game().update(0,true);game().render()}
  function snapshot(){
    return JSON.parse(JSON.stringify({ms,events,effects,selected:s.current(),listeners:controls.activity!.subscriptions(),
      position:[p.x,p.y,p.z],prompt:game().lift.prompt.textContent,hidden:game().lift.prompt.hidden}))
  }
  async function reset(options:Options={}){
    dispose()
    const w=game()
    w.freeze();controls.clear();w.waterloo.set({sky:'Clear',minute:720})
    ms=0;item='fists';floor=obstacle=late=undefined;events.length=effects.length=0
    w.chase.distance=4.85
    if(!await w.go(37.20973230972723,42.02292282666313,poses[options.aim??'a'][2],.78))throw Error('Pose unavailable')
    if(!p.grounded||p.speed||ctx.rooms.active||Math.abs(p.y-5.593823)>.01||people.selected.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<4))throw Error('Invalid or occupied pose')
    for(const [x,z] of Object.values(poses))if(!w.site.points.at(x,z)?.some(o=>o.seat!==undefined&&Math.hypot(o.x-x,o.z-z)<.01))throw Error('Seat unavailable')
    ctx.city.strike=-10;people.encounters.swing=undefined
    enabled=true;s.advance(0)
    unsubscribe=s.subscribe(e=>events.push(e))
    live=!!options.live;occupied=changed=false
    if(!live)providers(options)
    draw()
    return snapshot()
  }
  function obstacles(kind:string){
    floor=obstacle=undefined
    if(kind==='open')return
    const [x,y,z]=target('a'),u=(x+p.x)/2,v=(z+p.z)/2,h=(y+p.y+1.374)/2
    const d=2*Math.hypot(x-p.x,z-p.z),a=(z-p.z)/d,b=(p.x-x)/d
    if(kind==='floor'){floor={x:u,y:h,z:v};return}
    obstacle=
      {a:[u-a,v-b],b:[u+a,v+b],r:.005,base:h-1,top:h+1,camera:true}
  }
  function measure(distant=false){
    const v=read(game().chase.yaw),index=new LocalIndex<{id:number}>()
    visits=0
    if(distant)for(let id=0;id<1000;id++)index.put({id},{...v.feet,x:poses.a[0]+120},1)
    const remove=s.register({id:'distant',query(v){visits+=index.near(v.feet).length;return []},begin:()=>false})
    const batches:number[]=[]
    try{
      for(let i=0;i<110;i++){
        const start=performance.now()
        let result
        for(let j=0;j<1000;j++)result=s.resolve(v)
        batches.push(performance.now()-start)
        if(live?result?.interact?.point?.x!==poses.a[0]:result?.interact?.key!=='a/seat/sit')throw Error('Wrong winner')
      }
    }finally{remove()}
    return {batches,visits,p95:batches.slice(10).sort((a,b)=>a-b)[94]}
  }
  return {reset,aim,providers,obstacles,draw,snapshot,target,dispose,hide,show,measure,unload,
    invalidate(change:boolean){changed=change;occupied=!change},
    reject(o:Offer){
      if(!enabled||!live)return false
      if(o.space?.base.x!==poses.b[0])return false
      if(changed)o.revision+='-changed'
      return occupied
    },
    get isolated(){return enabled&&!live},
    get enabled(){return enabled},get item(){return item},get time(){return ms/1000},
    blocked(a:Point,b:Point){
      if(!floor)return !!obstacle&&intersects(a,b,obstacle)
      let lo=0,hi=1
      for(const axis of ['x','y','z'] as const){
        const half=axis==='y'?.005:.5,delta=b[axis]-a[axis],mid=floor[axis]-a[axis]
        if(!delta){if(Math.abs(mid)>half)return false;continue}
        const t=mid/delta,r=half/Math.abs(delta)
        lo=Math.max(lo,t-r);hi=Math.min(hi,t+r)
      }
      return lo<=hi
    },
    trace:()=>events.slice(),late:()=>late?.report('commit'),
    activity:(deny:boolean)=>controls.capture!.signal('panel','phone',{focus:deny?{owner:'phone',page:'phone'}:null}),
    equipment:(value:string)=>{item=value},
    advanceTo(t:number){
      if(!Number.isInteger(t)||t<ms)throw Error('Invalid time')
      while(ms<t){
        const dt=Math.min(t-ms,10)
        ms+=dt
        if(live){
          ctx.city.life.step(dt/1000,p,controls.input,game().chase,ctx.physics)
          ctx.city.resolveStrike(ctx.avatar,true)
          controls.binding?.update()
        }
        s.advance(ms/1000)
      }
    },
    edge:(down:boolean,repeat=false,primary=false)=>s.input({down,repeat,slot:primary?'primary':'interact',device:primary?'mouse':'keyboard',control:primary?'Mouse0':'KeyE'}),
    drawWide(){
      const c=camera.clone(),r=game().renderer
      c.position.set(39,11,46);c.lookAt(36.57,6,40.78);c.fov=55;c.updateProjectionMatrix()
      r.info.reset();r.render(scene,c)
    }}
}

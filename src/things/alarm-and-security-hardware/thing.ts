import {evacuation} from './routes.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {PlacementService} from '../placement-data/index.ts'
import type {createResolver} from '../interaction-arbitration/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {create,type State,type Mount} from './index.ts'
import {station} from './action.ts'
import {assemble} from './view.ts'
import {fixture,origin} from './fixture.ts'

const id='alarm-and-security-hardware'
export default {
  id:'alarm-and-security-hardware',version:1,requires:['asset-pipeline','material-library','placement-data','audio-system','interaction-arbitration','inventory-and-ownership'],
  accepts(value){
    const s=value as State
    return s?.version===1&&Number.isFinite(s.time)&&Number.isSafeInteger(s.sequence)&&Array.isArray(s.panels)&&
      Array.isArray(s.devices)&&s.panels.every(p=>Array.isArray(p.causes)&&Array.isArray(p.journeys))
  },
  setup(ctx){
    const live=create(ctx.saved as State|undefined)
    ctx.onCleanup(evacuation(ctx,live))
    const data=ctx.get<PlacementService>('placement-data')
    for(const family of ['fire','intrusion','gates'])ctx.onCleanup(data.register(id,family))
    const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
    const selectable:Mount[]=[]
    const accessible=(m:Mount)=>ctx.rooms.active?.l.b.id===m.building&&ctx.rooms.active.level===m.level
    const normal=station(id,live,selectable,accessible,ctx.avatar.bones)
    let operation=normal
    ctx.onCleanup(resolver.register({id,query:v=>operation.provider.query(v),begin:(h,o)=>operation.provider.begin(h,o),
      cancel:(h,r)=>operation.provider.cancel?.(h,r)}))
    ctx.onCleanup(live.observe(e=>{if(['fireChanged','cleared','smokeChanged','removed'].includes(e.event))ctx.checkpoint()}))
    let qa:ReturnType<typeof fixture>|undefined,model:Awaited<ReturnType<typeof assemble>>|undefined
    let load:AbortController|undefined,release:(()=>void)[]=[],branch=''
    let events:unknown[]=[]
    function dispose(){
      load?.abort();load=undefined
      model?.release();model=undefined
      while(release.length)release.pop()!()
      operation=normal;qa=undefined;events=[]
    }
    ctx.onCleanup(dispose)
    if('__take' in window&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const unregister=registerCapture(id,{
        async prepare(params,seed){
          const input=params as {branch:string}
          if(seed!==37||typeof input.branch!=='string')throw Error('Invalid alarm fixture')
          dispose()
          const room=ctx.rooms.active
          if(room?.l.b.id!==43250626||room.level!==2||Math.abs(room.y-origin.y)>.03||
            ctx.physics.blocked(origin.x,origin.y+.2,origin.z))throw Error('Missing Porter support')
          const token=load=new AbortController()
          const layer=id+'/fire'
          await data.coverage(layer,token.signal)
          const area=await data.query(layer,[-25,37,-10,50],token.signal)
          if(token.signal.aborted){area.release();throw Error('Fixture cancelled')}
          release.push(()=>area.release())
          const q=qa=fixture()
          branch=input.branch
          if(['tap','touch','blocked'].includes(branch)){
            const actors=q.graph.people.map((r,i)=>{
              const key=-432506260-i
              if(ctx.people.guidance.has(key))throw Error('Fixture actor already registered')
              const g={x:origin.x+r.x,y:origin.y,z:origin.z+r.z,a:-Math.PI/2,phase:0,moving:0,action:r.seated?'sit':'stand'}
              ctx.people.guidance.set(key,g)
              release.push(()=>{if(ctx.people.guidance.get(key)===g)ctx.people.guidance.delete(key)})
              return g
            })
            q.graph.move=r=>{
              const g=actors[q.graph.people.indexOf(r)],x=origin.x+r.x
              const delta=Math.abs(g.x-x)
              g.phase+=delta*Math.PI*2/1.62;g.x=x;g.moving=delta>0?1:0
              g.action=g.moving?'walk':'stand'
            }
          }else q.graph.people=[]
          const audio=ctx.get<import('../audio-system/index.ts').AudioService>('audio-system')
          release.push(audio.observe(cue=>{
            if(cue.owner===id&&cue.phase!=='update')events.push({event:'audio',key:cue.key,phase:cue.phase,time:q.fire.time})
          }))
          const actions=station(id,q.fire,q.mounts,accessible,ctx.avatar.bones)
          const stand:Mount={...q.mounts[0],point:{...origin,x:origin.x-.1},id:'stand',kind:'stand'}
          const staged=await assemble(ctx,q.fire,[stand,...q.mounts],actions,token.signal)
          if(token.signal.aborted||room!==ctx.rooms.active){staged.release();throw Error('Porter unloaded')}
          model=staged;operation=actions;ctx.scene.add(staged.root)
          const post=room.barriers.circle(origin.x-.1,origin.z,.04,origin.y,2.49)
          release.push(()=>{for(const cell of room.barriers.grid.cells.values()){
            const index=cell.indexOf(post);if(index>=0)cell.splice(index,1)
          }})
          release.push(q.fire.observe(e=>events.push(e)))
          release.push(resolver.subscribe(e=>{if(e.key.startsWith(id+'/'))events.push({event:e.event,key:e.key,time:q.fire.time})}))
          staged.update()
          return {branch,seed,building:room.l.b.id,level:room.level}
        },
        async ready(){if(!model)throw Error('Missing stand');await model.audio},
        target(name){
          if(name!=='handle'||!qa)throw Error('Unknown handle')
          const p=qa.mounts[0].point
          return [p.x+.06,p.y,p.z]
        },
        observe(){
          if(!qa)return null
          const {fire,graph,mounts}=qa
          return {events,time:fire.time,people:graph.people,pose:operation.pose(mounts[0]),state:fire.save(),
            winner:resolver.current().interact?.key??null,camera:ctx.camera.position.toArray()}
        },
        dispose(){dispose();unregister()}
      })
      ctx.onCleanup(unregister)
    }
    const attached=new Map<string,Awaited<ReturnType<typeof assemble>>>()
    const staging=new Map<string,AbortController>()
    function detach(key:string){
      staging.get(key)?.abort();staging.delete(key)
      attached.get(key)?.release();attached.delete(key)
      const index=selectable.findIndex(m=>m.id===key)
      if(index>=0)selectable.splice(index,1)
    }
    ctx.onCleanup(()=>{for(const key of [...staging.keys(),...attached.keys()])detach(key)})
    async function attach(m:Mount){
      const room=ctx.rooms.active
      if(!room||!accessible(m)||m.kind==='stand'||!m.id||attached.has(m.id))return false
      staging.get(m.id)?.abort()
      const token=new AbortController()
      staging.set(m.id,token)
      const stage=await assemble(ctx,live,[m],normal,token.signal)
      if(token.signal.aborted||ctx.rooms.active!==room){stage.release();return false}
      staging.delete(m.id)
      live.mount(m);selectable.push(m);attached.set(m.id,stage)
      stage.update();ctx.scene.add(stage.root)
      room.cleanup.push(()=>{if(attached.get(m.id)===stage)detach(m.id)})
      return true
    }
    return {service:{...live,attach,detach,get time(){return live.time}},save:live.save,update({dt}){
      if(!(dt>0))return
      if(!qa){
        live.legacy(ctx.city.state.data.lester?.phase)
        normal.advance(dt)
        for(const view of attached.values())view.update()
        return
      }
      if(!accessible(qa.mounts[0])){dispose();return}
      const {fire,block,mounts}=qa,tick=Math.round(fire.time*100)
      if(tick===100){
        if(branch==='blocked')block(true)
        if(branch==='test')fire.test('porter')
        if(branch==='legacy')fire.legacy('fire')
        if(branch==='smoke'||branch==='low')fire.sampleHazard(mounts[4].id,fire.time,branch==='smoke'?.3:.299,20)
      }
      if(tick===300&&(branch==='smoke'||branch==='low'))fire.sampleHazard(mounts[4].id,fire.time,.09,20)
      if(tick===400&&branch==='blocked')block(false)
      if(tick===1099&&branch==='legacy'){fire.advance(dt);fire.legacy('secured');model?.update();return}

      if((tick===131&&branch==='before')||(tick===133&&branch==='after')){
        const bounds=ctx.rooms.active!.barriers
        const pane=bounds.line([-23.12,38.55],[-23.12,39.2],.005,7.62,8.4)
        release.push(()=>{for(const cell of bounds.grid.cells.values()){
          const i=cell.indexOf(pane);if(i>=0)cell.splice(i,1)
        }})
      }
      operation.advance(dt);model?.update()
    }}
  }
} satisfies Thing

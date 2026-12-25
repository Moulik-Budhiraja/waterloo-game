import {readPlacements} from './placements.ts'
import {railTrial,locality,consumers} from './trials.ts'
import type {PlacementService} from '../placement-data/index.ts'
import {storeys} from '../../levels.ts'
import {Matrix4} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {check} from '../physics-and-ragdoll/shapes.ts'
import {TraversalService,type Actor,type Binding} from './service.ts'
import {extract,slab,type Profile,type Point} from './index.ts'
import {family,digest} from './providers.ts'

export function fixture():Binding{
  const profile:Profile={version:1,owner:'fixture',model:'slab',variant:'plain',part:'top',surface:'front',
    material:'wood',date:'2026-12-25',reason:'isolated solid',source:'test',floor:0,triangles:slab(-.6,.6,0,.6,1)}
  return {instance:'slab',owner:'fixture',variant:'plain',revision:'test',level:0,pose:new Matrix4(),
    parts:['top'],patches:[{profile,marks:extract(profile,'test')}]}
}
export const search={bounds:[[-2,-1,-2],[2,2,2]] as [Point,Point],origin:[0,1,0] as Point,level:0,kinds:['ledge']}
export function clearance(){
  const physics=new PhysicsService(),service=new TraversalService(physics)
  let impulses=0,occupied=false
  physics.on('*',e=>{if(e.impulse)impulses++})
  function box(id:string,position:Point,half:Point){
    const b=physics.registerBody({owner:'fixture',id,position,mode:'static',parts:[{id:'top',shape:{kind:'box',half}}]})
    if(!b.ok)throw Error(b.reason)
    return b
  }
  const actor:Actor={feet:[0,0,1],origin:[0,1,1],reach:1,facing:[0,0,-1],level:0,path:[]}
  const put=(x:number)=>{
    const body=box('solid',[x,.5,-.3],[.6,.5,.3])
    service.bind({...fixture(),body:body.handle,
    pose:new Matrix4().makeTranslation(0,-.5,.3),occupied:()=>occupied})
    return body
  }
  try{
    const original=put(0)
    const c=service.query(search).marks[0],run=(patch:Partial<Actor>={})=>service.approach({...actor,...patch},c)
    const start=run(),short=run({reach:.999}),away=run({facing:[0,0,1]})
    const panes=['glass','wall','leaf'].map(id=>{
      const b=box(id,[0,1,.5],[1,1,.005]),r=run()
      b.remove()
      return [id,r.status,r.distance??null]
    })
    const leaf=box('leaf',[2,1,.5],[1,1,.005]),open=run()
    leaf.remove()
    const floor=box('floor',[0,2.05,0],[2,.05,2])
    const above=run({feet:[0,2.1,1],origin:[0,3,1],reach:3})
    floor.remove()
    occupied=true
    const busy=service.recheck(start,actor)
    occupied=false
    const free=service.recheck(start,actor)
    original.remove()
    put(1)
    const moved=service.query({...search,origin:[1,1,0]}).marks[0]
    const stale=service.recheck(start,actor).status
    return {start:start.status,short:short.status,away:away.status,panes,open:open.status,above:above.status,
      busy:busy.status,free:free.status,impulses,stale,moved:moved.point,feet:actor.feet}
  }finally{service.stop();physics.dispose()}
}

export async function recovery(){
  const physics=new PhysicsService()
  let service=new TraversalService(physics),aborts=0,publications=0
  const pending=()=>{
    let done!:()=>void
    const p=new Promise<void>(r=>{done=r})
    const read=(ctrl:AbortController)=>service.loads.read(0,'pending',ctrl.signal,async signal=>{
      signal.addEventListener('abort',()=>aborts++)
      await p
      return fixture()
    },def=>{publications++;return service.bind(def).release})
    return {read,done}
  }
  const attempt=async (p:Promise<void>)=>{try{await p;return 'ok'}catch(e){return String(e)}}
  const fresh=()=>new AbortController()
  try{
    const one=pending(),a=fresh(),b=fresh()
    const pair=[attempt(one.read(a)),attempt(one.read(b))]
    await Promise.resolve()
    a.abort()
    await pair[0]
    one.done()
    const first=await Promise.all(pair),single=aborts
    service.loads.unload(0)
    const checkpoint=aborts,two=pending(),c=fresh(),d=fresh()
    const both=[attempt(two.read(c)),attempt(two.read(d))]
    await Promise.resolve()
    c.abort();d.abort()
    await Promise.all(both)
    const double=aborts-checkpoint
    two.done()
    const late=pending(),old=attempt(late.read(fresh()))
    await Promise.resolve()
    service.stop();service.stop()
    service=new TraversalService(physics)
    const before=publications,restart=pending(),current=restart.read(fresh())
    restart.done();await current
    late.done();await old
    const live=service.query(search).marks.length,added=publications-before
    const failures=[]
    for(const reason of ['digest','part','pose','level','http']){
      const def=fixture()
      def.instance='retry'
      const read=()=>service.loads.read(1,reason,fresh().signal,async s=>{
        if(reason==='http')await family('fixture',s,async()=>{throw Error('HTTP 503')})
        if(reason==='digest'){
          const manifest={family:'fixture',files:['0'.repeat(64)+'.json'],version:1}
          const revision=await digest(JSON.stringify(manifest)+'\n')
          await family('fixture',s,async path=>path.endsWith('fixture.json')?JSON.stringify({...manifest,revision}):'{}')
        }
        if(reason==='part')def.parts=[]
        if(reason==='pose')def.pose.elements[0]=NaN
        return def
      },v=>service.bind(v).release)
      const task=attempt(read())
      if(reason==='level')service.loads.unload(1)
      const error=await task
      check(error.includes(reason)&&service.query(search).marks.length===1,'failure leaked '+error)
      await service.loads.read(1,reason,fresh().signal,async()=>({...fixture(),instance:'retry',level:1}),v=>service.bind(v).release)
      await service.ready(1)
      check(service.query({...search,level:1}).marks.length===1,'failed retry')
      service.loads.unload(1)
      failures.push(error)
    }
    service.loads.unload(0)
    const cells=service.size,pendingCount=service.loads.pending.length
    await service.loads.read(0,'reload',fresh().signal,async()=>({...fixture(),pose:new Matrix4().makeTranslation(1,0,0)}),
      v=>service.bind(v).release)
    const reload=service.query({...search,origin:[1,1,0]}).marks[0].point
    return {first,single,double,live,added,failures,cells,pendingCount,reload}
  }finally{service.stop();physics.dispose()}
}

import {porterPoint,apron,tread,rise,porterGrade} from '../../porter-plan.ts'
import type {Context} from '../feature-modules/index.ts'
import {Vector3} from 'three'
import {readAsset,partsFor,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import type {Contact} from './service.ts'

export function live(ctx:Context,service:TraversalService){
  let previous:Contact[]=[]
  const furniture=ctx.physics.streetActivity?.furniture
  const near=(a:number,b:number)=>check(Math.abs(a-b)<.001,a+' != '+b)
  const original=furniture?.items[0]
  const initial=original&&{present:original.present,timber:original.timber}
  let changed=false
  return {
    dispose(){
      if(changed&&furniture&&initial){
        furniture.set(0,initial)
        furniture.update(ctx.player.x,ctx.player.z)
      }
    },
    async run(n:number,op:string){
      await service.ready(0)
      if(n===8){
        const house=ctx.plan.data.blocks.find(b=>b.id===219956329)
        check(house?.city?.front,'missing house')
        const [x,z]=house.city.front
        const nearby=service.query({origin:[x,house.base,z],bounds:[[x-4,house.base-1,z-4],[x+4,house.base+4,z+4]],level:0})
        return {anchor:[x,z],rails:nearby.marks.filter(c=>c.local.model==='rail').length,
          missing:'city-homes has no porch rail part',trial:railTrial()}
      }
      if(n===10)return locality()
      if(n===9){
        const provider=ctx.get<PlacementService>('placement-data'),layers=provider.layers()
        const survey=await readPlacements(service,provider,'street-furniture-survey/benches',[-500,-500,500,500],ctx.signal,()=>undefined)
        const surveyed=survey.rows.map(({row,available})=>[row.id,row.city,row.confidence,available])
        survey.release()
        const registered=ctx.plan.layouts.filter(l=>l.b.visit).map(l=>[l.b.id,storeys(l)])
        const loaded=[...ctx.rooms.live.values()].flatMap(r=>(r.layers??[r]).map(q=>[q.l.b.id,q.level]))
        const absent=ctx.plan.layouts.filter(l=>l.b.visit).flatMap(l=>storeys(l).filter(n=>
          !loaded.some(([id,level])=>id===l.b.id&&level===n)).map(n=>[l.b.id,n]))
        const tiles=[...ctx.ground.surfaces?.tiles.keys()??[]]
        const inventory=service.inventory()
        const items=ctx.physics.streetActivity!
        check(inventory.filter(e=>e.owner==='arts-furniture').length===items.furniture.items.length+items.southTables.items.length,'missing furnishing')
        return {consumers:await consumers(),layers,loaded,registered,absent,inventory,tiles,surveyed}
      }
      if(n===11&&op!=='strip'&&op!=='restore'){
        const {x,y,z}=ctx.player
        return service.query({origin:[x,y,z],level:0,bounds:[[x-12,y-4,z-12],[x+12,y+6,z+12]]}).marks.map(c=>
          [c.instance,c.part,c.key,c.point,c.normal,service.approach({feet:[x,y,z],origin:[x,y+1,z],level:0,reach:16,path:[],rigId:'player'},c).status])
      }
      if(n===7)return recovery()
      if(n===6){
        const rows=Array.from({length:8},(_,i)=>{
          const [x,z]=porterPoint(0,apron+tread*(i+.5)),y=porterGrade-i*rise
          const support=service.supportAt([x,y+.05,z],0)
          check(support&&'face' in support&&support.face.part==='tread-'+i,'tread '+i)
          near(support.point[1],y);near(support.walking!,y-rise/2)
          const lips=service.query({level:0,origin:[x,y,z],bounds:[[x-.25,y-.01,z-.25],[x+.25,y+.01,z+.25]],kinds:['ledge']})
          check(lips.marks.length===1,'lip count')
          near(Number(lips.marks[0].local.depth),tread)
          near(Number(lips.marks[0].local.rise),rise)
          return [support.face.part,support.point,support.walking]
        })
        return {rows,clearance:clearance()}
      }
      check(furniture&&original,'missing site')
      const f=original,id='court/'+f.x+','+f.z,player=ctx.player
      if(['strip','absent','restore'].includes(op)){
        changed=true
        furniture.set(0,op==='strip'?{timber:false}:op==='absent'?{present:false}:{present:true,timber:true})
        furniture.update(player.x,player.z)
      }
      const asset=readAsset(await (await fetch('/assets/things/asset-pipeline/court-bench/manifest.json')).json())
      const state={instance:id,present:f.present,timber:f.timber}
      const shapes=shapesFor(asset,state),sockets=socketsFor(asset,state)
      const query=service.query({bounds:[[-100,0,-100],[200,20,200]],origin:[f.x,f.y,f.z],level:0,kinds:['seat']})
      const marks=query.marks.filter(c=>c.instance===id).sort((a,b)=>a.local.point[0]-b.local.point[0])
      const intact=f.present&&f.timber
      check(marks.length===sockets.length&&marks.length===(intact?3:0),'seat count')
      check(shapes.length===(intact?12:f.present?10:0),'shapes')
      const seat=shapes.find(s=>s.id==='seat')
      const corners:Point[]=[]
      if(seat?.type==='box'){
        for(let i=0;i<8;i++)corners.push(new Vector3(...seat.center.map((v,k)=>v+((i>>k)&1?.5:-.5)*seat.size[k]) as Point).applyMatrix4(f.matrix).toArray())
        const up=new Vector3(0,1,0).transformDirection(f.matrix)
        marks.forEach((c,i)=>{
          const q=new Vector3(...c.point)
          near(q.distanceTo(new Vector3((i-1)*.6,.4572,.165).applyMatrix4(f.matrix)),0)
          near(q.clone().sub(new Vector3(...corners[2])).dot(up),0)
          near(c.point[1],[6.145577,6.130108,6.114639][i])
        })
      }
      f.seats.forEach((p,i)=>near(p.y,intact?[5.683369,5.667895,5.652421][i]:-10000))
      check(f.barriers.length===4,'barriers')
      for(const b of f.barriers)if(f.present)near(b.top,6.505895);else check(b.top===-Infinity,'active barrier')
      if(op==='intact')previous=marks
      else if(previous.length){
        for(const c of previous)check(service.approach({feet:c.point,level:0,origin:c.point,reach:0},c).status==='stale','old contact')
        if(intact)check(marks.every((c,i)=>c.key===previous[i].key&&c.revision!==previous[i].revision),'restore')
      }
      return {id,parts:partsFor(asset,state).length,shapes:shapes.length,sockets:sockets.length,corners,
        seats:marks.map(c=>[c.key,c.revision,c.point]),legacy:f.seats.map(q=>q.y),barriers:f.barriers.map(q=>f.present?q.top:null),
        court:query.marks.filter(c=>c.instance.startsWith('court/')).length,
        other:furniture.items.slice(1).map(q=>q.matrix.elements),player:[player.x,player.y,player.z]}
    }
  }
}

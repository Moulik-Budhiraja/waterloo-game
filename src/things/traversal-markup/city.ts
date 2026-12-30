import {Matrix4,Vector3} from 'three'
import {porterPoint,porterYaw,porterGrade,podium,apron,rampZ,rampRadius} from '../../porter-plan.ts'
import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import {placements} from './bridge.ts'
import {extract,slab,type Profile,type Point} from './index.ts'
import type {Patch,TraversalService} from './service.ts'
import {rail} from './rail.ts'

const pose=(x:number,y:number,z:number,a:number)=>new Matrix4().makeRotationY(a).setPosition(x,y,z)
function porterRails(s:TraversalService){
  const add=(x:number,z:number,a:number,length:number,y:number)=>{
    const [u,v]=porterPoint(x,z)
    s.bind(rail('porter/rail/'+[x,z,a],pose(u,porterGrade+y,v,porterYaw+a),length,1.023,.044,'porter-skin',false))
  }
  const half=4.214
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    for(const [l,r] of i===0?[[-podium,-half],[half,podium]]:[[-podium,podium]]){
      const mid=(l+r)/2
      add(mid*Math.cos(a)+podium*Math.sin(a),podium*Math.cos(a)-mid*Math.sin(a),a,r-l,0)
    }
  }
  for(const [x,l,r] of [[-half,podium,apron],[half,podium,rampZ-rampRadius],[half,rampZ+rampRadius,apron]])
    add(x,(l+r)/2,Math.PI/2,r-l,.004)
}

export function city(s:TraversalService,ctx:Context){
  porterRails(s)
  const cache=new Map<string,Patch>()
  function top(owner:string,variant:string,part:string,width:number,front:number,depth:number,y:number,
    posture:string,xs:number[],z:number,boards?:number[][]){
    const key=JSON.stringify([owner,variant,part,width,front,depth,y,posture,xs,z,boards])
    let patch=cache.get(key)
    if(!patch){
      const profile:Profile={version:1,owner,model:variant,variant,part,surface:part,source:owner+'/1',
        date:'2026-12-25',reason:'owner drawing profile',floor:owner==='coping'?null:0,material:owner==='coping'?'concrete':variant==='longTable'?'plaster':xs.length&&owner==='furniture'?'chair':'wood',
        triangles:slab(-width/2,width/2,front,depth,y),posture,table:!xs.length,complete:!!xs.length,canCross:false,
        sockets:xs.map(x=>({id:part+'/'+x,center:[x,y,z],size:[.4,.04,.3],rotation:[0,0,0,1]}))}
      patch={profile:{...profile,slats:boards?{boards}:undefined},marks:extract(profile,profile.source)}
      if(boards)patch.marks=patch.marks.filter(m=>m.kind==='seat'||boards.some(([a,b])=>front-.02>=a&&front-.02<=b))
      cache.set(key,patch);s.visits.decodes++
    }
    return patch
  }
  const live=new Map<Room,(()=>void)[]>()
  const outdoor=ctx.physics.outdoor.grid
  type Placement=NonNullable<ReturnType<typeof placements.get>>
  const active=new Map<Placement,()=>void>()
  function bindSite(q:Placement){
    const {prop:[x,z,variant,a],y,walls}=q
    const patches:Patch[]=[]
    if(variant==='table'){
      const boards=Array.from({length:3},(_,i)=>[-.82+i*.104,-.724+i*.104])
      for(const side of [-1,1])patches.push({...top('site',variant,'seat'+side,1.958,-.516,.304,.4855,'dining',[-.45,.45],-.686,boards),
        local:new Matrix4().makeRotationY(side===1?Math.PI:0)})
      if(!q.umbrella)patches.push(top('site',variant,'table',1.952,.374,.748,.8095,'',[],0,
        Array.from({length:7},(_,i)=>[-.374+i*.108,-.274+i*.108])))
    }else if(variant==='bench'||variant==='bench-compact'){
      const compact=variant==='bench-compact',back=compact||Math.hypot(x-47,z-51)>22
      patches.push(top('site',variant,'seat',compact?.872:1.915,.268,.528,.481,back?'backed':'backless',[0],0,
        Array.from({length:6},(_,i)=>[-.26+i*.09,-.182+i*.09])))
    }else return
    const points=ctx.physics.streetActivity?.points.at(x,z)??[]
    const matrix=pose(x,y,z,a)
    const occupied=new Map(patches.flatMap(p=>p.marks.filter(m=>m.kind==='seat').map(m=>{
      const v=new Vector3(...m.point)
      if(p.local)v.applyMatrix4(p.local)
      v.applyMatrix4(matrix)
      return [m.key,points.find(t=>t.seat!==undefined&&Math.hypot(t.x-v.x,t.z-v.z)<.001)] as const
    })))
    const h=s.bind({owner:'site',instance:'site/'+[x,z,variant,a],level:0,pose:matrix,variant,revision:'site/1',
      patches,parts:patches.map(p=>p.profile.part),occupied:key=>{
        const t=occupied.get(key),life=ctx.city.life
        return !!t&&(life.seat?.point===t||life.furnitureFree?.(t)===false||life.occupancy?.free(t)===false)
      },proxy:hit=>hit.body.owner==='world'&&walls.some(b=>hit.body.id==='outdoor/'+[...b.a,...b.b,b.r,b.base,b.top].join('/'))})
    active.set(q,h.release)
  }
  function room(r:Room){
    const releases:(()=>void)[]=[],seen=new Set<string>()
    const frame=pose(r.origin[0],r.y,r.origin[1],r.yaw)
    for(const [variant,items] of r.items.entries){
      const arena=['sunLifeBlue','sunLifeTeal','blackChair','goldChair'].includes(variant)
      const station=['workstation','carrel','hood'].includes(variant)
      const chair=arena||station||/^chair-(cream|black|yellow|red|lime|blue|grey|green|wood)$/.test(variant)
      // tableTop and rack dimensions from furniture.ts. Only the exposed
      // cap is usable on the shelves, whose inner bays contain stock.
      const dimensions:Record<string,number[]>={table:[.816,.754,.750],longTable:[1.79,.877,.756],
        coffee:[1.25,.651,.423],stack:[1.2,.602,2.2305],lowStack:[1.2,.602,1.0305],market:[1.2,.602,1.9225]}
      if(!chair&&!Object.hasOwn(dimensions,variant))continue
      for(const m of items){
        const scale=Math.cbrt(m.determinant())
        if(!(scale>0)||[0,1,2].some(i=>Math.abs(new Vector3().setFromMatrixColumn(m,i).length()-scale)>1e-6))continue
        const matrix=frame.clone().multiply(m).scale(new Vector3().setScalar(1/scale))
        const v=new Vector3().setFromMatrixPosition(matrix)
        const instance='room/'+[r.l.b.id,r.level,variant,v.x,v.y,v.z]
        if(seen.has(instance))continue
        seen.add(instance)
        // The owner stores an interaction origin for a workstation, while
        // the actual chair is offset and sometimes turned under the desk.
        const socket=new Vector3(0,0,station?(variant==='carrel'?.575:.64)*scale:0).applyMatrix4(matrix)
        const point=r.activity.points.at(socket.x,socket.z)?.find(t=>t.seat!==undefined&&
          Math.hypot(t.x-socket.x,t.z-socket.z)<.001&&Math.abs(t.y-socket.y)<.2)
        if(station){
          const desk=variant==='workstation',carrel=variant==='carrel'
          matrix.multiply(pose(desk?.026*scale:0,carrel||desk?0:.007*scale,
            (desk?.608:carrel?.543:.613)*scale,desk?Math.PI-.17:Math.PI))
        }
        const [w,d,h]=dimensions[variant]??[]
        const size=(n:number)=>n*scale
        const patch=arena?top('furniture',variant,'seat',size(.427),size(.1815),size(.279),size(.314),'backed',[0],0):
          chair?top('furniture',variant,'seat',size(.472),size(.227),size(.454),
            size(variant==='chair-grey'||variant==='workstation'?.4915:.473),'backed',[0],0):
          top('furniture',variant,'cap',size(w),size(d/2),size(d),size(h),'',[],0)
        releases.push(s.bind({owner:'furniture',instance,level:r.level,pose:matrix,variant,revision:'furniture/1',
          patches:[patch],parts:[patch.profile.part],occupied:()=>chair&&(!point||ctx.city.life.seat?.point===point||
            ctx.city.life.furnitureFree?.(point)===false||ctx.city.life.occupancy?.free(point)===false)}).release)
      }
    }
    return releases
  }
  const roofs=new Map<NonNullable<import('../../physics.ts').Barrier['ledge']>,()=>void>()
  function roofCaps(bounds?:[Point,Point]){
    const loaded=new Set<NonNullable<import('../../physics.ts').Barrier['ledge']>>()
    const grid=ctx.physics.walls.grid
    const range=bounds?Math.max(bounds[1][0]-bounds[0][0],bounds[1][2]-bounds[0][2])/2:Infinity
    const walls=bounds&&range<100?grid.around((bounds[0][0]+bounds[1][0])/2,(bounds[0][2]+bounds[1][2])/2,range+24):
      Array.from(grid.cells.values()).flat()
    for(const b of walls){
      const c=b.ledge
      if(c?.coping&&!b.breached)loaded.add(c)
    }
    for(const [c,release] of roofs)if(!loaded.has(c)&&
      ![...grid.around(c.x,c.z,Math.max(c.w,c.d))].some(b=>b.ledge===c&&!b.breached)){roofs.delete(c);release()}
    for(const c of loaded)if(!roofs.has(c)){
      const patches=Array.from({length:4},(_,i)=>{
        const [w,d]=i%2?[c.d,c.w]:[c.w,c.d]
        const patch=top('coping','roof','side'+i,w,d/2,d,0,'',[],0)
        return {...patch,local:new Matrix4().makeRotationY(i*Math.PI/2)}
      })
      roofs.set(c,s.bind({owner:'coping',instance:'coping/'+[c.x,c.z],level:0,pose:pose(c.x,c.top,c.z,c.a),
        revision:'coping/1',variant:'roof',parts:patches.map(p=>p.profile.part),patches}).release)
    }
  }
  let refreshing=false
  s.refresh=(bounds?:[Point,Point])=>{
    if(refreshing)return
    refreshing=true
    try{
      roofCaps(bounds)
      const rooms=new Set([...ctx.rooms.live.values()].flatMap(r=>r.layers??[r]))
      for(const [r,release] of live)if(!rooms.has(r)){live.delete(r);release.forEach(fn=>fn())}
      for(const r of rooms)if(!live.has(r))live.set(r,room(r))
      for(const [q,release] of active){
        if(q.walls.some(w=>w.breached||!Number.isFinite(w.top)||!outdoor.at(...w.a)?.includes(w))){
          active.delete(q);release()
        }
      }
      const radius=bounds?Math.max(bounds[1][0]-bounds[0][0],bounds[1][2]-bounds[0][2])/2:Infinity
      const candidates=bounds&&radius<100?outdoor.around((bounds[0][0]+bounds[1][0])/2,(bounds[0][2]+bounds[1][2])/2,radius+2):
        Array.from(outdoor.cells.values()).flat()
      for(const wall of candidates){
        const q=placements.get(wall)
        if(q&&!active.has(q)&&q.walls.every(w=>!w.breached&&Number.isFinite(w.top)))bindSite(q)
      }
    }finally{refreshing=false}
  }
}

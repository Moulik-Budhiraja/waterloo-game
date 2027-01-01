import {Quaternion,Vector3} from 'three'
import {Bounds,type Physics} from '../../physics.ts'
import {local} from '../../geo.ts'
import {compound} from '../physics-and-ragdoll/shapes.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import type {Handle,Part,PhysicsService,Pose as Transform} from '../physics-and-ragdoll/service.ts'
import {id,matrix,point,type Box,type Vec} from './fit.ts'
import type {Mechanism,Pose} from './mechanism.ts'
import type {AudioService} from '../audio-system/index.ts'

function parts(p:Pose):Part[]{
  // The fine wires are a continuous screen to a hand or walking body.
  const boxes=p.m.boxes.filter(b=>b.part!=='wire'&&(!['lever','pull','net'].includes(b.part)||p.m.model==='lobby'||p.m.model==='shop'))
  for(const s of p.m.sockets)if(p.m.model!=='lobby'&&p.m.model!=='shop'&&s.id.startsWith('grip')&&['lever','pull'].includes(s.part)){
    const [x,y,z]=s.center,side=Math.sign(z),pull=s.part==='pull'
    boxes.push({part:s.part,id:'grip/'+side,center:[x,y,z-side*(pull?.003:.008)],
      size:pull?[.041,.19,.006]:[.12,.022,.016]})
  }
  if(p.m.boxes.some(b=>b.part==='net'))boxes.push({part:'net',id:'net',center:[0,1.0725,0],size:[.8044,1.827,.001]})
  return boxes.map(({id,center,size:[w,h,d]})=>({id:id==='leaf/fields'?'frame':id,offset:center,shape:{kind:'box',half:[w/2,h/2,d/2]}}))
}
const up=new Vector3(0,1,0)
const orientation=(bank:Mechanism,p:Pose,q:number)=>p.m.guide?
  new Quaternion().setFromRotationMatrix(matrix(bank.frame,p.m,q)).toArray():
  new Quaternion().setFromAxisAngle(up,bank.frame.yaw+p.m.arc*q).toArray()
function transform(bank:Mechanism,p:Pose,q:number,center:Vec):Transform{
  return {position:point(bank.frame,p.m,q,center).toArray(),orientation:orientation(bank,p,q)}
}
export class Bodies {
  bank:Mechanism
  solver:PhysicsService
  fixture:boolean
  ground?:(x:number,z:number)=>number
  private surfaces=new Map<string,ReturnType<AudioService['surface']>>()
  private rows=new Map<Pose,{center:Vec,handle:Handle,remove:()=>void}>()
  private handles=new Set<Handle>()
  // The original meeting stiles overlap by 5 mm. The paired shop
  // leaves turn away from each other on opposite jambs. Exclude just
  // this mate from joint sweeps, never from body or sight queries.
  private external=(h:Handle)=>{
    const mate=this.bank.assembly.cut.legacy?.sibling
    return !this.handles.has(h)&&!(mate&&h.owner===id&&h.id.startsWith(mate+'/'))
  }
  private tick=0
  private version=0
  constructor(bank:Mechanism,solver:PhysicsService,fixture:boolean,ground?:(x:number,z:number)=>number){
    this.solver=solver;this.bank=bank;this.fixture=fixture;this.ground=ground
    try{this.install()}catch(e){this.dispose();throw e}
    if(bank.damage)bank.damage.bodies=this
    bank.drive=(p,q)=>{
      const row=this.rows.get(p)!
      return solver.drive(row.handle,transform(bank,p,p.q,row.center),transform(bank,p,q,row.center),this.tick*dt).ok
    }
    bank.cast=(p,from,to)=>this.cast(p,from,to)
    if(bank.operator){
      const {frame,assembly:{options:{width,height}}}=bank
      const accepts=fixture?['door-stop']:['solid','thrown','car','door-stop','home']
      const filter={actors:false,sensors:false,accepts,test:this.external}
      bank.operator.beam=()=>solver.overlap({kind:'box',half:[width/2,height/2,.20]},{
        position:[frame.x,frame.y+height/2,frame.z],orientation:new Quaternion().setFromAxisAngle(up,frame.yaw).toArray()},filter)[0]?.body.id
      bank.operator.visible=(o,receiver)=>{
        const [x,z]=local(frame.x,frame.z,frame.yaw,receiver?width/2+.35:0,receiver?-.095:0)
        const y=o.y+(receiver?0:1)
        return !solver.ray([o.x,y,o.z],[x,frame.y+(receiver?2.04:1),z],{
          ...filter,accepts:fixture?accepts:[...accepts,'world']
        })[0]
      }
    }
  }
  handle(p:Pose){return this.rows.get(p)?.handle}
  private install(changed?:Set<Pose>){
    const {bank,solver}=this
    this.version++
    for(const p of bank.leaves){
      if(changed&&!changed.has(p)||!p.m.boxes.length)continue
      const pieces=parts(p)
      if(!pieces.length)continue
      const center=compound(pieces,'hard').center.toArray()
      const row=solver.registerBody({owner:id,id:p.m.key+'/'+bank.generation+'/'+this.version,level:bank.assembly.cut.level,
        ...transform(bank,p,p.q,center),mode:p.m.mass?'driven':'static',gravity:false,mass:p.mass||1,
        parts:pieces,group:'home',accepts:['solid','thrown','car','door-stop']})
      if(!row.ok)throw Error(row.reason)
      this.handles.add(row.handle)
      this.rows.set(p,{center,handle:row.handle,remove:row.remove})
    }
  }
  // A wall can touch a jamb and still project into the swing. These are
  // candidates for trim contact, not whole surfaces to omit from a sweep.
  private jambs?:Set<string>
  private cacheJambs(){
    const {bank,solver}=this,{cut}=bank.assembly
    if(!cut.legacy||this.jambs)return
    this.jambs=new Set()
    const leaf=bank.named('main')!,{y}=bank.frame
    const {width,height}=bank.assembly.options
    let mat=false
    for(const {id,center,size:[w,h,d]} of leaf.m.boxes){
      // Probe the two closed stiles. A wall just outside one can still
      // block the door once it starts turning.
      if(id!=='frame/0'&&id!=='frame/1')continue
      const hits=solver.overlap({kind:'box',half:[w/2,h/2,d/2]},transform(bank,leaf,0,center),
        {owner:'world',test:(b,part)=>part==='walls'||part==='glass'||part==='outdoor'||
          part==='room'&&b.id.startsWith('room/'+cut.building+'/'+cut.level+'/')})
      for(const hit of hits){
        if(hit.part==='room'){
          if(hit.point[1]>y+.038001)continue
          mat=true
        }
        this.jambs.add(hit.body.id)
      }
    }
    // The latch moves through its cap on the very first step. A strip
    // running forward past that cap is an obstruction, even when its
    // first point of contact is identical to the end of a glass panel.
    const latch=-Math.sign(leaf.m.pivot[0])*(width/2-.06)
    const forward=solver.overlap({kind:'box',half:[.12,height/2,.06]},
      transform(bank,leaf,0,[latch,height/2,.18]),
      {owner:'world',test:b=>this.jambs!.has(b.id)})
    for(const hit of forward)this.jambs.delete(hit.body.id)
    if(mat){
      // A low mat may touch the closed stile from behind. Check the
      // exterior half separately so a projecting step still blocks it.
      const front=solver.overlap({kind:'box',half:[width/2,.02,.019]},
        transform(bank,leaf,0,[0,.02,.02]),
        {owner:'world',test:(b,part)=>part==='room'&&this.jambs!.has(b.id)})
      for(const hit of front)this.jambs.delete(hit.body.id)
    }
  }
  // A sweep reports just the first contact with each wall. If that
  // contact stays in the hinge cap, test the rest of the same rail
  // independently. Otherwise a long wall can disappear behind the cap.
  private beyondHinge(p:Pose,box:Box,from:number,to:number,wall:string){
    const {center:[x,y,z],size:[w,h,d]}=box,hinge=p.m.pivot[0]
    const side=Math.sign(hinge),limit=side*(hinge-x)-.12
    if(limit<=-w/2||limit>=w/2)return false
    const width=limit+w/2,center:Vec=[x-side*(w-width)/2,y,z]
    return this.solver.sweep({kind:'box',half:[width/2,h/2,d/2]},
      transform(this.bank,p,from,center),transform(this.bank,p,to,center),
      {owner:'world',test:b=>b.id===wall}).length>0
  }
  // The next window, or a wall round the corner, can end inside the cap
  // that the hinge stile turns through. It is trim as well, provided the
  // rest of the door never meets it. Look once for all the walls it meets.
  private met?:Set<string>
  private endsAtHinge(p:Pose,wall:string){
    if(!this.met){
      this.met=new Set()
      const {bank,solver}=this,{width,height}=bank.assembly.options,hinge=p.m.pivot[0]
      const reach=Math.abs(hinge)-.12+width/2,center:Vec=[-Math.sign(hinge)*(width-reach)/2,height/2,0]
      for(let i=0;i<12;i++)for(const hit of solver.sweep({kind:'box',half:[reach/2,height/2,.037]},
        transform(bank,p,i/12,center),transform(bank,p,(i+1)/12,center),
        {owner:'world',test:(_,part)=>part==='walls'||part==='glass'}))this.met.add(hit.body.id)
    }
    return !this.met.has(wall)
  }
  // Physics joins ground heights 2 m apart, entrance aprons included, so
  // its triangles can rise above a sill where the ground does not. Look
  // along the foot of the box every 5 cm of its width and of its travel.
  private overGround(p:Pose,{center:[x,y,z],size:[w,h,d]}:Box,from:number,to:number){
    if(!this.ground)return false
    const across=Math.ceil(w/.05),foot=y-h/2,at=new Vector3()
    const turns=Math.max(1,Math.ceil(Math.abs(p.m.arc*(to-from))*(Math.abs(x-p.m.pivot[0])+w/2)/.05))
    for(let i=1;i<=turns;i++){
      const pose=matrix(this.bank.frame,p.m,from+(to-from)*i/turns)
      for(let j=0;j<=across;j++)for(const side of [-1,1]){
        at.set(x+w*(j/across-.5),foot,z+side*d/2).applyMatrix4(pose)
        if(this.ground(at.x,at.z)>at.y+.00001)return false
      }
    }
    return true
  }
  // Use a single conservative leaf envelope for the intact infill and
  // test the projections separately. The solver retains each rail and light.
  private cast(p:Pose,from:number,to:number){
    const {bank,solver}=this
    this.cacheJambs()
    const slide=!!p.m.track,storm=p.m.name==='storm'
    const face:Box={id:'body',part:'body',center:[0,slide?.97:1.025,0],
      size:slide?[.88,1.94,.04]:[.9144,2.032,storm?.03175:.04445]}
    const projections=p.m.boxes.filter(b=>['lever','pull','closer','astragal','edge','interlock','hinges'].includes(b.part))
    for(const box of bank.operator||p.missing.size?p.m.boxes:[face,...projections]){
      if(box.part==='wire')continue
      const {size:[w,h,d],center}=box
      const hits=solver.sweep({kind:'box',half:[w/2,h/2,d/2]},transform(bank,p,from,center),transform(bank,p,to,center),{
        actors:false,sensors:false,accepts:this.fixture?['door-stop']:['solid','thrown','car','door-stop','world','home'],
        // Arcade headers are camera guards.
        test:(b,part)=>this.external(b)&&!(b.owner==='world'&&(part==='terrain'||part==='plan'||
          this.jambs&&part==='headers'))})
      let over:boolean|undefined
      for(const hit of hits){
        if(this.jambs&&hit.body.owner==='world'){
          const {x,y,z,yaw}=bank.frame,[px,py,pz]=hit.point
          // Only flush contact with the sill is harmless. A sloped deck
          // can start below the door and rise into the outer stile.
          if(hit.part==='floor'&&hit.body.id.startsWith('plan/')&&(py<=y+.00001||(over??=this.overGround(p,box,from,to))))continue
          if(this.jambs.has(hit.body.id)||(hit.part==='walls'||hit.part==='glass')&&this.endsAtHinge(p,hit.body.id)){
            const [across,depth]=local(0,0,-yaw,px-x,pz-z)
            // A shop's interior mat can be 38 mm above the exterior
            // floor. It already touches the closed frame from behind.
            if(hit.part==='room'&&depth<=0&&py<=y+.038001&&hit.normal[1]>1-1e-8)continue
            // Wall strips end in 105 mm caps, 11 mm behind the glass.
            if(Math.hypot(Math.abs(across)-bank.assembly.options.width/2,depth)<=.12&&
              (across*p.m.pivot[0]<=0||!this.beyondHinge(p,box,from,to,hit.body.id)))continue
          }
        }
        return hit.body.id
      }
    }
  }
  occupied(){
    const {bank,solver}=this,{width,height}=bank.assembly.options,{x,y,z,yaw}=bank.frame
    const filter={actors:false,sensors:false,accepts:this.fixture?['door-stop']:['solid','thrown','car','door-stop','home'],
      test:this.external}
    if(solver.overlap({kind:'box',half:[width/2,height/2,.2]},
      {position:[x,y+height/2,z],orientation:new Quaternion().setFromAxisAngle(up,yaw).toArray()},filter).length)return true
    for(const [i,p] of bank.leaves.entries())for(const box of bank.assembly.members[i].boxes){
      if(!p.missing.has(box.part))continue
      const [w,h,d]=box.size
      if(solver.overlap({kind:'box',half:[w/2,h/2,d/2]},transform(bank,p,p.q,box.center),filter).length)return true
    }
    return false
  }
  step(tick:number,seconds=dt){this.tick=tick;this.bank.advance(seconds)}
  snap(changed?:Set<Pose>){
    for(const [p,r] of this.rows){
      if(changed&&!changed.has(p))continue
      r.remove();this.rows.delete(p);this.handles.delete(r.handle)
    }
    this.install(changed)
  }
  project(grid:Bounds,service?:AudioService){
    const active=new Set<string>()
    for(const p of this.bank.leaves){
      const mat=matrix(this.bank.frame,p.m,p.q),yaw=this.bank.frame.yaw+p.m.arc*p.q
      for(const b of p.m.boxes){
        if(b.part==='wire')continue
        if(b.part==='net'&&b.id!=='net/warp-0')continue
        const net=b.part==='net'
        const {x,y,z}=new Vector3(...(net?[0,1.0725,0] as Vec:b.center)).applyMatrix4(mat)
        const [w,rise,depth]=net?[.8044,1.827,.001]:b.size
        // Bounds is upright. Project pitched rollers conservatively onto
        // height and depth, keeping the open centre free up to the rail.
        const cosine=Math.abs(mat.elements[5]),s=Math.abs(mat.elements[9])
        const h=rise*cosine+depth*s,d=depth*cosine+rise*s
        const radius=Math.min(d,w)/2,span=Math.abs(w-d)/2,angle=w>=d?yaw:yaw+Math.PI/2
        const a=local(x,z,angle,-span,0),c=local(x,z,angle,span,0),base=y-h/2,top=y+h/2
        grid.line(a,c,radius,base,top)
        if(!service||w*h<.025||net)continue
        const shape={a:{x:a[0],y:base,z:a[1]},b:{x:c[0],y:base,z:c[1]},base,top,radius}
        const kind=b.part.includes('pane')||b.part==='top'?'glass':'solid door'
        const key=p.m.key+'/'+this.bank.generation+'/'+b.id
        active.add(key)
        const old=this.surfaces.get(key)
        if(old)old.update(shape,{kind})
        else this.surfaces.set(key,service.surface(id,key,shape,{kind}))
      }
    }
    for(const [key,handle] of this.surfaces)if(!active.has(key)){handle.remove();this.surfaces.delete(key)}
  }
  dispose(){
    for(const r of this.rows.values())r.remove()
    for(const s of this.surfaces.values())s.remove()
    this.rows.clear();this.handles.clear();this.surfaces.clear()
  }
}
export function sight(physics:Physics,solver:PhysicsService){
  const previous=physics.viewCast
  let enabled=true
  const cast:NonNullable<Physics['viewCast']>=(x,y,z,u,v,w)=>{
    const t=previous?.(x,y,z,u,v,w)??1
    if(!enabled)return t
    const hit=solver.ray([x,y,z],[u,v,w],{owner:id,actors:false,accepts:['home'],
      test:(_,part)=>!['grip/','lever/','bolt/','latch/','edge/','pull/'].some(prefix=>part.startsWith(prefix))})[0]
    return Math.min(t,hit?.fraction??1)
  }
  physics.viewCast=cast
  return ()=>{enabled=false;if(physics.viewCast===cast)physics.viewCast=previous}
}

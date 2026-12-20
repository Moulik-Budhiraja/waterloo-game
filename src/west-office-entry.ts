import {attach,slider} from './things/door-handling/mounts.ts'
import {DoubleSide,Group,MeshPhongMaterial} from 'three'
import {Batch,STEEL} from './mesh.ts'
import type {Pt} from './geo.ts'
import type {CampusProps} from './site.ts'
import {gateX,gateZ,gateRadius,accessX,officeCentre,officeYaw,officeLocal,officePoint,officeSill} from './west-office-plan.ts'

const tau=Math.PI*2,pitch=tau/3
const aluminum=0xc4c8c8,cream=0xf3f4f4,rubber=0x34363b
const doorW=1.286,doorH=2.299
export const entryMin=-1.68,entryMax=8.666
const wingRadius=gateRadius-.062

function wing(m:Batch,g:Batch,w:number,swing:boolean){
  const x=w/2
  for(const u of [.031,w-.031])m.box(u,doorH/2,0,.061,doorH,.068,aluminum,STEEL)
  for(const y of [.05,1.123,doorH-.047]){
    m.box(x,y,0,w,y===1.123?.049:.093,.068,aluminum,STEEL)
    if(swing&&y===1.123)m.box(x,y,.06,w-.127,.038,.066,rubber)
  }
  g.face(x,doorH/2,0,w-.053,doorH-.133,cream)
}

const arc=(angle:number):Pt=>[gateX+gateRadius*Math.sin(angle),gateZ+gateRadius*Math.cos(angle)]
function barrel(site:CampusProps,m:Batch,g:Batch){
  const bar=site.physics.outdoor
  for(let j=0;j<36;j++){
    const a=j*tau/36,b=(j+1)*tau/36
    const p=arc(a),q=arc(b),mid=(a+b)/2
    const w=Math.hypot(p[0]-q[0],p[1]-q[1]),u=(p[0]+q[0])/2,v=(p[1]+q[1])/2
    m.box(u,doorH+.059,v,w+.014,.148,.104,aluminum,STEEL,mid)
    if(Math.abs(Math.sin(mid))<.885)continue
    g.face(u,doorH/2,v,w+.002,doorH,cream,mid)
    m.box(u,.053,v,w+.011,.093,.112,aluminum,STEEL,mid)
    bar.line(officePoint(...p),officePoint(...q),.037,officeSill-.263,officeSill+doorH)
  }
  m.post(gateX,doorH+.034,gateZ,.064,gateRadius,0xd2d2cc,30)
  m.post(gateX,0,gateZ,doorH,.084,aluminum,10,.084,STEEL)
  bar.circle(...officePoint(gateX,gateZ),.113,officeSill-.241,doorH+.327)
}

// Follow the occupant's angle about the spindle, including when walking
// backwards or reversing halfway. Use the nearest of the three sectors to
// avoid a visible jump as the visitor enters the drum.
export function wingAngle(previous:number,u:number,v:number,dt:number){
  const radius=Math.hypot(u,v)
  if(radius>2.747||radius<.158||Math.abs(u)>gateRadius+.067)return previous
  const target=Math.atan2(u,v)-pitch*.5
  const angle=target-previous-pitch*Math.round((target-previous)/pitch)
  const limit=radius<1.66?pitch*.5:dt*4.346
  return previous+Math.max(-limit,Math.min(limit,angle))
}
export function officeEntry(site:CampusProps,glass:Batch){
  const clear=new MeshPhongMaterial({color:0xa4ced0,transparent:true,opacity:.244,depthWrite:false,side:DoubleSide})
  const screen=new MeshPhongMaterial({color:0x247f9f,transparent:true,opacity:.43,depthWrite:false,side:DoubleSide})
  const [x,z]=officeCentre,unit=new Group()
  unit.name='Westmount entrance'
  unit.position.set(x,officeSill,z)
  unit.rotation.y=officeYaw
  const drum=new Group(),door=new Group()
  drum.name='Revolving door'
  door.name='Accessible door'
  drum.position.set(gateX,0,gateZ)
  const group=(o:Group,build:(m:Batch,g:Batch)=>void)=>{
    const m=new Batch(),g=new Batch()
    build(m,g)
    o.add(m.mesh(site.gfx.walls),g.mesh(clear,false))
  }
  group(unit,(m,g)=>{
    barrel(site,m,g)
    const level=doorH+.162
    for(const [a,b] of [[entryMin,gateX-gateRadius],[accessX+doorW/2,entryMax]]){
      for(const y of [.081,1.047,doorH])m.box((a+b)/2,y,gateZ,b-a,.095,.098,aluminum,STEEL)
      for(const u of [a,(a+b)/2,b])m.box(u,doorH/2,gateZ,.078,doorH,.089,aluminum,STEEL)
      g.face((a+b)/2,doorH/2,gateZ,b-a,doorH,cream)
      site.physics.outdoor.line(officePoint(a,gateZ),officePoint(b,gateZ),.059,officeSill-.207,officeSill+doorH)
    }
    for(const x of [accessX-doorW/2,accessX+doorW/2]){
      m.box(x,doorH/2,gateZ,.058,doorH,.097,aluminum,STEEL)
      site.physics.outdoor.circle(...officePoint(x,gateZ),.042,officeSill-.238,doorH+.301)
    }
    m.box(accessX,doorH+.055,gateZ,doorW+.084,.163,.168,aluminum,STEEL)
    m.box(accessX,doorH+.084,gateZ+.091,.302,.059,.109,rubber,STEEL)
    g.face((entryMin+entryMax)/2,level+.654,gateZ,entryMax-entryMin,1.326,cream)
    m.box((entryMin+entryMax)/2,level,gateZ,entryMax-entryMin,.106,.162,aluminum,STEEL)
  })
  group(drum,(m,g)=>{
    for(const a of [0,pitch,-pitch]){
      m.frame(0,0,0,a,()=>g.frame(0,0,0,a,()=>wing(m,g,wingRadius,true)))
    }
  })
  group(door,(m,g)=>wing(m,g,doorW,false))
  const pose=(angle:number,t:number)=>{
    drum.rotation.y=angle-Math.PI/2
    door.position.set(accessX-doorW/2+t*(doorW+.075),0,gateZ+.079)
  }
  // Static fins are outside the revolving assembly. Their geometry is
  // relative to the building datum, not the entrance sill.
  const pane=glass.mesh(screen,false)
  pane.position.y=-officeSill
  unit.add(pane,drum,door)
  unit.visible=false
  site.group.add(unit)
  let travel=0,angle=0
  const [sx,sz]=officePoint(accessX,gateZ+.079)
  const mount=slider(attach(site.physics,{at:{x:sx,y:officeSill,z:sz,yaw:officeYaw},width:doorW,height:doorH,
    building:'Westmount',level:1,role:'accessible',mode:'slide',variant:'single',leaves:[],
    draw(l){travel=l.q;door.position.x=accessX-doorW/2+travel*(doorW+.075)},pane:()=>door.children[1]}),1,doorW+.075)
  pose(angle,travel)
  site.animate((dt,p)=>{
    unit.visible=(x-p.x)**2+(z-p.z)**2<145**2
    if(!unit.visible&&travel===0)return
    const [u,v]=officeLocal(p.x,p.z)
    const opening=Math.abs(v-gateZ)<3.671&&Math.abs(u-accessX)<1.306&&p.y<2.8
    const next=mount.live?travel:Math.min(1,Math.max(0,travel+dt*(opening?3.712:-1.698)))
    const a=p.y<2.8?wingAngle(angle,u-gateX,v-gateZ,dt):angle
    if(next!==travel||a!==angle)pose(angle=a,travel=next)
  })
  return unit
}

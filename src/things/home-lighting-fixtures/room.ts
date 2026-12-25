import {BoxGeometry,Mesh,Color,Scene,MeshBasicMaterial,HemisphereLight,BufferAttribute,Vector3} from 'three'
import {Bounds,type Physics} from '../../physics.ts'
import {registry} from '../night-light-rendering/index.ts'
import type {Opening} from './window.ts'
import type {Style} from './stock.ts'
import {intersects} from '../interaction-arbitration/geometry.ts'

export const X=-379.511470,Y=3.099,Z=81.553753
export function room(style:Style='dome',second=false,ten=false){
  const scene=new Scene(),walls=new Bounds(),closure=new Bounds()
  scene.background=new Color(0x1b2331)
  const ambient=new HemisphereLight(0xfff7eb,0xbeb3aa,.8)
  scene.add(ambient)
  let obstruction='',panel:Mesh<BoxGeometry,MeshBasicMaterial>|undefined
  type P={x:number,y:number,z:number}
  const obstacles:Mesh<BoxGeometry,MeshBasicMaterial>[]=[]
  function crosses(a:P,b:P,o:typeof obstacles[number]){
    let low=.00001,high=.99999
    for(const [axis,span] of [['x','width'],['y','height'],['z','depth']] as const){
      const half=o.geometry.parameters[span]/2,mid=o.position[axis]-a[axis],d=b[axis]-a[axis]
      if(!d){if(Math.abs(mid)>half)return false;continue}
      low=Math.max(low,mid/d-half/Math.abs(d));high=Math.min(high,mid/d+half/Math.abs(d))
      if(low>high)return false
    }
    return o.visible
  }
  let leaf:typeof obstacles[number]|undefined,stile:typeof leaf
  const host=registry({trace:(a,b,source)=>{
    if(obstacles.some(o=>crosses(a,b,o)))return [{id:'solid',kind:'panel'}]
    if(leaf&&crosses(a,b,leaf))return [{id:'leaf',kind:'clear'}]
    if(a.z<Z+3&&b.z>Z+3)return [{id:'pane',kind:'clear'}]
    // Rays back through the steel collar cannot light the ceiling above it.
    const t=(Y+2.726-a.y)/(b.y-a.y)
    if(source.id==='lens'&&t>0&&t<=1&&Math.hypot(a.x+(b.x-a.x)*t-X,a.z+(b.z-a.z)*t-Z)<.1395)
      return [{id:'collar',kind:'panel'}]
    for(const w of closure.grid.around(X,Z,4))if(intersects(a,b,w))
      return [{id:'barrier',kind:obstruction==='glass'?'clear':'panel'}]
    return []
  }})
  const surfaces=new Set<Mesh<BoxGeometry,MeshBasicMaterial>>()
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color=0xe8e4db,glass=false){
    const density=y===2.80&&style==='dome'?18:y===.7275?22:5
    const g=new BoxGeometry(w,h,d,Math.ceil(w*density),Math.ceil(h*4),Math.ceil(d*density))
    const m=new MeshBasicMaterial({vertexColors:true,color,transparent:glass,opacity:glass?.32:1})
    const o=new Mesh(g,m)
    o.position.set(X+x,Y+y,Z+z)
    g.setAttribute('color',new BufferAttribute(new Float32Array(g.attributes.position.count*3),3))
    scene.add(o);surfaces.add(o)
    return o
  }
  for(let i=0;i<30;i++){
    const color=[0xbb9067,0xb7895c,0xb58b63,0xc5986d,0xbc9264][i%5]
    box(-2.9+i*.2,-.05,.5,.2,.1,5,color)
  }
  box(0,.042,-1.992,6,.084,.016,0xcac4b7)
  box(2.992,.042,.5,.016,.084,4.97,0xcac4b7)
  box(-2.992,.042,-.75,.016,.084,2.47,0xcac4b7)
  box(-2.992,.042,2.25,.016,.084,1.47,0xcac4b7)
  box(0,ten?2.7932:2.80,.5,6,.1,5)
  // Recess behind the exposed switch, including the swept well.
  const plate=['desk','clip','string'].includes(style)?1.4:0
  if(style==='floor'&&!second)box(0,1.375,-2.05,6,2.75,.1)
  else{
    for(const side of [-1,1]){
      const span=2.94-side*plate
      box(plate+side*(.06+span/2),1.375,-2.05,span,2.75,.1)
    }
    box(plate,.585,-2.05,.12,1.17,.1)
    box(plate,2.06,-2.05,.12,1.38,.1)
    box(plate,1.27,-2.065,.12,.20,.07,0x443d38)
  }
  function solid(...args:Parameters<typeof box>){
    const o=box(...args)
    obstacles.push(o)
    return o
  }
  if(['chandelier','pendant','desk','clip'].includes(style)){
    const desk=style==='desk'||style==='clip',w=desk?(style==='desk'?1.2:1):1.6,h=desk?.74:.75,d=desk?.7:1,z=desk?-1.65:0
    if(!desk)solid(0,h-.0125,z,w,.025,d,0xb38459)
    else{
      const hole=style==='clip'?-.48:-.49
      for(const side of [-1,1]){
        const span=w/2-side*hole-.02
        if(span>1e-6)solid(hole+side*(.02+span/2),h-.0125,z,span,.025,d,0xb38459)
      }
      solid(hole,h-.0125,-1.9875,.04,.025,.025,0xb38459)
      solid(hole,h-.0125,-1.6175,.04,.025,.635,0xb38459)
    }
    for(const x of [-1,1])for(const k of [-1,1])solid(x*(w/2-.06),(h-.025)/2,z+k*(d/2-.06),.06,h-.025,.06,0x775039)
    walls.line([X-w/2,Z+z],[X+w/2,Z+z],d/2,Y,Y+h)
  }
  box(3.05,1.375,.5,.1,2.75,5)
  box(-3.05,1.375,-.75,.1,2.75,2.5)
  box(-3.05,1.375,2.25,.1,2.75,1.5)
  box(-3.05,2.475,1,.1,.55,1)
  for(const x of [-2.5,2.5])box(x,1.375,3.05,1,2.75,.1)
  box(0,.3,3.05,4,.6,.1);box(0,2.675,3.05,4,.15,.1)
  const pane=box(0,1.6,3.005,4,2,.01,0xc5ddeb,true)
  pane.material.opacity=.2
  // Static clear-night sky reflection on the pane survives a branch cut.
  const glass=pane.geometry.attributes
  for(let i=0;i<glass.position.count;i++){
    const sky=.24-.14*glass.position.getY(i)
    glass.color.setXYZ(i,sky*.59,sky*.78,sky)
  }
  const blind=solid(0,1.6,2.986,4,2,.014,0xad9c84)
  blind.visible=false
  const opening:Opening={room:'dry',level:1,wall:{a:[X-3,Z+3],b:[X+3,Z+3],base:Y,top:Y+2.75,r:0,camera:true},
    pane:{a:[X-2,Z+3],b:[X+2,Z+3],base:Y+.6,top:Y+2.6} as Opening['pane'],
    blocked:(a,b)=>obstacles.some(o=>crosses(a,b,o))}
  function slide(offset:number){
    last=-1;leaf??=box(0,1.5,1,.54,1,.006,0xc5ddeb,true)
    stile??=solid(.285,1.5,1,.03,1,.025,0x735539)
    leaf.position.x=X+offset;stile.position.x=X+offset+.285
  }
  function screen(mode:string){
    last=-1;blind.visible=mode==='blind'
    if(mode!=='case')return
    solid(0,1.01,1.363,.8,2.02,.006,0x92775c)
    for(const x of [-.391,.391])solid(x,1.01,1.503,.018,2.02,.274)
    for(const y of [.05,.37,.69,1.01,1.33,1.65,2.01])solid(0,y,1.503,.764,.02,.274)
    walls.line([X-.4,Z+1.5],[X+.4,Z+1.5],.14,Y,Y+2.02)
  }
  for(const [x,z,u,v] of [[-3,-2,3,-2],[3,-2,3,3],[3,3,-3,3],[-3,3,-3,1.5],[-3,.5,-3,-2]])
    walls.line([X+x,Z+z],[X+u,Z+v],.003,Y,Y+2.75)
  function barrier(kind:string){
    last=-1;closure.grid.cells.clear()
    if(panel){scene.remove(panel);panel.geometry.dispose();panel.material.dispose();surfaces.delete(panel);panel=undefined}
    obstruction=kind
    if(kind==='open')return
    if(kind==='floor')panel=box(0,1.32,-1.75,1,.01,.4,0x948779)
    else panel=box(0,1,-1.75,1,2,.01,kind==='door'?0x965c36:0xaabac8,kind==='glass')
    closure.line([X-.5,Z-1.75],[X+.5,Z-1.75],.005,Y,Y+2)
  }
  // Clip the ordinary chase boom to the six planes of this disposable room.
  function limit(x:number,y:number,z:number,a:number,b:number,c:number,d:number){
    for(const [pos,dir,min,max] of [[x-X,a,-3,3],[y-Y,b,0,2.75],[z-Z,c,-2,3]]){
      if(dir)d=Math.min(d,((dir>0?max-.1:min+.1)-pos)/dir)
    }
    return Math.max(0,d)
  }
  const physics={walls,closure,current:{doors:[]},stairs:[],cameraLimit:limit,viewCast:()=>1,
    blocked:(x:number,y:number,z:number)=>[walls,closure].some(b=>b.blocked(x,y,z,.3,1.89))} as unknown as Physics
  let last=-1,footX=NaN,footZ=NaN
  function paint(actor:P){
    const rev=host.service.current().revision
    if(rev===last&&actor.x===footX&&actor.z===footZ)return
    last=rev;footX=actor.x;footZ=actor.z
    const p=new Vector3(),n=new Vector3()
    for(const mesh of surfaces){
      if(!mesh.visible||mesh===pane)continue
      const {position,normal,color}=mesh.geometry.attributes
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).add(mesh.position)
        n.fromBufferAttribute(normal,i)
        const rgb=p.y>Y+2.751||p.y<Y-.001||Math.abs(p.x-X)>3.001||p.z<Z-2.001||p.z>Z+3.001?[0,0,0]:host.service.at({x:p.x,y:p.y,z:p.z,level:1},n).linearRGB
        const face=.82+.13*n.x+.08*n.y+.06*n.z
        const edge=Math.min(1,Math.max(0,(3-Math.abs(p.x-X))/.35+Math.abs(n.x)),
          Math.max(0,(2.75-(p.y-Y))/.32+Math.abs(n.y)),Math.max(0,(p.z-Z+2)/.32+Math.abs(n.z)))
        const feet=n.y>.99&&Math.abs(p.y-Y)<.001?1-.58*Math.exp(-9*((p.x-footX)**2+(p.z-footZ)**2)):1
        const shade=face*(.78+.22*edge)*feet
        const gain=.49/(1+.48*rgb[0])
        color.setXYZ(i,shade*(.15+gain*rgb[0]),shade*(.17+gain*rgb[1]),shade*(.22+gain*rgb[2]))
      }
      color.needsUpdate=true
    }
    ambient.intensity=host.service.current().sources.some(s=>s.effectiveCandela>0)?2.1:.68
  }
  return {scene,physics,opening,screen,slide,host,barrier,paint,dispose(){
    for(const m of surfaces){m.geometry.dispose();m.material.dispose()}
    host.stop()
  }}
}

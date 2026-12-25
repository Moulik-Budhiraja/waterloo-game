import {BoxGeometry,Mesh,Color,Scene,MeshBasicMaterial,HemisphereLight,BufferAttribute,Vector3} from 'three'
import {Bounds,type Physics} from '../../physics.ts'
import {registry} from '../night-light-rendering/index.ts'
import {intersects} from '../interaction-arbitration/geometry.ts'

export const X=-379.511470,Y=3.099,Z=81.553753
export function room(){
  const scene=new Scene(),walls=new Bounds(),closure=new Bounds()
  scene.background=new Color(0x1b2331)
  const ambient=new HemisphereLight(0xfff7eb,0xbeb3aa,.8)
  scene.add(ambient)
  let obstruction='',panel:Mesh<BoxGeometry,MeshBasicMaterial>|undefined
  const host=registry({trace:(a,b)=>{
    // Rays back through the steel collar cannot light the ceiling above it.
    const t=(Y+2.726-a.y)/(b.y-a.y)
    if(t>0&&t<=1&&Math.hypot(a.x+(b.x-a.x)*t-X,a.z+(b.z-a.z)*t-Z)<.1395)
      return [{id:'collar',kind:'panel'}]
    for(const w of closure.grid.around(X,Z,4))if(intersects(a,b,w))
      return [{id:'barrier',kind:obstruction==='glass'?'clear':'panel'}]
    return []
  }})
  const surfaces=new Set<Mesh<BoxGeometry,MeshBasicMaterial>>()
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color=0xe8e4db,glass=false){
    const density=y===2.80?18:4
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
  box(0,2.80,.5,6,.1,5)
  // Recess behind the exposed switch, including the swept well.
  for(const side of [-1,1])box(side*1.53,1.375,-2.05,2.94,2.75,.1)
  box(0,.585,-2.05,.12,1.17,.1)
  box(0,2.06,-2.05,.12,1.38,.1)
  box(0,1.27,-2.065,.12,.20,.07,0x443d38)
  box(3.05,1.375,.5,.1,2.75,5)
  box(-3.05,1.375,-.75,.1,2.75,2.5)
  box(-3.05,1.375,2.25,.1,2.75,1.5)
  box(-3.05,2.475,1,.1,.55,1)
  for(const x of [-2.5,2.5])box(x,1.375,3.05,1,2.75,.1)
  box(0,.3,3.05,4,.6,.1);box(0,2.675,3.05,4,.15,.1)
  box(0,1.6,3.005,4,2,.01,0xc5ddeb,true)
  for(const [x,z,u,v] of [[-3,-2,3,-2],[3,-2,3,3],[3,3,-3,3],[-3,3,-3,1.5],[-3,.5,-3,-2]])
    walls.line([X+x,Z+z],[X+u,Z+v],.003,Y,Y+2.75)
  function barrier(kind:string){
    closure.grid.cells.clear()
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
  function paint(){
    const p=new Vector3(),n=new Vector3()
    for(const mesh of surfaces){
      const {position,normal,color}=mesh.geometry.attributes
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).add(mesh.position)
        n.fromBufferAttribute(normal,i)
        const rgb=host.service.at({x:p.x,y:p.y,z:p.z,level:1},n).linearRGB
        const face=.82+.13*n.x+.08*n.y+.06*n.z
        const edge=Math.min(1,Math.max(0,(3-Math.abs(p.x-X))/.35+Math.abs(n.x)),
          Math.max(0,(2.75-(p.y-Y))/.32+Math.abs(n.y)),Math.max(0,(p.z-Z+2)/.32+Math.abs(n.z)))
        const feet=n.y>.99?1-.58*Math.exp(-9*((p.x-X)**2+(p.z-Z+1.54)**2)):1
        const shade=face*(.78+.22*edge)*feet
        const gain=.49/(1+.48*rgb[0])
        color.setXYZ(i,shade*(.15+gain*rgb[0]),shade*(.17+gain*rgb[1]),shade*(.22+gain*rgb[2]))
      }
      color.needsUpdate=true
    }
    ambient.intensity=host.service.current().sources.some(s=>s.effectiveCandela>0)?2.1:.68
  }
  return {scene,physics,host,barrier,paint,dispose(){
    for(const m of surfaces){m.geometry.dispose();m.material.dispose()}
    host.stop()
  }}
}

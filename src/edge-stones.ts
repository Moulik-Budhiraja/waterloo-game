import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {STONE} from './mesh.ts'
import type {Grade,Ground} from './height.ts'
import type {Barrier} from './physics.ts'
import type {CampusProps} from './site.ts'

// The limestone blocks that hold the lawn above the Two Row Path below South
// Campus Hall, from tools/edge-stones.py. Centres and lengths were read off the
// city's spring 2026 10 cm image and counted against the 2023 7 cm one. Their
// height comes from a June 2025 photograph.
// See tools/world/findings/fix-model-campus-table-1/README.md.
export const stonesAsset='edge-stones.glb'
// x, z, length along the edge, depth
export const stones:readonly (readonly [number,number,number,number])[]=[
  [134.35,131.5,1.05,.62],[135.5,130.95,1.2,.66],[136.55,130.5,.98,.66],[137.6,130,1.24,.68],[138.7,129.48,1.2,.7],
  [139.95,128.85,1.5,1.05],[141.15,128.45,.94,.66],[142.2,128.2,1.14,.7],[143.3,128.1,.98,.68],[144.3,128.05,.94,.66],
  [145.3,128,.98,.68],[146.4,128.05,1.14,.72],[147.5,128.3,1.04,.76],[148.4,128.6,.78,.7],[149.25,128.95,.98,.68],
  [150.1,129.3,.78,.64]]
export const rise=.44,bed=.16 // above and below the paving
const stoneYaw=(i:number)=>{
  const a=stones[Math.max(0,i-1)],b=stones[Math.min(stones.length-1,i+1)]
  return Math.atan2(a[1]-b[1],b[0]-a[0])
}
// How each block is turned, sized and stood. The model and the ground share these.
const stoneTurn=(i:number)=>stoneYaw(i)+(i%2?Math.PI:0)+.03*Math.sin(i*2.3)
const stoneHeight=(i:number)=>rise*(1+.09*Math.sin(i*4.7))
const stoneFront=(i:number):[number,number]=>{
  const [x,z,,d]=stones[i],yaw=stoneYaw(i)
  return [x+Math.sin(yaw)*(d/2+.15),z+Math.cos(yaw)*(d/2+.15)]
}
// A conifer in the tree survey. The lawn is bare here in 2023, 2025 and 2026.
// The spring 2026 Waterloop verge has two isolated crowns opposite evolv1.
// Discard the intervening railway survey points in both rendering and physics.
const verge=new Map([[-1132,-250],[-1140,-250],[-1150,-252],[-1158,-254],[-1166,-256],
  [-1180,-258],[-1190,-260],[-1206,-262],[-1232,-268],[-1244,-270],[-1248,-262],[-1252.08,-271.92]])
// Two generated trees stood inside the uninterrupted Larch entrance paving.
export const cleared=(x:number,z:number)=>x===148&&z===126||verge.get(z)===x||
  (x===875.05&&z===-800.91)||(x===865.41&&z===-797.38)
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// The lawn comes up to the back of the stones. Most are 0.6 to 0.8 m deep, so
// the bank starts under them. One block is 1.05 m deep, and the bank there has
// to start at its own rear face or the ground comes up through its top.
const bank=.1,reach=2.6
export const deep=5
// The surveyed slope alone reaches the top of the deep block at its rear west
// corner, before any bank is added. deepPlan is the plan of its near and distant
// models together in the unit space of edge-stones.glb, and the lowest upward
// face of either as a share of the height. Under that plan as the block is
// turned, and one facet of the drawn ground past it, the lawn is held 2 cm below
// that face. It eases back to the slope and the bank over the next 0.9 m.
export const deepPlan={x:[-.525,.536],z:[-.519,.545],crown:.873}
const clear=.02,shelf=.16,ramp=.9
const behind=(x:number,z:number)=>{
  const [a,b,w,d]=stones[deep],off=Math.hypot(x-a,z-b)
  return -.06+(d/2+.02)*(1-ease((off-w/2-.1)/.55))
}
// Ground covered by a block. No blades grow through it.
export const underStone=(x:number,z:number,past=.16)=>x>133&&x<151&&z>127&&z<132.5&&stones.some(([a,b,w,d],i)=>{
  const yaw=stoneYaw(i),c=Math.cos(yaw),s=Math.sin(yaw),u=x-a,v=z-b
  return Math.abs(u*c-v*s)<w/2+past&&Math.abs(u*s+v*c)<d/2+past
})
export const lawnGrade=(ground:Ground):Grade=>{
  const [da,db,dw,dd]=stones[deep],turn=stoneTurn(deep),tc=Math.cos(turn),ts=Math.sin(turn)
  const cap=ground.raw(...stoneFront(deep))-bed+(stoneHeight(deep)+bed)*deepPlan.crown-clear
  const seat=(x:number,z:number,y:number)=>{
    if(y<=cap)return y
    const p=x-da,q=z-db,u=(p*tc-q*ts)/dw,v=(p*ts+q*tc)/dd
    const off=Math.hypot(Math.max(0,deepPlan.x[0]-u,u-deepPlan.x[1])*dw,Math.max(0,deepPlan.z[0]-v,v-deepPlan.z[1])*dd)-shelf
    return off>=ramp?y:cap+(y-cap)*ease(off/ramp)
  }
  return {
    box:[132.2,124.2,152.4,133],
    at(x:number,z:number,y:number){
      if(x<=132.2||x>=152.4||z<=124.2||z>=133)return y
      const n=stones.length
      let i=0
      while(i<n-2&&x>stones[i+1][0])i++
      const a=stones[i],b=stones[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])
      // Distance behind the line of centres, on the lawn side.
      const back=((x-a[0])*(b[1]-a[1])-(z-a[1])*(b[0]-a[0]))/l
      const start=behind(x,z)
      if(back<=start)return seat(x,z,y)
      const ends=ease((x-134)/1.6)*(1-ease((x-150)/1.2))
      return seat(x,z,y+bank*ends*ease((back-start)/.2)*(1-ease((back-.3)/reach)))
    },
    // Facets short enough to hold the step behind the deep block
    fine:(x:number,z:number)=>Math.hypot(x-da,z-db)<3?20:8
  }
}
const near=30,range=230
export class EdgeStones{
  group=new T.Group()
  items:{matrix:T.Matrix4,kind:number,x:number,z:number,present:boolean,barriers:Barrier[]}[]=[]
  private pools:T.InstancedMesh[]=[]
  private last=[Infinity,Infinity]
  private material:T.Material
  constructor(site:CampusProps,material:T.Material){
    this.material=material
    const ground:Ground=site.plan.terrain
    for(const [i,[x,z,w,d]] of stones.entries()){
      const yaw=stoneYaw(i)
      // Level each block from the paving in front of it.
      const front=ground.at(...stoneFront(i))
      const height=stoneHeight(i)
      const matrix=new T.Matrix4().compose(new T.Vector3(x,front-bed,z),
        new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),stoneTurn(i)),new T.Vector3(w,height+bed,d))
      this.items.push({matrix,kind:i%4,x,z,present:true,barriers:site.physics.outdoor.box(x,z,w,d*.86,yaw,front-.2,height+.2,false)})
    }
  }
  async load(url='/assets/'+stonesAsset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    for(const far of ['','Far'])for(let k=0;k<4;k++){
      const source=(scene.getObjectByName('Stone'+k+far) as T.Mesh|undefined)?.geometry
      if(!source)throw Error('Missing stone '+k+far)
      const g=new T.BufferGeometry(),n=source.attributes.position.count
      for(const name of ['position','normal','uv'])g.setAttribute(name,source.attributes[name].clone())
      g.setIndex(source.index!.clone())
      g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3))
      g.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(STONE),1))
      const mesh=new T.InstancedMesh(g,this.material,this.items.length)
      mesh.name='Edge stone '+k+far;mesh.count=0;mesh.visible=false
      mesh.castShadow=mesh.receiveShadow=true
      this.pools.push(mesh);this.group.add(mesh)
    }
    this.last=[Infinity,Infinity]
  }
  // Take a block away for works or a collision. Nothing is left to trip on.
  set(id:number,present:boolean){
    const s=this.items[id]
    if(!s)return false
    s.present=present
    for(const b of s.barriers)b.top=present?s.matrix.elements[13]+s.matrix.elements[5]:-Infinity
    this.last=[Infinity,Infinity]
    return true
  }
  update(x:number,z:number){
    if(!this.pools.length||Math.hypot(x-this.last[0],z-this.last[1])<.75)return
    this.last=[x,z]
    for(const p of this.pools)p.count=0
    for(const [i,s] of this.items.entries()){
      const d=Math.hypot(s.x-x,s.z-z)
      if(!s.present||d>range)continue
      const p=this.pools[s.kind+(d<near?0:4)]
      p.setMatrixAt(p.count,s.matrix)
      p.setColorAt(p.count++,tones[i%tones.length])
    }
    for(const p of this.pools){
      p.visible=p.count>0
      if(!p.count)continue
      p.instanceMatrix.needsUpdate=true
      if(p.instanceColor)p.instanceColor.needsUpdate=true
      p.computeBoundingSphere()
    }
  }
}
const tones=[0xd6d3ca,0xc9c7c0,0xdcd8cd,0xcfccc6,0xd2cdc0].map(c=>new T.Color(c))

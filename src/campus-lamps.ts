import * as T from 'three'
import {fixtureInstances} from './fixture-surfaces.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PAINT,PLASTER,STEEL} from './mesh.ts'
import type {CampusProps} from './site.ts'

// Built by tools/campus-lamp.py. The single and twin shades stand beside the
// University of Waterloo letters in the January 2026 campus plan, figures 51
// and 81. The saucer is in photographs of the Physics lawn and the front of the
// library, where the same plan's figure 75 was taken. The compact head replaced
// a saucer by Physics between August 2023 and April 2025. Only its outline and
// height are known, from aerial shadows.
export type LampKind='Single'|'Twin'|'Saucer'|'Compact'
export type Lamp={x:number,y:number,z:number,yaw:number,kind:LampKind}
// Heights are above grade. Reach is how far the pool falls off to nothing.
const fixtures:Record<LampKind,{top:number,foot:number,lens:number,heads:number[],reach:number,strength:number}>={
  Single:{top:4.56,foot:.3,lens:4.38,heads:[0],reach:11.2,strength:.91},
  Twin:{top:5.65,foot:.3,lens:5.48,heads:[-.5,.5],reach:12.6,strength:.71},
  Saucer:{top:5.94,foot:.267,lens:5.71,heads:[0],reach:13.6,strength:.64},
  Compact:{top:6.68,foot:.3,lens:6.578,heads:[0],reach:14.6,strength:.6}
}
// Bases read from the city's spring 2026 10 cm orthophoto, to about 0.2 m.
// The white discs mark the saucers. At the two marked bases the disc hides
// the footing, so those are placed from the lean of the next lamp.
export const surveyed:[number,number,number,LampKind][]=[
  [56.4,67.1,1.52,'Twin'],[38.3,68.4,1.73,'Twin'],[20.05,65.7,1.57,'Twin'],[3,65.3,1.45,'Twin'],
  [-7.3,69.2,.463,'Saucer'],[5.2,-19.4,.463,'Saucer'],[-10.05,-37.45,.463,'Saucer'],
  [-2.95,-100.25,.463,'Saucer'],[10.9,-42.1,.463,'Saucer'], // hidden footings
  [-36.15,-58.3,2.06,'Compact'],
  // Lawn corner by the turned bike racks at Modern Languages. Square pier and
  // white disc in the orthophotos of 2023, 2025 and 2026, and the foot of the
  // pole in bike rack inventory 30, attachment 375, of November 2025.
  [-32.02,142.04,.463,'Saucer'],
  // Lawn corner and path east of Tatham Centre. Photograph of 21 April 2025
  // for the first, pier and shadow in the orthophoto for the rest.
  [85.88,118.78,-.933,'Single'],[94.29,111.49,-.88,'Single'],[105.41,126.03,-.94,'Single'],[112.11,134.69,-.94,'Single'],
  // Along the drive south of it, from the same piers and shadows. The second
  // stands 1.1 m south of its pier, clear of the mapped walk. The last is a
  // saucer whose disc hides the footing.
  [113.76,194.62,-.94,'Single'],[96.27,159.37,-.94,'Single'],[102.32,171.49,-.94,'Single'],[107.97,152.42,-.94,'Single'],[128.79,191.0,-.94,'Single'],[103.2,202.86,.463,'Saucer']
]

export function standLamp(site:CampusProps,x:number,y:number,z:number,yaw:number,kind:LampKind='Single'){
  const f=fixtures[kind]
  site.lamps.push({x,y,z,yaw,kind})
  // The footing is wider than the pole, so block each at its own height.
  site.physics.outdoor.circle(x,z,f.foot,y-.25,.51,false)
  site.physics.outdoor.circle(x,z,.066,y,f.top)
  for(const u of f.heads)
    site.gfx.air?.add(x+u*Math.cos(yaw),y+f.lens,z-u*Math.sin(yaw),f.reach,f.strength,true,f.lens)
}

const finish:Record<string,number>={'Powder coat':STEEL,'Cast concrete':PLASTER,'Painted metal':PAINT,Lens:175,Reflector:177}
// One draw per model. Each vertex keeps its finish for the campus shader.
export function lampGeometry(model:T.Object3D){
  const out:Record<string,number[]>={position:[],normal:[],color:[],uv:[],surface:[]},index:number[]=[]
  model.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const g=o.geometry as T.BufferGeometry,start=out.surface.length,kind=finish[(o.material as T.Material).name]
    if(kind===undefined)throw Error('Unknown lamp finish '+(o.material as T.Material).name)
    for(let i=0;i<g.attributes.position.count;i++){
      for(const name of ['position','normal','color'] as const){
        const a=g.attributes[name]
        out[name].push(a.getX(i),a.getY(i),a.getZ(i))
      }
      out.uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i))
      out.surface.push(kind)
    }
    for(const i of g.index!.array)index.push(start+i)
  })
  const g=new T.BufferGeometry()
  for(const [name,values] of Object.entries(out))g.setAttribute(name,name==='surface'?
    new T.Uint8BufferAttribute(values,1):new T.Float32BufferAttribute(values,name==='uv'?2:3))
  g.setIndex(index)
  return g
}

const near=38,far=236
export async function installLamps(scene:T.Scene,material:T.Material,lamps:Lamp[]){
  const asset=await new GLTFLoader().loadAsync('/assets/campus-lamp.glb')
  const sets=(Object.keys(fixtures) as LampKind[]).flatMap(kind=>{
    const group=lamps.filter(q=>q.kind===kind)
    if(!group.length)return []
    return [false,true].map(distant=>{
      const model=asset.scene.getObjectByName(kind+(distant?'_far':''))
      if(!model)throw Error('Missing campus lamp '+kind)
      const mesh=fixtureInstances(lampGeometry(model),material,group.length)
      mesh.name='Campus lamp '+kind+(distant?' far':'')
      mesh.castShadow=mesh.receiveShadow=true
      mesh.visible=false
      scene.add(mesh)
      return {mesh,distant,group}
    })
  })
  const place=new T.Matrix4()
  // Lamps dropped from the list stop drawing on the next update.
  return (x:number,z:number)=>{
    for(const {mesh,distant,group} of sets){
      let n=0
      for(const q of group){
        const d=Math.hypot(q.x-x,q.z-z)
        if(d>=far||(d>=near)!==distant||!lamps.includes(q))continue
        mesh.setMatrixAt(n++,place.makeRotationY(q.yaw).setPosition(q.x,q.y,q.z))
      }
      mesh.count=n
      mesh.visible=n>0
      if(n){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()}
    }
  }
}

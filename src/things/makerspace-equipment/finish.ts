import {BufferAttribute,DataTexture,LinearFilter,LinearMipmapLinearFilter,Mesh,MeshStandardMaterial,SRGBColorSpace,type Object3D} from 'three'
import {describe} from '../material-library/catalog.ts'

// Keep the four material islands independent down to a single texel each.
function bake(){
  const recipes=['plastics','metals','wood','plastics'].map(describe)
  const mips=[0,1,2].map(()=>[] as {data:Uint8Array,width:number,height:number}[])
  for(let side=512;side>=1;side/=2){
    const [base,normal,packed]=mips.map(levels=>{
      const data=new Uint8Array(side*side*4)
      levels.push({data,width:side,height:side})
      return data
    })
    const cell=Math.max(1,side/2),edge=cell/64
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const island=Math.floor(x/cell)+2*Math.floor(y/cell),recipe=recipes[island]
      const sample=(n:number)=>Math.max(edge,Math.min(cell-edge,n%cell+.5))/cell
      const u=sample(x),v=sample(y),k=(y*side+x)*4
      const grain=island===2?Math.sin(v*125+3*Math.sin(v*30+u*4)+.3*Math.sin(33*u)):
        island===1?Math.sin(v*684+u*.2):Math.sin(u*97)*Math.sin(v*113)
      const value=grain*Math.min(1,side/(island===1?512:96))
      const tone=side===1?255:Math.round(249+(island===2?6:3)*value)
      base.set([tone,tone,tone,255],k)
      normal.set([128,128+Math.round(value*recipe.scale*25),255,255],k)
      const rough=island===3?.82:island===2?.58:island===0?.42:recipe.roughness
      packed.set([255,Math.round(255*(side===1?.55:rough+.015*value)),side===1?0:recipe.metalness*255,255],k)
    }
  }
  const maps=mips.map((levels,i)=>{
    const map=new DataTexture(levels[0].data,512,512)
    map.mipmaps=levels;map.generateMipmaps=false
    map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter
    if(!i)map.colorSpace=SRGBColorSpace
    map.needsUpdate=true
    return map
  })
  return {maps,users:0,bytes:mips.flat().reduce((n,m)=>n+m.data.byteLength,0)}
}
let cache:ReturnType<typeof bake>|undefined
export const allocation=()=>cache?.bytes??0
export function finish(scene:Object3D){
  const active=cache??=bake(),[base,normal,packed]=active.maps
  active.users++
  const materials=new Set<MeshStandardMaterial>()
  scene.traverse(mesh=>{
    if(!(mesh instanceof Mesh)||!(mesh.material instanceof MeshStandardMaterial)||mesh.material.transparent)return
    const {position:p,color:c,normal:n}=mesh.geometry.attributes
    if(!p||!c||!n)return
    const uv=new Float32Array(p.count*2)
    for(let i=0;i<p.count;i++){
      const r=c.getX(i),g=c.getY(i),b=c.getZ(i)
      const island=r>.43&&g>.24&&b<.25?2:r>.46&&r<.64&&b>=r&&g>=r?1:Math.max(r,g,b)<.022?3:0
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const a=Math.abs(n.getX(i))>.7?z:x,h=Math.abs(n.getY(i))>.7?z:y
      uv[i*2]=.25+(island%2)*.5+.2*a
      uv[i*2+1]=.25+Math.floor(island/2)*.5+.18*(h-.85)
    }
    mesh.geometry.setAttribute('uv',new BufferAttribute(uv,2))
    const m=mesh.material
    materials.add(m)
    m.map=base;m.normalMap=normal;m.roughnessMap=m.metalnessMap=m.aoMap=packed
    m.roughness=m.metalness=1;m.needsUpdate=true
  })
  let released=false
  return ()=>{
    if(released)return
    released=true
    // loadLevel owns everything still attached to each material on release.
    for(const m of materials)m.map=m.normalMap=m.roughnessMap=m.metalnessMap=m.aoMap=null
    if(!--active.users){for(const map of active.maps)map.dispose();cache=undefined}
  }
}

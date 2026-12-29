import {aperture} from './portal.ts'
import {DoubleSide,Mesh,MeshStandardMaterial,Raycaster,Vector3,Group,MeshDepthMaterial,RGBADepthPacking} from 'three'
import {loadLevel} from '../asset-pipeline/index.ts'
import type {Furniture,Vec} from '../furniture-asset-contract/index.ts'
import {bind} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {decorate} from './weave.ts'
import {dimensions,fitOpening,pair,operation,fixed,type Opening,type Treatment} from './opening.ts'

export function hole(u:number,v:number){
 const x=u/12-Math.floor(u/12)-.5,y=v/12-Math.floor(v/12)-.5
 return x*x+y*y<.55/Math.PI
}
const lace='if(length(fract(vCloth*1000./12.)-.5)<.418414) discard;'
function special(mesh:Mesh<Mesh['geometry'],MeshStandardMaterial>,k:Treatment,diagonal:boolean){
 const m=mesh.material
 if(k==='lace')mesh.customDepthMaterial=new MeshDepthMaterial({depthPacking:RGBADepthPacking,side:DoubleSide})
 for(const material of [m,mesh.customDepthMaterial]){
  if(!material)continue
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey
  material.customProgramCacheKey=()=>key.call(material)+k+diagonal
  material.onBeforeCompile=(s,r)=>{
   compile.call(material,s,r)
   const prefix='varying vec2 vCloth;\n'
   s.vertexShader=prefix+s.vertexShader.replace('void main() {','void main() { vCloth=uv;')
   s.fragmentShader=prefix+s.fragmentShader.replace('void main() {','void main() { '+(k==='lace'?lace:''))
   if(k==='flag')s.fragmentShader=s.fragmentShader.replace('Finish ml=mlSample',
    'diffuseColor.rgb=mix(vec3(.48,.028,.014),vec3(.91,.8,.59),'+(diagonal?'step(.5,vCloth.x/1.5+vCloth.y/.9-.5)':'step(.15, .3-abs(vCloth.y-.45))')+');\n Finish ml=mlSample')
  }
 }
}
export function deform(mesh:Mesh,k:Treatment,w:number,h:number){
 const g=mesh.geometry,p=g.attributes.position,uv=g.attributes.uv,rest=p.clone()
 return (f:number)=>{
  const {track,count,angle,drop}=dimensions(k,w,h,f)
  const a=(90-angle)*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  for(let i=0;i<p.count;i++){
   let x=1000*rest.getX(i),y=1000*rest.getY(i),z=1000*rest.getZ(i)
   if(pair(k)){
    const side=Math.sign(x),run=125+w*f/2+10*Math.max(0,20*f-19)
    const t=uv.getX(i)*1000/track
    x=side*(track/2-run*t)
    z=z*Math.sqrt((track**2-run**2)/(track**2-125**2))+side*4*t
   }else if(k==='roller'&&y<1){
    const hem=Math.abs(z)>1
    y=hem?y+h-drop:-drop*Math.round(-y/h)
    if(!hem)uv.setY(i,(h-y-drop)/1000)
   }else if(k==='vertical'||k==='venetian'){
    const vertical=k==='vertical',pitch=vertical?80:20
    const coord=vertical?x:y+h/2
    const mid=(Math.round(coord/pitch+(count-1)/2)-(count-1)/2)*pitch
    const next=mid+(coord-mid)*c+z*s
    z=z*c-(coord-mid)*s
    if(vertical)x=next
    else y=next-h/2
   }
   p.setXYZ(i,x/1000,y/1000,z/1000)
  }
  p.needsUpdate=uv.needsUpdate=true
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 }
}
export type Sight={from:Vec,to:Vec}
export function windows(api:Furniture,open:()=>Materials,signal:AbortSignal,
 saved=new Map<string,{pattern:number,revision:number,receipt:string,fraction?:number,endpoint?:number}>(),checkpoint=()=>{}){
 const live=new Map<string,View>(),pending=new Map<string,AbortController>()
 type View=Awaited<ReturnType<typeof mount>>
 async function mount(o:Opening,parent:Group,f:number,pattern=0,after?:()=>Promise<void>){
  const {id,kind:k,width:w,height:h}=o
  const prior=o.persistent?saved.get(id):undefined
  f=prior?.fraction??f
  pattern=prior?.pattern??pattern
  const proposal=fitOpening(api,o)
  if(!proposal||!id||fixed(k)&&f!==0)throw Error('Unapproved covering')
  dimensions(k,w,h,f)
  pending.get(id)?.abort()
  const ctrl=new AbortController()
  pending.set(id,ctrl)
  const stop=AbortSignal.any([signal,ctrl.signal])
  const cleanup:(()=>void)[]=[]
  let dead=false
  function dispose(){
   if(dead)return
   dead=true
   for(const release of cleanup.reverse())release()
  }
  try{
   const library=open();cleanup.push(library.release)
   await library.ready;stop.throwIfAborted()
   const level=await loadLevel(proposal.def.asset,'stock',0,stop)
   cleanup.push(level.release);stop.throwIfAborted()
   const rail=level.parts.get('rail') as Mesh<Mesh['geometry'],MeshStandardMaterial>
   const field=level.parts.get('field') as typeof rail
   rail.material.color.set('#C1C5C8')
   rail.castShadow=rail.receiveShadow=field.castShadow=field.receiveShadow=true
   field.material.side=DoubleSide
   cleanup.push(bind(rail,{owner:id,part:'rail',family:'metals',roughness:.33,wear:'clean'},library).release)
   const plastic=k==='vertical',metal=k==='foil'||k==='venetian'
   const binding=pair(k)&&k!=='lace'||k==='roller'?
    decorate(field,library,id,pattern,[pair(k)?w+250:w,0,h+(pair(k)?80:0)],15,[0,0],'clean'):
    bind(field,{owner:id,part:'field',family:plastic?'plastics':metal?'metals':'fabric',wear:'clean',
     roughness:plastic?.41:metal?k==='foil'?.28:.33:.89},library)
   cleanup.push(binding.release)
   if(k==='lace'||k==='flag'){
    field.material.color.set('#EFE6D2');special(field,k,pattern%2===1)
    cleanup.push(()=>field.customDepthMaterial?.dispose())
   }else if(metal||plastic)field.material.color.set(k==='foil'?'#BEC2C6':'#D6D0C2')
   const exposure={value:0},wetness={value:0}
   for(const mesh of [rail,field]){
    const m=mesh.material,compile=m.onBeforeCompile,key=m.customProgramCacheKey
    m.customProgramCacheKey=()=>key.call(m)+'-sheltered'
    m.onBeforeCompile=(s,r)=>{
     compile.call(m,s,r)
     s.uniforms.coverExposure=exposure
     s.uniforms.coverWetness=wetness
     s.fragmentShader='uniform float coverExposure,coverWetness;\n'+s.fragmentShader.replaceAll('mlWeather.x','coverExposure').replaceAll('mlWeather.y','coverWetness')
    }
   }
   const root=level.scene
   root.position.set(0,h/2000,proposal.depth/1000)
   const pose=deform(field,k,w,h)
   pose(f)
   let revision=prior?.revision??1
   const motion=operation(k,f,(next,receipt)=>{
    pose(next);revision++
    if(o.persistent){
     saved.set(id,{pattern,revision,receipt,fraction:next,endpoint:o.endpoint?.()??next})
     checkpoint()
    }
    o.changed?.(next,receipt,revision)
   },prior?.receipt)
   cleanup.push(motion.withdraw)
   if(o.singleAperture)for(const mesh of [rail,field])cleanup.push(aperture(mesh,parent,w/1000,h/1000))
   function sample(ray:Sight){
    if(dead)return
    const from=new Vector3(...ray.from),dir=new Vector3(...ray.to).sub(from),distance=dir.length()
    root.updateWorldMatrix(true,true)
    const hits=new Raycaster(from,dir.normalize(),0,distance).intersectObjects([rail,field],false)
    let diffuse=1
    for(const hit of hits){
     if(!hit.object.visible)continue
     if(hit.object===field&&k==='lace'&&hit.uv&&hole(hit.uv.x*1000,hit.uv.y*1000))continue
     diffuse*=hit.object===field&&k==='flag'?.12:0
    }
    return {direct:diffuse===1?1:0,diffuse}
   }
   if(after)await after()
   stop.throwIfAborted()
   if(fitOpening(api,o)?.depth!==proposal.depth)throw Error('Mount lost')
   const old=live.get(id)
   const view={motion,sample,dispose,root,field,rail,revision:()=>revision,
    damage(part:'rail'|'field',cp:number){
     if(dead||cp!==0)return
     motion.withdraw();field.visible=false
     if(part==='rail')rail.visible=false
     revision++
    },weather(pane:boolean,exposed:boolean,wet=0){
     if(!Number.isFinite(wet)||wet<0||wet>1)throw Error('Invalid coating')
     wetness.value=wet
     exposure.value=!pane&&exposed?1:0
    }}
   parent.add(root);live.set(id,view);old?.dispose()
   return view
  }catch(e){dispose();throw e}
  finally{if(pending.get(id)===ctrl)pending.delete(id)}
 }
 function release(id:string){
  pending.get(id)?.abort();live.get(id)?.dispose();live.delete(id)
 }
 return {mount,release,sample:(id:string,ray:Sight)=>live.get(id)?.sample(ray),
  clear(){for(const id of [...pending.keys(),...live.keys()])release(id)},size:()=>live.size}
}

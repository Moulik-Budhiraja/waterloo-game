import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {chart} from '../material-library/index.ts'

// Freeze a room at a joint sample. Bake rest coordinates before world transforms.
// Only closed opaque solids are eligible for back-face rejection.
export function batch(pieces:T.Group[],eye:T.Vector3,planes:T.Plane[]=[]){
 const groups=new Map<string,{mesh:T.Mesh,positions:number[],normals:number[],colours:number[],rest:number[]}>()
 for(const piece of pieces){
   piece.updateMatrixWorld(true)
   piece.traverseVisible(obj=>{
     if(!(obj instanceof T.Mesh)||obj instanceof Reflector)return
     const g=obj.geometry as T.BufferGeometry
     const key=obj.name.includes('linen')?'fabric':obj.name.includes('rail')?'metal':'wood'
     if(!groups.has(key))groups.set(key,{mesh:obj,positions:[],normals:[],colours:[],rest:[]})
     const out=groups.get(key)!,{position,normal,color}=g.attributes
     const frame=chart(g,obj.getWorldScale(new T.Vector3()))!
     const u=new T.Vector3(...frame.u),v=new T.Vector3(...frame.v),o=new T.Vector3(...frame.origin)
     const points=Array.from({length:position.count},(_,i)=>new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(obj.matrixWorld))
     const ab=new T.Vector3(),ac=new T.Vector3(),toEye=new T.Vector3(),tmp=new T.Vector3()
     for(let j=0;j<(g.index?.count??position.count);j+=3){
       const ids=[0,1,2].map(k=>g.index?.getX(j+k)??j+k)
       const [a,b,c]=ids.map(i=>points[i])
       if(ab.subVectors(b,a).cross(ac.subVectors(c,a)).dot(toEye.subVectors(eye,a))<=0)continue
       if(planes.some(p=>ids.every(i=>p.distanceToPoint(points[i])<-.00001)))continue
       for(const i of ids){
         out.positions.push(...points[i].toArray())
         out.normals.push(...tmp.fromBufferAttribute(normal,i).transformDirection(obj.matrixWorld).toArray())
         out.colours.push(color.getX(i),color.getY(i),color.getZ(i),color.getW(i))
         tmp.fromBufferAttribute(position,i).sub(o)
         out.rest.push(tmp.dot(u),tmp.dot(v))
       }
     }
   })
 }
 const group=new T.Group()
 for(const {mesh,positions,normals,colours,rest} of groups.values()){
   if(!positions.length)continue
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colours,4))
   g.setAttribute('bedRest',new T.Float32BufferAttribute(rest,2))
   const source=mesh.material as T.Material,m=source.clone()
   m.customProgramCacheKey=()=>source.customProgramCacheKey()+'-bed-rest'
   m.onBeforeCompile=(s,r)=>{
     source.onBeforeCompile(s,r)
     s.vertexShader='attribute vec2 bedRest;\n'+s.vertexShader.replace(/mlRest=vec3\(dot\(coord,mlGrain\).*?;/,'mlRest=vec3(bedRest,0.);')
   }
   const model=new T.Mesh(g,m)
   model.frustumCulled=false;group.add(model)
 }
 return group
}
function dispose(group:T.Group){
 for(const mesh of group.children)if(mesh instanceof T.Mesh){mesh.geometry.dispose();mesh.material.dispose()}
}

export function mirrors(){
 const shared=new Reflector(new T.PlaneGeometry(.29,1.37),{textureWidth:1024,textureHeight:1024,multisample:0,color:0xf0f0f0,clipBias:-.001})
 const target=shared.getRenderTarget()
 target.texture.type=T.UnsignedByteType
 target.texture.generateMipmaps=false
 target.depthTexture=new T.DepthTexture(1024,1024,T.FloatType)
 const material=shared.material as T.ShaderMaterial
 function build(scene:T.Scene,pieces:T.Group[],panes:T.Matrix4[],camera:T.PerspectiveCamera){
   const main=batch(pieces,camera.position)
   scene.add(main)
   const clear=[()=>{scene.remove(main);dispose(main)}]
   for(const matrix of panes){
     const centre=new T.Vector3().setFromMatrixPosition(matrix),normal=new T.Vector3(0,0,1).transformDirection(matrix)
     const plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,centre)
     const eye=camera.position.clone().addScaledVector(normal,-2*plane.distanceToPoint(camera.position))
     const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new T.Vector3(x*.145,y*.685,0).applyMatrix4(matrix))
     const clip=corners.map((a,i)=>{
       const p=new T.Plane().setFromCoplanarPoints(eye,a,corners[(i+1)%4])
       return p.distanceToPoint(centre)<0?p.negate():p
     })
     const reflected=scene.clone(false)
     for(const child of scene.children)if(child instanceof T.Light)reflected.add(child.clone())
     const stock=batch(pieces,eye,[plane,...clip]);reflected.add(stock)
     // A separate material per pane forces a fresh matrix upload after each reflection.
     const m=new T.ShaderMaterial({uniforms:material.uniforms,vertexShader:material.vertexShader,fragmentShader:material.fragmentShader})
     const pane=new T.Mesh(shared.geometry,m)
     pane.applyMatrix4(matrix);pane.frustumCulled=false
     pane.onBeforeRender=(renderer,_,cam,geom,mat,group)=>{
       shared.matrixWorld.copy(pane.matrixWorld)
       shared.onBeforeRender(renderer,reflected,cam,geom,mat,group)
     }
     scene.add(pane)
     clear.push(()=>{scene.remove(pane);m.dispose();dispose(stock)})
   }
   return ()=>clear.forEach(f=>f())
 }
 return {target,build,dispose(){shared.geometry.dispose();shared.dispose()}}
}

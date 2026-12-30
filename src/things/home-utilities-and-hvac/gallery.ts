import {Box3,HemisphereLight,DirectionalLight,Scene,PerspectiveCamera,Vector3,Mesh,type WebGLRenderer,type Group} from 'three'
import {loadLevel} from '../asset-pipeline/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {recipe,display,tankDisplay} from './equipment.ts'
import {stock} from './panel.ts'
import {family} from './index.ts'
import {finish,appearance} from './finish.ts'
import {page} from './pages.ts'

const forms=['furnace','duct','grille','boiler','radiator','strip','cooler','thermostat','panel','electric-tank','gas-tank','sump'] as const
export async function gallery(api:Furniture,signal:AbortSignal){
  const scene=new Scene(),camera=new PerspectiveCamera(65,16/9,.005,300)
  const sun=new DirectionalLight(0xfff3de,2)
  sun.position.set(3,5,4)
  scene.add(new HemisphereLight(0xffffff,0xaca9a0,1.6),sun)
  const leases=new Map<string,Awaited<ReturnType<typeof loadLevel>>>()
  const pages:ReturnType<typeof page>[]=[]
  function clear(){while(pages.length)pages.pop()!.release()}
  function release(){clear();leases.forEach(l=>l.release());leases.clear()}
  try{
    for(const model of forms){
      const files=await (await fetch('/assets/things/'+family+'/'+model+'/files.json',{signal})).json()
      const asset=model==='panel'?stock(api,files).definition.asset:recipe(model,files).asset
      for(let i=0;i<3;i++)leases.set(model+i,await loadLevel(asset,'clean',i,signal))
    }
    function bake(items:{slot:number,index:number,level:number,style:{finish:number,wear:number}}[]){
      const copies:Group[]=[]
      try{
        for(const {slot,index,level,style} of items){
          const o=leases.get(forms[index]+level)!.scene.clone()
          o.traverse(m=>{
            if(m instanceof Mesh){m.geometry=m.geometry.clone();m.material=m.material.clone()}
          })
          copies.push(o);finish(o,String(slot),style)
          const face=o.getObjectByName('part__mount__coat__l0')
          if(face instanceof Mesh){
            if(forms[index]==='thermostat')display(face)(20,21,true,true)
            if(forms[index].endsWith('-tank'))tankDisplay(face)(150,false)
          }
          if(slot>=0)o.position.set(-30+4*(slot%16),0,-4*Math.floor(slot/16))
        }
        const b=page(copies)
        pages.push(b);scene.add(b.mesh)
        return b.mesh
      }finally{
        for(const o of copies)o.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();m.material.dispose()}})
      }
    }
    function pair(r:WebGLRenderer,index:number,f:number,w:number){
      clear()
      const mesh=bake([{slot:-1,index,level:0,style:{finish:f,wear:w}}])
      const box=new Box3().setFromObject(mesh),centre=box.getCenter(new Vector3()),size=box.getSize(new Vector3())
      const length=Math.max(size.y,size.x*.65,size.z*1.2)
      return [1.24,2.7].map(d=>{
        camera.position.copy(centre).addScaledVector(new Vector3(.32,index===11?1.5:.31,1),d*length)
        camera.lookAt(centre);r.render(scene,camera)
        return r.domElement.toDataURL().split(',')[1]
      })
    }
    function stress(){
      clear()
      let slot=0
      for(const [level,count] of [32,96,384].entries()){
        const mesh=bake(Array.from({length:count},()=>{
          const i=slot++
          return {slot:i,index:i%forms.length,level,style:appearance('stress/'+i)}
        }))
        mesh.frustumCulled=false
      }
    }
    return {release,pair,stress,count:()=>leases.size+pages.length,render(r:WebGLRenderer,wide:boolean){
      camera.position.set(...(wide?[2.8,2.55,5.8]:[0,2.4,3]) as [number,number,number])
      camera.fov=wide?65:68;camera.updateProjectionMatrix();camera.lookAt(0,1,.6);r.render(scene,camera)
    }}
  }catch(e){release();throw e}
}

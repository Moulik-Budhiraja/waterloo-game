import * as T from 'three'
import {line,type Destination} from './hud.ts'
import {mapAreas,type Campus} from './data.ts'
import type {Ground} from './height.ts'
import {diamonds} from './park-plan.ts'
import {Batch} from './mesh.ts'
import {lerp,random,smooth} from './geo.ts'

// The aerial pass has a separate draw budget. Only the two ends of a trip
// need full terrain tiles, interiors, characters and street furniture.
export class Aerial {
  scene=new T.Scene()
  sky=new T.HemisphereLight(0xeaf0ff,0x828e90)
  sun=new T.DirectionalLight(0xfff3dc)
  constructor(data:Campus,ground:Ground,mobile:boolean){
    const size=3800,c=document.createElement('canvas')
    c.width=c.height=mobile?2048:4096
    const g=c.getContext('2d',{alpha:false})!
    g.fillStyle='#84905d';g.fillRect(0,0,c.width,c.width)
    g.translate(c.width/2,c.width/2);g.scale(c.width/size,c.width/size)
    g.lineJoin=g.lineCap='round'
    const colors:Record<string,string>={grass:'#879955',wood:'#536e48',pitch:'#77915b',parking:'#807f7d',water:'#44717b',garden:'#6a8247'}
    for(const area of mapAreas(data)){
      if(!colors[area.type])continue
      line(g,area.p,true);g.fillStyle=colors[area.type];g.fill()
    }
    for(const {skin} of diamonds){
      line(g,skin,true);g.fillStyle='#d6c3a6';g.fill()
    }
    for(const street of data.streets){
      if(street.sky||['fence','hedge','retaining_wall'].includes(street.type))continue
      line(g,street.p)
      g.lineWidth=street.w
      g.strokeStyle=street.type==='stream'?'#53797b':street.type==='road'?'#67686b':
        ['rail','service','aisle','driveway'].includes(street.type)?'#888887':'#bfb9ac'
      g.stroke()
      if(street.type==='road'&&street.w>=7){
        g.lineWidth=.27;g.strokeStyle='#d1b688';g.stroke()
      }
    }
    const rnd=random(312),blocks=new Batch()
    // Small tonal changes break up large continuous lawns and roofs.
    const grain=document.createElement('canvas')
    grain.width=grain.height=256
    const noise=grain.getContext('2d')!,pixels=noise.createImageData(256,256)
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data.fill(rnd()*255,i,i+3)
      pixels.data[i+3]=22
    }
    noise.putImageData(pixels,0,0)
    g.fillStyle=g.createPattern(grain,'repeat')!
    g.fillRect(-size/2,-size/2,size,size)
    g.fillStyle='#16243650'
    for(const b of data.blocks){
      const y=b.base+b.h
      blocks.slab(b.p,y,b.h<10?0x716962:rnd()>.6?0xaca9a3:0x888582,0,b.holes)
      for(const ring of [b.p,...(b.holes||[])]){
        for(let i=0;i<ring.length;i++){
          const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
          if(b.h>10){
            const len=Math.hypot(u-x,v-z)
            if(len>2){
              const dx=(v-z)*.32/len,dz=(x-u)*.32/len
              blocks.quad([x+dx,y+.12,z+dz],[u+dx,y+.12,v+dz],[u-dx,y+.12,v-dz],[x-dx,y+.12,z-dz],0xcccbc4)
            }
          }
          blocks.quad([x,b.base-1,z],[u,b.base-1,v],[u,y,v],[x,y,z],b.h<12?0x906e5a:0xb1a797)
        }
      }
      g.save();g.translate(-b.h*.39,b.h*.23);line(g,b.p,true);g.fill();g.restore()
    }
    const trees=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshLambertMaterial({flatShading:true}),data.trees.length)
    const matrix=new T.Matrix4(),scale=new T.Vector3()
    for(const [i,[x,z,h]] of data.trees.entries()){
      const r=h*(.24+.15*rnd())
      trees.setMatrixAt(i,matrix.makeRotationY(6.28*rnd()).scale(scale.set(r,h*.38,r)).setPosition(x,ground.at(x,z)+h*.63,z))
      trees.setColorAt(i,new T.Color(rnd()>.45?0x537540:0x627e46).multiplyScalar(.74+.5*rnd()))
      g.beginPath();g.arc(x-h*.29,z+h*.18,r,0,2*Math.PI);g.fill()
    }
    const geo=new T.PlaneGeometry(size,size,240,240).rotateX(-Math.PI/2)
    const a=geo.attributes.position
    for(let i=0;i<a.count;i++)a.setY(i,ground.at(a.getX(i),a.getZ(i)))
    geo.computeVertexNormals()
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace
    this.sun.position.set(35,55,-24)
    this.scene.background=new T.Color(0x8c997e)
    this.scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({map})),trees,
      blocks.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),false),this.sky,this.sun)
  }
  async fly(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,from:{x:number,y:number,z:number,yaw:number},
    to:Destination,night:number,interior:boolean,draw:()=>void,arrive:()=>Promise<void>){
    const turn=to.yaw-from.yaw,delta=Math.atan2(Math.sin(turn),Math.cos(turn))
    const distance=Math.hypot(to.x-from.x,to.z-from.z)
    const height=Math.min(486,225+distance*.24)
    this.sky.intensity=2.08-night*1.55;this.sun.intensity=2.23-night*2.08
    this.scene.fog=new T.FogExp2(night>.6?0x1d2a43:0xc4d7e3,.00091)
    const mist=(v:number)=>document.body.style.setProperty('--mist',String(v))
    const vertical=async(up:boolean,x:number,z:number,yaw:number)=>{
      const position=camera.position.clone(),rotation=camera.quaternion.clone()
      const overhead=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,yaw,0,'YXZ'))
      const stops=[position,new T.Vector3(x,position.y+17,z),new T.Vector3(x,position.y+72,z),new T.Vector3(x,height,z)]
      const cycle=[0,1,2]
      for(const i of up?cycle:cycle.reverse()){
        await animate([340,295,335][i],t=>{
          const k=up?t:1-t
          camera.position.lerpVectors(stops[i],stops[i+1],k)
          camera.quaternion.slerpQuaternions(rotation,overhead,i?1:k)
          if(i===2&&k>=.34)renderer.render(this.scene,camera)
          else draw()
          // Conceal the change of detail only while passing through cloud.
          const indoors=up&&interior
          mist(i===2?(indoors?1:smooth(.07,.34,k))*(1-smooth(.34,.72,k)):indoors?smooth(0,.65,i+k):0)
        })
        if(up||i)await hold(i===2?290:215)
      }
    }
    document.body.style.setProperty('--haze',new T.Color(0xcfdaea).lerp(new T.Color(0x19253e),night).getStyle())
    document.body.classList.add('flying')
    try{
      await vertical(true,from.x,from.z,from.yaw)
      await animate(1050+Math.min(1100,distance*.64),t=>{
        camera.position.set(lerp(from.x,to.x,t),height,lerp(from.z,to.z,t))
        camera.rotation.set(-Math.PI/2,from.yaw+delta*t,0,'YXZ')
        renderer.render(this.scene,camera)

      })
      await hold(290)
      await arrive()
      await vertical(false,to.x,to.z,to.yaw)
    }finally{
      document.body.classList.remove('flying')
      document.body.style.removeProperty('--mist')
      document.body.style.removeProperty('--haze')
    }
  }
}
const hold=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms))
async function animate(ms:number,draw:(t:number)=>void){
  const frame=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve))
  const start=await frame()
  for(;;){
    const t=Math.min(1,((await frame())-start)/ms)
    draw(smooth(0,1,t))
    if(t===1)return
  }
}

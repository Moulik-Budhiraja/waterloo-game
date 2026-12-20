import {roles} from './things/surface-weather-layer/shader.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {local,random,type Pt} from './geo.ts'
import {Batch,PAINT,STEEL,WATER,tint,type V} from './mesh.ts'
import {spray} from './park-plan.ts'
import {splashHours} from './park-season.ts'
import {charcoal,fixture} from './park-kit.ts'
import {sculpt} from './park-play.ts'
import type {CampusProps} from './site.ts'
const pi=Math.PI,teal=0x4cb4be,orange=0xe27627,red=0xe94130
const sails:V[]=[[683.21,3.17,479.32],[681.55,4.54,474.98],[687.19,3.52,472.3],[690.75,4.96,478.12]]
export const splashButton:Pt=[696.42,479.85]
type Jet={p:V,v:V}

function shade(site:CampusProps,y:number){
  for(const [x,h,z] of sails){
    site.physics.outdoor.circle(x,z,.093,y-.15,h+.35)
    site.add(x,z,m=>{
      m.tube([x,y-.2,z],[x+(x-685)*.073,y+h+.248,z+(z-476)*.079],.096,.098,charcoal,10,STEEL)
      m.post(x,y-.094,z,.18,.168,charcoal)
    })
  }
  site.add(685,477,m=>{
    // A tensioned saddle with two low corners, two tall corners and
    // scalloped edges pulled toward the centre of the membrane.
    const panel=(u:number,v:number):V=>{
      const weights=[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v]
      const vertex=(i:number)=>sails.reduce((sum,p,j)=>sum+weights[j]*p[i],0)
      const c=1-.064*Math.sin(pi*u)-.052*Math.sin(pi*v)
      return [685+(vertex(0)-685)*c*1.069,y+vertex(1)-.128*Math.sin(pi*u)*Math.sin(pi*v),476+(vertex(2)-476)*c*1.073]
    }
    const n=8
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const a=panel(i/n,j/n),b=panel((i+1)/n,j/n),c=panel((i+1)/n,(j+1)/n),d=panel(i/n,(j+1)/n)
      m.quad(a,b,c,d,0xeee8d9)
      m.quad(d,c,b,a,0xc8c7bd)
      if(i===0)m.tube(a,d,.025,.025,0xe8e2d8,5)
      if(j===0)m.tube(a,b,.025,.025,0xe8e2d8,5)
      if(i===n-1)m.tube(b,c,.025,.025,0xe8e2d8,5)
      if(j===n-1)m.tube(d,c,.025,.025,0xe8e2d8,5)
    }
  })
}

function island(m:Batch,x:number,z:number,len:number,w:number,a:number){
  const p=(angle:number,f:number):V=>{
    const shape=Math.cos(angle*2)
    const [u,v]=local(x,z,a,len*Math.cos(angle)*f,w*(1+.26*shape)*Math.sin(angle)*f)
    return [u,.042+.163*(1-f*f),v]
  }
  for(let i=0;i<32;i++){
    for(let j=0;j<3;j++){
      const angle=pi*i/16,next=pi*(i+1)/16
      const col=tint(0x5d9639,.944+.034*(i%3))
      if(j===0)m.tri(p(angle,0),p(next,1/3),p(angle,1/3),col)
      else m.quad(p(angle,j/3),p(next,j/3),p(next,(j+1)/3),p(angle,(j+1)/3),col)
    }
  }
}

function waterTables(site:CampusProps,paths:Jet[],base:number){
  // The orange troughs drain from one to the next. Three low stone bubblers
  // nearby are fed by the same timed water cycle.
  const x=679.41,z=477.13,yaw=.41
  fixture(site,[x,z],yaw,m=>{
    m.post(0,-.009,0,1.482,.064,charcoal)
    for(const [i,[u,h,w]] of [[-.388,1.398,.944],[.454,.911,1.314],[-.37,.496,1.032]].entries()){
      m.tube([0,h-.33,0],[u,h-.076,0],.043,.043,charcoal)
      const edge=(v:number,r:number):V=>[u+v*w,h+.039*v*v+.09*r*r+v*(i===1?.083:-.091),.31*r]
      for(let j=0;j<8;j++){
        const a=j*.25-1
        const left=edge(-.5,a),right=edge(.5,a),L=edge(-.5,a+.25),R=edge(.5,a+.25)
        m.quad(L,R,right,left,orange,PAINT)
        m.quad(left,right,R,L,0xef6d1c)
        if(j===0||j===7)m.tube(j?L:left,j?R:right,.019,.018,orange)
      }
      const px=u+(i===1?-1:1)*.5*w
      m.post(px,h-.059,0,.091,.046,teal,9)
    }
  })
  for(const [u,h] of [[.083,1.374],[-.203,.896],[.152,.437]]){
    const p=local(x,z,yaw,u,0)
    paths.push({p:[p[0],h,p[1]],v:[-.07,.14,0]})
  }
  site.physics.outdoor.box(x,z,1.983,.601,yaw,base-.14,1.656)
  for(const [x,z] of [[681.117,477.401],[684.423,474.68],[690.474,474.071]]){
    fixture(site,[x,z],.36,m=>{
      sculpt(m,[0,.048,0],[.42,.236,.317],0x847e77)
      m.post(0,.237,0,.058,.051,0x443d38)
    })
    site.physics.outdoor.circle(x,z,.364,base-.12,.417)
    for(let i=0;i<5;i++){
      const a=2*pi*i/5
      paths.push({p:[x,.296,z],v:[.936*Math.cos(a),2.06,.936*Math.sin(a)]})
    }
  }
  const spray:Pt=[679.917,479.693]
  fixture(site,spray,0,m=>{
    m.post(0,.014,0,.557,.069,teal)
    sculpt(m,[0,.632,0],[.274,.271,.274],orange,PAINT,12)
  })
  site.physics.outdoor.circle(...spray,.231,base-.12,.97)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    paths.push({p:[spray[0],.861,spray[1]],v:[1.497*Math.cos(a),1.386,1.497*Math.sin(a)]})
  }
}

function jets(site:CampusProps,paths:Jet[],base:number){
  const count=23,drop=new T.SphereGeometry(.027,5,4)
  const water=new T.MeshPhongMaterial({color:0xafdff1,emissive:0x274d62,specular:0xffffff,shininess:144,transparent:true,opacity:.794,depthWrite:false})
  roles.set(water,'ignore')
  const droplets=new T.InstancedMesh(drop,water,paths.length*count)
  droplets.name='Waterloo Park spray'
  droplets.frustumCulled=false
  droplets.visible=false
  droplets.position.set(687,base,478)
  droplets.instanceMatrix.setUsage(T.DynamicDrawUsage)
  site.group.add(droplets)
  const frame=new T.Object3D()
  let phase=0,on=0
  const [x,z]=splashButton
  site.interact(x+.715,base,z+.42,words('park-splash.action.start-the-water-jets'),()=>{on=23},2.55)
  site.animate((dt,p)=>{
    on=Math.max(0,on-dt)
    droplets.visible=Math.hypot(p.x-687,p.z-478)<93&&(on>0||splashHours(site.gfx.air?.localDate))
    if(!droplets.visible)return
    phase+=dt
    let total=0
    for(const [i,{p:[x,y,z],v:[vx,vy,vz]}] of paths.entries()){
      const pulse=on>0?1:Math.max(0,Math.sin(phase*.51+i*.25))
      if(pulse<.123)continue
      const lift=vy*(.35+pulse*.65)
      const end=(lift+Math.sqrt(lift*lift+19.62*y))/9.81
      for(let j=0;j<count;j++){
        const t=(phase*.924+j*end/count+i*.129)%end
        const drift=.029*(1-t/end)**2
        frame.position.set(x-687+t*vx+drift*Math.cos(i+j),y+t*(lift-4.905*t),z-478+t*vz+drift*Math.sin(i+j))
        frame.scale.set(.753,1.18+.265*Math.abs(lift-9.81*t),.753)
        frame.rotation.z=-Math.atan2(vx,lift-9.81*t)
        frame.rotation.x=Math.atan2(vz,lift-9.81*t)
        frame.updateMatrix()
        droplets.setMatrixAt(total++,frame.matrix)
      }
    }
    droplets.count=total;droplets.instanceMatrix.needsUpdate=true
  })
}

export function splashPad(site:CampusProps){
  const y=site.plan.terrain.at(686,478)
  const paths:Jet[]=[]
  shade(site,y)
  waterTables(site,paths,y)
  site.add(686,478,m=>m.frame(0,y,0,0,()=>{
    m.slab(spray,.018,0x52565e,WATER)
    island(m,685.54,478.34,4.831,2.741,.929)
    island(m,693.56,478.94,2.718,1.748,1.091)
    for(const [x,z] of [[682.78,482.03],[688.21,485.06],[691.53,483.43],[695.25,481.47]]){
      m.post(x,.019,z,.011,.382,0xf6eadb,18)
      m.post(x,.031,z,.011,.33,0x448baa,18)
      m.post(x,.042,z,.018,.093,0x9baab0,13)
    }
  }))
  const rnd=random(9085)
  for(const [x,z] of [[687.27,482.98],[689.24,481.37],[689.41,479.86],[690.82,478.76],[691.02,476.17],[684.94,483.58],[693.46,473.51],[695.51,477.22]]){
    fixture(site,[x,z],0,m=>{
      m.post(0,.022,0,.032,.123,0x969b97,12)
      m.post(0,.041,0,.023,.084,0x333e42,10)
    })
    paths.push({p:[x,.061,z],v:[rnd()-.5,3.3+2.413*rnd(),rnd()-.5]})
  }
  for(const [i,p] of ([[681.15,479.35],[684.87,474.28],[689.94,474.03],splashButton] as Pt[]).entries()){
    fixture(site,p,0,m=>{
      m.post(0,0,0,.14,.112,teal)
      m.post(0,.068,0,.761,.067,i===3?orange:teal)
      m.post(0,.801,0,.098,.143,orange,14,.122,PAINT)
      if(i===3){
        m.post(0,.901,0,.069,.076,0x3a9797,10)
        m.post(0,.97,0,.031,.053,0xffdc3c)
      }
    })
    site.physics.outdoor.circle(...p,.08,y-.17,1.181)
    if(i!==3)for(let a=0;a<6;a++){
      const angle=pi*a/3
      paths.push({p:[p[0],.87,p[1]],v:[2.133*Math.cos(angle),1.994,2.133*Math.sin(angle)]})
    }
  }
  for(const [i,p] of ([[691.78,471.67],[681.01,478.29]] as Pt[]).entries()){
    fixture(site,p,.607,m=>{
      m.post(0,.01,0,2.469,.062,charcoal,10)
      for(const s of [-1,1]){
        const h=s>0?2.77:2.319
        m.tube([0,h-.603,0],[s*.394,h,0],.046,.047,charcoal)
        m.tube([s*.394,h,0],[s*.584,h,0],.042,.043,charcoal)
        m.post(s*.584,h-.281,0,.297,.131,red,12,.183)
        m.post(s*.584,h-.02,0,.036,.19,orange,12)
      }
    })
    site.physics.outdoor.circle(...p,.086,y-.21,2.942)
    for(const s of [-1,1]){
      const [x,z]=local(...p,.607,s*.584,0)
      paths.push({p:[x,s>0?2.5:2.05,z],v:[s*.35,0,.083]})
    }
  }
  jets(site,paths,y)
}

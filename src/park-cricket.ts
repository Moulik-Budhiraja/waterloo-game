import {fixed} from './things/localized-text-system/screen.ts'
import * as T from 'three'
import {local,random,smooth,type Pt} from './geo.ts'
import {Batch,BOARD,STEEL,STONE,tint,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {Netting} from './park-fence.ts'
import {picnicTable,stripe} from './park-kit.ts'
import {bounceAt,crease,cricketActions,cricketBall,cricketRadius,cricketRise,driveContact,end,finishAt,netLength,netW,
  practiceNet,stripLength,stripW,stumpsAt,wicket} from './park-cricket-plan.ts'

const posts=0x37453c,paint=0xf1ead9,willow=0xe4ae68
type At=(u:number,v:number)=>Pt
const ground=(site:CampusProps,p:Pt)=>site.plan.terrain.at(...p)
function turf(site:CampusProps,at:At,w:number,d:number,net=false){
  const seed=random(net?837:941)
  site.add(...at(0,0),m=>{
    const pt=(u:number,v:number,y:number):V=>{
      const p=at(u,v)
      return [p[0],ground(site,p)+y,p[1]]
    }
    // Each half-metre section follows the measured fall of the ground.
    const n=Math.ceil(d/.593)
    for(let i=0;i<n;i++){
      const a=(i/n-.5)*d,b=((i+1)/n-.5)*d,h=w*.5
      if(net){
        m.quad(pt(-h,b,.022),pt(h,b,.022),pt(h,a,.022),pt(-h,a,.022),0xaaa69d,STONE)
      }else{
        for(const s of [-1,1]){
          const width=(v:number)=>s*(h+2.67+Math.cos(v*.161)*.976+.17*Math.sin(v*1.06))
          const edge=(v:number)=>pt(width(v),v,-.005)
          const edgeA=s<0?edge(b):edge(a),edgeB=s<0?edge(a):edge(b)
          m.quad(edgeA,pt(s*h,s<0?b:a,.018),pt(s*h,s<0?a:b,.018),edgeB,tint(0x8b8354,.964+seed()*.075),16)
        }
      }
      if(net&&(i===0||i===n-1))continue
      const u=h-(net?.182:0)
      const color=tint(net?0x41483b:0x46553c,.98+seed()*.036)
      m.quad(pt(-u,b,.037),pt(u,b,.037),pt(u,a,.037),pt(-u,a,.037),color,16)
    }
    for(const s of [-1,1]){
      stripe(site,m,[at(-1.32,s*end),at(1.32,s*end)],.052,paint,.051,.451)
      stripe(site,m,[at(-1.781,s*crease),at(1.781,s*crease)],.052,paint,.051,.451)
      for(const x of [-1.32,1.32])stripe(site,m,[at(x,s*crease),at(x,s*(crease+2.44))],.052,paint,.051,.41)
    }
  })
}

function practiceCage(site:CampusProps){
  const p=practiceNet,net=new Netting(),d=netLength*.5,w=netW*.5,h=3.844
  const a=(x:number,z:number,y:number):V=>{
    const q=p(x,z)
    return [q[0],ground(site,q)+y,q[1]]
  }
  for(const s of [-1,1]){
    const u=s*w*.5
    turf(site,(x,z)=>p(x+u,z),w,netLength,true)
    net.run(site,[p(u-w*.5,-d),p(u+w*.5,-d)],h,posts,.997)
    for(const i of [-1,1])net.run(site,[p(u+i*.764,d),p(u+i*w*.5,d)],h,posts,1.4)
    for(let i=0;i<6;i++)for(let k=0;k<4;k++){
      const a0=-d+netLength*i/6,a1=-d+netLength*(i+1)/6
      const v=w*k/4-w*.5,x=u+v,y=x+w*.25
      const roof=(x:number,z:number)=>a(x,z,h-.113+.113*((x-u)/(w*.5))**2)
      net.batch.quad(roof(x,a1),roof(y,a1),roof(y,a0),roof(x,a0),0x4e584e,0,[0,0,w*2.76,netLength*1.93])
    }
  }
  for(const u of [-w,0,w])net.run(site,[p(u,-d),p(u,d)],h,posts,netLength/6+.027)
  site.add(...p(0,0),m=>{
    for(let i=0;i<=6;i++){
      const v=-d+i*netLength/6
      m.tube(a(-w,v,h),a(w,v,h),.047,.047,posts,8,STEEL)
      for(const s of [-1,1]){
        m.tube(a(s*w,v,h-.714),a(s*(w-.713),v,h),.026,.026,posts,6,STEEL)
        if(i===0||i===6)for(const t of [-1,1]){
          const u=s*w*.5+t*.764
          m.tube(a(u,v,h-.746),a(u+t*.72,v,h),.026,.026,posts,6,STEEL)
        }
      }
    }
  })
  net.finish(site)
}

// Two bails, each with a central barrel and thinner spigots that rest
// on the ends of the 71 cm stumps. They separate on a straight delivery.
function wicketSet(site:CampusProps,point:Pt,yaw:number){
  const [x,z]=point,base=ground(site,point)+.037
  const parts=[-1,1].map(s=>{
    const m=new Batch()
    m.tube([-.051,.001,0],[.051,.001,0],.007,.007,willow,7,BOARD)
    m.tube([-.028,.001,0],[.028,.001,0],.014,.014,0xf6cd83,8,BOARD)
    const mesh=m.mesh(new T.MeshLambertMaterial({vertexColors:true}))
    mesh.name='Cricket bail'
    site.group.add(mesh)
    return {mesh,s}
  })
  site.physics.outdoor.line(local(x,z,yaw,-.097,0),local(x,z,yaw,.097,0),.021,base-.147,base+.709,false)
  site.add(x,z,m=>m.frame(x,base,z,yaw,()=>{
    for(const u of [-.095,.095,0]){
      m.post(u,-.026,0,.737,.019,willow,11,.018,BOARD)
      m.post(u,.372,0,.218,.02,0xe2e5dc,9)
      for(let j=0;j<4;j++)m.post(u,.401+j*.043,0,.017,.021,0x354c51,8)
      m.post(u,.711,0,.007,.018,0x9f6d37,9)
    }
  }))
  const place=(seconds:number)=>{
    const t=Math.max(0,seconds),f=1-Math.exp(-2.64*t)
    for(const {mesh,s} of parts){
      const p=local(x,z,yaw,s*(.051+.602*f),f*(.931+.228*s))
      const h=base+.721+(1.49+s*.81)*t-4.905*t*t
      mesh.position.set(p[0],Math.max(ground(site,p)+.059,h),p[1])
      mesh.rotation.set(4.17*f,yaw+f*5.08*s,2.91*s*f,'YXZ')
    }
  }
  place(-1)
  return place
}
const ballSkin=()=>{
  const sphere=new T.SphereGeometry(cricketRadius,16,12)
  const m=new T.Mesh(sphere,new T.MeshStandardMaterial({color:0xbe2927,roughness:.47}))
  const seam=new T.Mesh(new T.TorusGeometry(cricketRadius,.0019,4,22),new T.MeshLambertMaterial({color:0xffdeac}))
  m.add(seam)
  m.castShadow=true
  m.visible=false
  m.name='Cricket ball'
  return m
}
function batsAndBall(site:CampusProps,q:typeof cricketActions[number]){
  const {motion,center,yaw,p}=q,drive=motion==='drive'
  const bails=wicketSet(site,local(...center,yaw,0,end),yaw)
  const height=(x:number,z:number)=>site.plan.terrain.at(x,z)+cricketRise(x,z)
  const ball=ballSkin()
  site.group.add(ball)
  let t=-1,heading=0
  const update=()=>{
    const a=cricketBall(q,t,height,heading)
    ball.position.set(...a)
    ball.rotation.set(27.4*t,yaw+.156,4.114*t,'YXZ')
    ball.visible=drive||t>.129
    ball.scale.setScalar(smooth(finishAt(q),finishAt(q)-.241,t)*(drive?1:smooth(.103,.217,t)))
    if(!drive)bails(t-stumpsAt)
  }
  const prompt=drive?fixed('park-cricket.status.drive'):q.practice?fixed('park-cricket.status.practice'):fixed('park-cricket.status.bowl')
  const available=()=>t<0
  const point=site.interact(p[0],height(...p),p[1],prompt,(note,aim)=>{
    if(!available())return
    heading=Math.sin((aim??yaw+Math.PI)-yaw-Math.PI)
    if(drive){
      note?.(143,.032,.086,.853)
      note?.(596,.041,.083,driveContact)
      note?.(328,.028,.086,driveContact+.019)
    }else{
      note?.(174,.027,.086,bounceAt)
      note?.(587,.045,.109,stumpsAt)
      note?.(846,.022,.094,stumpsAt+.049)
      note?.(693,.019,.074,stumpsAt+.648)
    }
    t=0
    update()
  },2.23,motion,yaw)
  point.available=available
  site.animate(dt=>{
    if(t<0)return
    t+=dt
    if(t<finishAt(q))update()
    else{
      bails(-1)
      ball.visible=false
      t=-1
    }
  })
}
export function cricketOval(site:CampusProps){
  turf(site,wicket,stripW,stripLength)
  practiceCage(site)
  for(const q of cricketActions)batsAndBall(site,q)
  // Tables along the grass periphery and the nets, away from the pitch.
  for(const [x,z,a] of [[1032.733,141.122,.371],[1037.86,145.4,.389],[1049.98,155.55,.327],
    [1074.42,196.65,.328],[1103.54,211.22,-.515],[1128.27,212.23,-.414],[1154.691,141.113,-.572],[1065.463,218.024,-.629],
    [1019.026,143.477,.143],[988.487,150.957,-.173]]){
    picnicTable(site,[x,z],a)
  }
}

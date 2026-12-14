import {pacLink} from './pac-link.ts'
import {mcLid,mcPiers,mcSpan,mcUnder} from './life-bridge.ts'
import {terraceLanding,fork} from './terrace.ts'
import {Batch,PAINT,GLASS,LIGHT,PLASTER,STEEL,STONE,type V} from './mesh.ts'
import {deckY,type Passage} from './links.ts'
import {lerp,local,segments,sampleLine,type Pt} from './geo.ts'
import type {Physics} from './physics.ts'

// The two rails at a bend meet on a common miter. All the floor, glass,
// ceiling and handrail panels use the same frame so the joints stay closed.
type Section={a:Pt,b:Pt,y:number}
function profiles(path:Passage){
  const sections:Section[]=[],points=path.points,half=path.width*.5
  const legs=Array.from(segments(points))
  const {ends}=path
  for(let i=0;i<points.length;i++){
    const p=points[i]
    let [x,z]=[0,0]
    if(i===0||i===legs.length){
      const portal=ends[i===0?0:1]
      const direction=i===0?-1:1
      x=Math.cos(portal.yaw)*direction
      z=-Math.sin(portal.yaw)*direction
    }else{
      const a=legs[i-1][3],b=legs[i][3]
      const d=1+Math.cos(a-b)
      x=(Math.sin(a)+Math.sin(b))/d
      z=(Math.cos(a)+Math.cos(b))/d
    }
    sections.push({a:[p[0]+half*x,p[1]+half*z],b:[p[0]-half*x,p[1]-half*z],y:deckY(path,path.metres[i])})
  }
  return sections
}
const grey=0x717e85,rail=0x989f9c,metal=0xb4babc,pale=0xd3d5d1
const lerp2=(p:Pt,q:Pt,t:number):Pt=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]
function point(s:Section,u:number,h:number):V{
  return [lerp(s.a[0],s.b[0],u),s.y+h,lerp(s.a[1],s.b[1],u)]
}
function section(p:Section,q:Section,t:number):Section{
  return {a:lerp2(p.a,q.a,t),b:lerp2(p.b,q.b,t),y:lerp(p.y,q.y,t)}
}
export function skyway(phy:Physics,path:Passage,m?:Batch,glass?:Batch) {
  if(path.line.name==='PAC to SLC')return pacLink(phy,path,m,glass)
  const rows=profiles(path)
  const five=path.line.name==='E5 Bridge'
  const name=path.line.name
  const life=name==='SLC to MC',six=name==='E6 Bridge'
  if(life)mcPiers(phy,path,m)
  const terrace=name==='PAS to Environment 2'
  const quantum=name==='QNC to Biology 2'||name==='MC to QNC Walkway'
  const stack=name==='DC to CIM'||name==='DC to CIM upper'
  const davis=stack||name==='CIM to EIT'||name==='DC to Chemistry 2'
  if(terrace)terraceLanding(path,phy,m)
  const h=life?mcLid:five?3.328:six?3.717:stack?3.258:3.045
  const height=(x:number,z:number)=>phy.plan.terrain.at(x,z)
  for(let i=0;i<rows.length-1;i++){
    const start=rows[i],end=rows[i+1]
    const length=path.metres[i+1]-path.metres[i]
    if(!m){
      // Follow the soffit grade to within 5 cm. Using the lower landing
      // across an entire span can put an invisible wall across stairs below it.
      const parts=Math.max(1,Math.ceil(Math.abs(end.y-start.y)/.05))
      for(let j=0;j<parts;j++){
        const a=section(start,end,j/parts),b=section(start,end,(j+1)/parts)
        for(const side of ['a','b'] as const){
          const line=(p:Pt,q:Pt)=>phy.outdoor.line(p,q,.11,Math.min(a.y,b.y)-(life?mcUnder:terrace?.37:.513),Math.max(a.y,b.y)+(terrace?1.139:h+.23))
          if(side==='a'&&terrace){
            const u0=j*length/parts,u1=(j+1)*length/parts
            if(u0<fork[0])line(a.a,section(start,end,Math.min(u1,fork[0])/length).a)
            if(u1>fork[1])line(section(start,end,Math.max(u0,fork[1])/length).a,b.a)
          }else line(a[side],b[side])
        }
      }
      continue
    }
    const n=life?Math.max(1,Math.round(length/.963)):quantum?2*Math.max(1,Math.round(length/2.866)):Math.max(1,Math.round(length/1.498))
    for(let j=0;j<n;j++){
      const sample=(k:number)=>{
        if(!terrace)return k/n
        const low=Math.round(n*fork[0]/length),high=Math.round(n*fork[1]/length)
        return (k<=low?fork[0]*k/low:k<=high?lerp(fork[0],fork[1],(k-low)/(high-low)):lerp(fork[1],length,(k-high)/(n-high)))/length
      }
      const p=section(start,end,sample(j)),q=section(start,end,sample(j+1))
      if(life){
        mcSpan(m,glass,(u,h)=>point(p,u,h),(u,h)=>point(q,u,h),j)
        continue
      }
      const stripe=(u:number,v:number,y:number,col:number,kind=0)=>
        m.quad(point(p,u,y),point(q,u,y),point(q,v,y),point(p,v,y),col,kind)
      stripe(0,1,0,0x928e88,6)
      if(terrace){
        const sand=0xb6ad98,cap=0x9b9a8e,ink=0x474f4c
        stripe(1,0,-.339,sand,STONE)
        m.tube(point(p,0,.002),point(p,1,.002),.008,.008,cap,4)
        for(const u of [0,1]){
          if(!u&&sample(j)*length>=fork[0]-.01&&sample(j+1)*length<=fork[1]+.01)continue
          const side=u?1:-1,v=u-side*.045
          const left=u?q:p,right=u?p:q
          m.quad(point(left,u,-.344),point(right,u,-.344),point(right,u,.883),point(left,u,.883),sand,STONE)
          m.quad(point(right,v,-.017),point(left,v,-.017),point(left,v,.884),point(right,v,.884),0xbcb8a9,STONE)
          stripe(Math.min(u,v),Math.max(u,v),.883,cap,STONE)
          m.tube(point(p,v,.988),point(q,v,.988),.029,.029,metal,7,STEEL)
          m.tube(point(p,v,1.095),point(q,v,1.095),.045,.045,ink,6,STEEL)
          m.tube(point(p,v,.865),point(p,v,1.093),.038,.038,ink,5,STEEL)
          m.tube(point(p,v,-.415),point(q,v,-.415),.097,.097,grey,5)
        }
        continue
      }
      stripe(1,0,-.513,pale,STEEL)
      stripe(1,0,h,0xe1e1de,19)
      stripe(0,1,h+.168,0x6c7172,STEEL)
      if(five&&j%4===2){
        const vent=section(p,q,.5),v=point(vent,.5,h-.04)
        const [x,,z]=v
        const angle=Math.atan2(p.a[1]-q.a[1],q.a[0]-p.a[0])
        m.box(x,h-.047+vent.y,z,.629,.055,.618,0x9ba4a5,STEEL,angle)
        m.box(x,h-.081+vent.y,z,.507,.031,.497,grey,13,angle)
      }
      stripe(.476,.524,-.521,0xacb4b3)
      for(const r of [0,1]){
        const left=r?q:p,right=r?p:q
        const s=r?1:-1
        const panel=(a:number,b:number,col:number,kind=0,delta=0,rev=false,batch=m)=>{
          const u=r+s*delta
          const l=rev?right:left,f=rev?left:right
          batch.quad(point(l,u,a),point(f,u,a),point(f,u,b),point(l,u,b),col,kind)
        }
        // The outside of the glazing reflects the sky. From the inside the
        // glass is transparent with a tinted upper sun strip.
        if(davis){
          const dark=0x3b4242
          panel(-.543,.862,0x938675,63)
          panel(.834,.915,dark,STEEL,.012)
          panel(.897,2.327,0x73a4ab,GLASS)
          panel(2.319,2.389,dark,STEEL,.012)
          panel(2.373,h+.246,0x938675,63)
          panel(-.543,-.459,dark,STEEL,.013)
          panel(h+.193,h+.264,dark,STEEL,.012)
          panel(-.119,.889,0xc2b8aa,20,-.029,true)
          panel(2.344,h+.04,0xddd6c6,20,-.031,true)
          if(glass)panel(.893,2.354,0x95c4b9,0,-.016,true,glass)
          const frame=point(p,r,.847),v=r-s*.037
          m.post(frame[0],frame[1],frame[2],1.52,.041,0xa8b7b5,4,.041,STEEL)
          for(const ht of [.089,.931,2.369])m.tube(point(p,v,ht),point(q,v,ht),.035,.035,dark,5)
          m.tube(point(p,r-s*.056,1.128),point(q,r-s*.056,1.128),.031,.031,rail,6,STEEL)
          if(!r&&j%2===0)m.tube(point(p,.398,h-.066),point(q,.398,h-.066),.055,.055,0xfffae7,5,LIGHT)
          continue
        }
        if(quantum){
          const q0=r-s*.044,base=j%4<2,h0=j%2===0?0:h*.5
          const H=base?h0:h-h0
          const H1=base?h0+h*.5:h-h0-h*.5
          m.tube(point(p,q0,H),point(q,q0,H1),.102,.102,0x33404b,5,STEEL)
          if(!r&&j%3===1)m.tube(point(p,j%2?.223:.715,h-.06),point(q,j%2?.731:.291,h-.06),.039,.039,0xfffdf1,5,LIGHT)
          if(r===1)for(let j=0;j<16;j++){
            const y=.082+.19*j
            m.tube(point(p,1.029,y),point(q,1.029,y),.034,.034,metal,4,STEEL)
          }
        }
        if(six){
          const c=j+(i===0?0:i===1?8:17)
          m.quad(point(left,r,-.424),point(right,r,-.424),point(right,r,h-.093),point(left,r,h-.093),
            0x297679,159,[c,0,c+1,h+.331])
          panel(h-.24,h-.209,0x3c565c,STEEL,.01)
          panel(h+.11,h+.199,0xb1bdbe,STEEL,.013)
        }else panel(.053,h-.11,quantum?0x6e797f:0x5085a5,GLASS)
        if(glass)panel(.05,h-.095,0x92b3bc,0,-.016,true,glass)
        panel(-.518,six?-.416:.093,0xbebebb,STEEL)
        panel(-.063,.094,grey,STEEL,-.015,true)
        panel(h-.121,h+.168,metal,STEEL)
        panel(h-.192,h+.01,grey,STEEL,-.012,true)
        const u=r-s*.012
        for(const sec of [p,q]){
          const b=point(sec,r,0)
          m.post(b[0],b[1]-.536,b[2],h+.686,.055,metal,4,.055,STEEL)
          const j=point(sec,u,0)
          m.post(j[0],j[1],j[2],h,.04,grey,4,.04,STEEL)
        }
        for(const ht of [.142,h-.215])m.tube(point(p,u,ht),point(q,u,ht),.024,.024,grey,5,STEEL)
        m.tube(point(p,r-s*.034,.963),point(q,r-s*.034,.963),.028,.028,rail,6,STEEL)
        const a=r-s*.27
        stripe(a-.009,a+.009,-.522,0xa4a6a9)
        if(five){
          const b=point(p,r-s*.034,0)
          m.post(b[0],b[1],b[2],.955,.018,grey,5,.018,STEEL)
          if(j%2===0)m.box(b[0],b[1]+h*.5,b[2],.103,h,.103,0x849397,STEEL)
          const light=point(section(p,q,.5),r-s*.455,h-.02)
          if(!r&&j%2===0)m.post(light[0],light[1]-.01,light[2],.02,.066,0xfff9e2,10,.072,LIGHT)
        }else if(j%2===0&&!quantum)m.tube(point(section(p,q,.053),a,h-.063),point(section(p,q,.949),a,h-.063),.039,.039,0xfffbea,6,LIGHT)
      }
      if(!five&&!quantum)m.tube(point(q,.01,h-.062),point(q,.99,h-.062),.043,.043,0xb0b5b3,4,STEEL)
      m.tube(point(q,0,-.524),point(q,1,-.524),.023,.023,grey,4,STEEL)
    }
  }
  if(name==='DC to CIM'){
    const a=Math.atan2(rows[1].a[0]-rows[0].a[0],rows[1].a[1]-rows[0].a[1])
    const oxblood=0xad0c28,red=0xd71732
    for(const d of [6.24,path.length-6.27]){
      const [x,z]=sampleLine(path.points,d),ground=height(x,z)
      const y=deckY(path,d)
      if(!m){
        phy.outdoor.box(x,z,5.152,1.038,a,ground-.53,1.077)
        for(const side of [-1,1])phy.outdoor.circle(...local(x,z,a,1.691*side,0),.183,ground,11.78)
        continue
      }
      m.frame(x,y,z,a,()=>{
        const delta=ground-y
        m.box(0,delta-.354,0,5.176,1.487,1.032,0xa59e8d,STONE)
        m.box(0,delta+.373,0,5.21,.093,1.082,0xc2bba9,STONE)
        m.box(0,-.648,0,3.571,.305,.35,oxblood,PAINT)
        for(const side of [-1,1]){
          const u=1.692*side
          m.post(u,delta+.405,0,7.747-delta,.144,red,12,.144,PAINT)
          m.post(u,delta+.411,0,.237,.21,oxblood,12,.21,PAINT)
          for(const h of [-.473,1.111,2.732,3.512,5.059,6.508,7.222]){
            m.post(u,h,0,.112,.187,oxblood,10,.187,STEEL)
            m.box(side*1.533,h+.062,0,.351,.115,.157,red)
          }
          const next=d<10?1:-1
          m.tube([u,6.621,0],[u,3.226,6.501*next],.027,.027,red,5)
          m.tube([u,-.296,0],[u,3.226,6.501*next],.024,.024,red,5)
        }
      })
    }
  }
  // The offset bridge to E6 has two cylindrical supports. Use the same
  // surveyed centres for the mesh and the outdoor walk below it.
  const piers=path.length<6||life||stack||quantum||terrace?[]:path.line.name==='CIM to EIT'?[path.metres[1]]:five?[10.734,22.045,50.956]:six?[8.372,16.849]:[path.length*.491]
  for(const d of piers){
    const [x,z]=sampleLine(path.points,d),base=height(x,z)-.327
    const y=deckY(path,d),r=five?.539:six?.612:.461
    if(!m){phy.outdoor.circle(x,z,r,base,y-base);continue}
    m.post(x,base,z,y-base-.57,r,0xc9c7bf,18,r,STONE)
    m.post(x,y-.893,z,.359,r,0x969995,18,r+.162,STONE)
    m.post(x,y-.559,z,.128,r+.171,grey,18,r+.171,STEEL)
  }
  if(terrace)for(const k of [.349,.787]){
    const cross=section(rows[0],rows[1],k)
    for(const u of [.115,.885]){
      const [x,y,z]=point(cross,u,-.294),base=height(x,z)-.41
      if(m)m.post(x,base,z,y-base,.264,pale,10,.264,STONE)
      else phy.outdoor.circle(x,z,.263,base,y-base)
    }
  }
  if(m)for(const gate of path.ends){
    m.frame(gate.x,gate.y,gate.z,gate.yaw,()=>{
      m.box(0,-.028,0,path.width,.094,.46,metal,STEEL)
      for(const s of [-1,1]){
        const w=(path.width-gate.w)/2
        m.box(s*(gate.w+w)*.5,1.42,0,w,2.868,.344,grey,STEEL)
        m.box(s*(gate.w*.5+.019),1.377,0,.079,2.759,.41,rail,STEEL)
        m.box(0,2.866,s*.081,path.width,.293,.252,grey,STEEL)
      }
      m.box(0,(h+2.83)*.5,0,path.width,h-2.72,.271,0xaeb6b5)
    })
  }
}

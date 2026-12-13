import {LIGHT,ROOF,STEEL,STONE,TILE,type Batch,type V} from './mesh.ts'
import {local} from './geo.ts'
import type {CampusProps} from './site.ts'
import {iron,cream,trim,pi,half} from './west-shell.ts'
import {paint} from './streets-paint.ts'
import {revBase,revDeck,revHeight,revOrigin,revPublic,revWalk,revWorld,revYaw} from './city-rev-plan.ts'

const charcoal=0x393b3a
const galleryTop=5.549
function gallery(site:CampusProps,m:Batch,glass:Batch){
  const {x,z,a,half:w,end,side,south}=revWalk,out=site.physics.outdoor
  const gap=1.046
  m.frame(x,0,z,a,()=>{
    const joints=[0,7,22.053,28.118,35.771,40.082,45,65,end]
    const pt=(s:number,d:number,dy=0):V=>[s,revHeight(d)+dy,d]
    for(let i=1;i<joints.length;i++){
      const start=joints[i-1],last=joints[i]
      m.quad(pt(-w,last),pt(w,last),pt(w,start),pt(-w,start),0xa69e8f,TILE)
      m.quad(pt(-w,start,-.294),pt(w,start,-.294),pt(w,last,-.294),pt(-w,last,-.294),0x787267,STONE)
      for(const k of [-1,1]){
        const left=k<0?last:start,right=k<0?start:last
        m.quad(pt(w*k,left),pt(w*k,right),pt(w*k,right,-.294),pt(w*k,left,-.294),0x8a8176,STONE)
      }
    }
    m.box(0,galleryTop-.098,end*.5,2*w+.247,.196,end,0x888885,ROOF)
    for(const k of [-1,1]){
      const u=w*k
      m.box(u,galleryTop-.123,end*.5,.137,.369,end,trim,STEEL)
      const wall=(start:number,last:number)=>{
        const length=last-start,count=Math.ceil(length/2.722),pitch=length/count
        out.line(revDeck(u,start),revDeck(u,last),.074,2.064,3.437,true)
        for(let i=0;i<count;i++){
          const d=start+(i+.5)*pitch,y=revHeight(d)
          const [x,z]=revDeck(u,d)
          glass.face(x,(galleryTop+y)*.5,z,pitch,galleryTop-y-.117,0x9eafac,0,a+half)
          m.box(u,y+.168,d,.172,.395,pitch,charcoal,STEEL)
          m.box(u,y+1.038,d,.133,.079,pitch,charcoal,STEEL)
          m.box(u,(galleryTop+y)/2,d-pitch*.5,.153,galleryTop-y+.112,.102,charcoal,STEEL)
          if(i===count-1)m.box(u,(galleryTop+y)/2,last,.153,galleryTop-y+.112,.102,charcoal,STEEL)
        }
      }
      wall(0,side-gap)
      if(k<0){wall(side+gap,south-gap);wall(south+gap,end)}
      else wall(side+gap,end)
      for(const d of k<0?[side,south]:[side]){
        m.box(u,galleryTop-.363,d,.193,.323,gap*2,trim,STEEL)
        m.frame(u,revHeight(d),d,-half*k,()=>{
          site.gfx.poster.sign(m,'EXIT',0,2.509,.127,.631,.218,0,0x246047,cream)
          m.box(0,.021,0,gap*2,.047,.308,trim,STEEL)
        })
      }
    }
    for(let d=2.26;d<end;d+=4.62){
      m.box(0,galleryTop+.036,d,2*w+.286,.081,.183,charcoal,STEEL)
      m.box(0,galleryTop-.225,d,2*w,.113,.171,charcoal,STEEL)
      m.box(0,galleryTop-.292,d,1.004,.033,.138,0xfff3d5,LIGHT)
    }
    for(const d of [24.22,37.968]){
      const y=revHeight(d)
      m.box(0,(y-.794)*.5,d,2.836,y+.232,.843,0x90887d,STONE)
      m.box(0,y-.438,d,3.012,.364,1.239,0x998e81,STONE)
    }
    m.box(0,3.966,end-.062,w*2,3.24,.157,0x656462,STEEL)
    m.box(0,3.67,end-.167,1.997,2.258,.11,0x3d4545)
    for(const k of [-1,1]){
      m.face(k*.491,3.987,end-.231,.796,1.349,0x748389,3,pi)
      m.box(k*.139,3.597,end-.266,.045,.492,.071,trim,STEEL)
    }
    site.gfx.poster.sign(m,'SOUTH HALL',0,5.017,end-.147,1.721,.296,pi,iron,cream)
    out.line(revDeck(-w,end-.078),revDeck(w,end-.078),.08,2.09,3.52)
  })
}

function entrance(site:CampusProps,m:Batch){
  m.frame(revOrigin[0],revBase,revOrigin[1],revYaw,()=>{
    m.frame(20.954,0,34.846,.772,()=>{
      const x=1.855
      m.box(x,.56,.618,1.342,1.236,.546,iron)
      m.box(x,1.214,.618,1.394,.142,.606,charcoal,STEEL)
      for(const k of [-1,0,1]){
        const u=x+k*.432,c=[0x252938,0x365989,0x3b5f59][k+1]
        m.box(u,.658,.909,.407,.806,.041,c)
        m.box(u,.918,.932,.316,.134,.039,iron)
        m.face(u,.563,.938,.215,.148,0xc0cae4)
      }
    })
    const repair=0x429739
    m.box(15.184,.589,38.004,.237,1.308,.278,repair,STEEL)
    m.box(15.184,1.276,38.004,.471,.129,.344,repair)
    m.post(15.184,-.095,38.004,.126,.226,iron,12)
    for(const k of [-1,1])m.post(15.184+k*.143,.576,38.103,.572,.018,iron,6)
    for(const d of [0,1.446]){
      m.box(20.649+d*.692,.484,36.818+d*.721,.117,1.097,.118,trim,STEEL)
    }
    for(const h of [.365,.84])m.box(21.149,h,37.338,1.472,.069,.089,trim,STEEL,-.806)
  })
  site.physics.outdoor.box(...revWorld(15.184,38.004),.419,.282,revYaw,revBase-.061,1.352)
  site.physics.outdoor.line(revWorld(20.649,36.818),revWorld(21.649,37.858),.076,revBase-.061,1.06)
  site.physics.outdoor.box(...revWorld(...local(20.954,34.846,.772,1.855,.618)),1.394,.606,revYaw+.772,revBase-.074,1.34)
}

function turnaround(site:CampusProps,m:Batch){
  const r=6.38,step=pi*2/52,c=0xe2bb61,g=site.plan.terrain
  const at=(x:number,z:number)=>revWorld(16.257+x,50.888+z)
  const arc=(a:number)=>at(r*Math.cos(a),r*Math.sin(a))
  for(let i=0;i<52;i++)paint(m,g,arc(i*step),arc((i+1)*step),.155,c)
  for(let i=-6;i<=6;i++){
    const z=i*.964,w=Math.sqrt(r*r-z*z),p=(x:number)=>at(...local(0,0,-.903,x,z))
    paint(m,g,p(-w),p(w),.137,c)
  }
}

export function revSite(site:CampusProps,m:Batch,glass:Batch){
  if(!site.plan.layouts.some(l=>revPublic(l.b)))return
  gallery(site,m,glass)
  site.add(...revWorld(20,35),m=>{entrance(site,m);turnaround(site,m)})
}

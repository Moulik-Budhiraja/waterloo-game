// 301 and 302 share the curved tables, recessed light coves and
// separate aisle at the back shown in the level-three classroom tour.
import {local,segments,sampleLine,type Ring,type Pt} from './geo.ts'
import {axis} from './coutts-plan.ts'
import {fanWall} from './coutts-fan.ts'
import {LIGHT,PAINT,PANEL,PLASTER,STEEL,WHITEBOARD,type Batch,type V} from './mesh.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import type {Room} from './room.ts'
import {presentation} from './lecture.ts'

const edge=0x343440,stone=0xd4d1ca,desk=0xaba9ab
function soften(line:Ring){
  const out:Ring=[line[0]]
  for(const [a,b]of segments(line)){
    for(const t of [.218,.782])out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])
  }
  out.push(line.at(-1)!)
  return out
}
export function fanDesk(m:Batch,y:number,front:Ring){
  const row=soften(soften(front))
  const p=(i:number,s:number,h:number):V=>{
    const [x,z]=row[i],a=row[Math.max(0,i-1)],b=row[Math.min(i+1,row.length-1)]
    const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
    const [u,v]=local(x,z,angle,0,s*.176)
    return [u,y+h,v]
  }
  let length=0
  for(let i=0;i<row.length-1;i++){
    const k=i+1
    length+=Math.hypot(row[k][0]-row[i][0],row[k][1]-row[i][1])
    m.quad(p(i,-1,.758),p(i,1,.758),p(k,1,.758),p(k,-1,.758),desk,0)
    m.quad(p(i,-1,.716),p(k,-1,.716),p(k,1,.716),p(i,1,.716),edge,STEEL)
    for(const s of [-1,1]){
      m.quad(p(i,s,.716),p(i,s,.758),p(k,s,.758),p(k,s,.716),edge,PAINT)
    }
    m.quad(p(i,0,.625),p(k,0,.625),p(k,0,.716),p(i,0,.716),edge,STEEL)
  }
  for(const j of [0,row.length-1]){
    m.quad(p(j,-1,.716),p(j,-1,.758),p(j,1,.758),p(j,1,.716),edge,PAINT)
  }
  const n=Math.ceil(length/1.45)
  for(let i=0;i<=n;i++){
    const [x,z]=sampleLine(row,.143+i*(length-.286)/n)
    m.post(x,y,z,.727,.026,0x21212c,7,.026,STEEL)
    m.post(x,y,z,.039,.064,0x20202d,8,.064,STEEL)
  }
}

function front(r:Room,s:number,a:number,name:string){
  const {m}=r,x=17.652,z=axis+s*(3.473-axis)
  const loc=(u:number,v:number):Pt=>local(x,z,a,u*s,v)
  // The portal is to the right of the board when viewed from the rows.
  m.frame(x,0,z,a,()=>{
    m.box(0,2.682,-.113,5.187,5.376,.142,0xe4dfd4,PLASTER)
    m.box(0,.081,-.031,5.115,.141,.027,0x615d62,STEEL)
    for(const side of [-1,1]){
      m.box(side*1.111,1.415,-.009,2.168,1.494,.115,0xeae8dd,WHITEBOARD)
      m.box(side*1.111,3.056,-.009,2.168,1.677,.09,0xeae8dd,WHITEBOARD)
      m.box(side*1.111,3.907,.034,2.173,.041,.053,0x898887,STEEL)
      m.box(side*1.111,.68,.109,2.173,.042,.176,0x99999b,STEEL)
      m.box(side*1.111,2.174,.047,2.173,.042,.055,0xa09e99,STEEL)
      m.box(side*2.214,2.286,.041,.041,3.285,.044,0x848485,STEEL)
    }
    m.box(0,2.286,.067,.031,3.237,.034,0xa1a199,STEEL)
    m.box(0,1.439,.091,.09,.113,.012,0xb74a37,PAINT)
    for(const c of [-1.789,.176,1.961]){
      m.box(c,.345,.021,.102,.106,.05,0x898580,STEEL)
    }
    const u=-1.661*s
    m.box(u,.485,.623,1.102,.948,.631,0x8a8888,STEEL)
    m.box(u,.979,.623,1.137,.06,.645,0xb3abaa,PAINT)
    m.box(u,.572,.936,1.021,.724,.027,0x69686b,PAINT)
    m.box(u,.084,.623,1.119,.148,.66,edge,STEEL)
    m.box(u+.297*s,1.071,.589,.095,.129,.051,ink,STEEL)
    const q=.306*s
    m.box(q,.749,.704,2.134,.05,.694,0x8e888b,PAINT)
    for(const j of [-1,1])for(const k of [-1,1]){
      m.box(q+j*.989,.357,.704+k*.281,.043,.722,.043,edge,STEEL)
    }
    m.box(q,.692,1.011,2.114,.071,.044,edge,STEEL)
    m.box(0,4.111,.081,4.524,.195,.172,0x737077,STEEL)
    m.box(0,4.014,.094,4.364,.039,.154,ink,STEEL)
    m.box(0,4.959,3.161,.048,.387,.048,0x787678,STEEL)
    m.box(0,4.777,3.161,.52,.139,.421,ivory,PLASTER)
    m.box(0,4.737,2.96,.226,.071,.023,0x2e3139,STEEL)
  })
  r.wall(loc(-2.57,-.108),loc(2.57,-.108),.069,5.378,true)
  r.block(...loc(-1.661,.623),1.113,.653,a,1.03)
  r.block(...loc(.306,.704),2.138,.694,a,.788)
  r.prop('display',...loc(-1.772,.668),a+pi,1.01,.782)
  presentation(r,...loc(0,.14),a,4.173,2.862,2.226,loc(-1.209,1.055),0,undefined,[],{retract:true})
  r.screens.at(-1)!.owner=name
}

export function fanRoom(r:Room,s:number,a:number,name:string){
  front(r,s,a,name)
  const {m}=r
  const at=(rho:number,t:number):Pt=>[11.58+rho*Math.cos(t),axis+s*rho*Math.sin(t)]
  const point=(rho:number,t:number,h:number):V=>{
    const [x,z]=at(rho,t)
    return [x,h,z]
  }
  const rows=[[5.641,8.29,5.095],[8.465,12.04,5.012],[12.239,15.51,4.918],[15.684,19.729,4.738]]
  const segments=28
  // Line the existing brick bays up to the interior face. Stop the
  // side lining at the actual door so the cross aisle stays open.
  const side=(p:Pt,q:Pt,low:number,high:number,color=stone,w=.035,k=PLASTER)=>{
    const a=Math.atan2(p[1]-q[1],q[0]-p[0]),d=Math.hypot(p[0]-q[0],p[1]-q[1])
    m.box((p[0]+q[0])/2,(low+high)/2,(p[1]+q[1])/2,d+.01,high-low,w,color,k,a)
  }
  const mirror=(x:number,z:number):Pt=>[x,axis+s*(z-axis)]
  side(mirror(19.693,-.599),mirror(31.344,-.599),0,5.612)
  const lining=[mirror(...fanWall[0]),mirror(...fanWall[1])] as const
  side(...lining,0,6.326,stone,.257)
  r.wall(...lining,.1285,6.326,true)
  side(mirror(21.706,14.449),mirror(22.737,15.917),3.711,5.441)
  side(mirror(22.699,15.904),at(19.682,.958),1.433,5.606)
  side(mirror(20.987,17.462),mirror(22.834,15.922),1.429,4.664)
  for(const [x,z]of [[21.724,14.463],[22.698,15.9]]){
    m.box(x,2.563,axis+s*(z-axis),.109,2.251,.171,0x764a26,PAINT,s*.592)
  }
  side(mirror(21.724,14.463),mirror(22.698,15.9),3.654,3.786,0x674729,.158,PAINT)
  // Hinged leaf parked against the jamb, with its push plate.
  side(mirror(21.729,14.461),mirror(21.088,14.967),1.437,3.649,0xc28643,.085,PAINT)
  side(mirror(21.716,14.556),mirror(21.216,14.953),2.305,2.391,0x8c8581,.079,STEEL)
  for(let i=0;i<segments;i++){
    const p=.968*i/segments,q=.968*(i+1)/segments
    const band=(d:number,y:number,e:number,h:number,c:number,k:number)=>{
      const reverse=(s===1)===(e>d)
      const x=reverse?q:p,z=reverse?p:q
      m.quad(point(d,x,y),point(d,z,y),point(e,z,h),point(e,x,h),c,k)
    }
    for(const [j,[d,e,h]]of rows.entries()){
      band(d,h,e,h,j===3?0xadaaa9:0xeeeae6,PANEL)
      if(j>0){
        band(d-.187,h+.068,d,h+.084,0xfffaf1,LIGHT)
        band(d-.183,h+.183,d,h+.216,0xfffcf5,LIGHT)
        band(d,h,d,h+.212,j===3?0xe2d4cf:0xdcd6cd,PLASTER)
        band(d-.181,h+.041,d-.181,h+.176,0xf1efe6,PLASTER)
      }
      if(j>0&&i%(j===1?4:3)===1){
        const [x,z]=at(e-.913,(p+q)/2)
        m.post(x,h-.024,z,.031,.119,0xbab5b2,10,.119,STEEL)
        m.post(x,h-.033,z,.017,.089,0xfffcf4,10,.089,LIGHT)
      }
    }
    // The brick is on the far side of the deep masonry return.
    band(19.68,1.406,19.68,6.294,stone,PLASTER)
    band(19.661,1.415,19.661,1.537,0x747074,PAINT)
    band(19.653,4.636,19.653,4.695,0xfff9e6,LIGHT)
    r.wall(at(19.682,p),at(19.682,q),.039,5.247,true)
  }
  for(const [rho,t] of [[10.415,.382],[13.195,.716],[16.648,.317]]){
    const [x,z]=at(rho,t)
    m.post(x,4.544,z,.498,.024,0x5c5d61,8,.024,STEEL)
    m.box(x,4.556,z,.131,.12,.197,ink,STEEL,half-s*t)
    m.box(x,4.544,z,.148,.066,.096,0x444550,STEEL)
  }
}

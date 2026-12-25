import {flipParts} from './things/grt-bus-fleet/stand.ts'
import {surface} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {Batch,STEEL,PAINT,UPHOLSTERY,LIGHT,type V} from './mesh.ts'
import {local} from './geo.ts'
import {busway} from './rail-line.ts'
import {grabPoles,busAisle,busRows,coach,type Layover,type SeatRow} from './terminal-plan.ts'
import type {CampusProps} from './site.ts'

const pi=Math.PI,mid=pi*.5
const steel=0x676f72,grey=0xbfc3c4,vinyl=0x555b5e,black=0x1f2529
const yellow=0xffca2c,blue=0x135799,green=0x4c684e,pale=0xf0f0ec
const reach=(t:Layover)=>t.go?coach.high:3.05
export const doorCeiling=(t:Layover)=>t.go?coach.upper-.061:2.461
export function panels(t:Layover,right:boolean){
  let start=-t.w+.072
  const runs:number[][]=[]
  if(right)for(const u of [...t.doors].reverse()){
    runs.push([start,u-t.span/2])
    start=u+t.span/2
  }
  runs.push([start,t.w-.117])
  return runs
}

function chair(m:Batch,go:boolean,fold:boolean){
  const fabric=go?green:blue,frame=go?0xabaeae:black
  m.box(0,.352,.012,.402,.085,.419,frame,PAINT)
  m.box(0,.429,.018,.406,.088,.403,fabric,UPHOLSTERY)
  const y=fold?.713:go?.854:.775,h=fold?.479:go?.796:.636
  m.box(0,y,-.198,.404,h,.047,frame,PAINT)
  m.box(0,y,-.151,.383,h-.014,.067,fabric,UPHOLSTERY)
  if(!fold){
    const top=y+h/2
    m.box(0,top,-.2,.318,.045,.048,black,PAINT)
    for(const k of [-1,1]){
      m.box(k*.187,.643,-.044,.021,.038,.277,black)
      m.rail([k*.176,top-.157,-.236],[k*.176,top+.025,-.236],.016,.016,yellow,5)
    }
  }
}
const spacing=(r:SeatRow)=>r.fold?.489:.428
export function slopingRamp(m:Batch,t:Layover,u:number,rise=0){
  const half=t.span*.428
  const outer=(x:number)=>{
    const a=busway.uv(...local(t.x,t.z,t.angle,x,1.846))
    return busway.y(...a)+.16-t.y+.006
  }
  const l=u-half,r=u+half
  const y=busAisle(t.go,u)+.009+rise
  const a:V=[l,outer(l),1.846],b:V=[r,outer(r),1.846],c:V=[r,y,1.05],d:V=[l,y,1.05]
  m.quad(a,b,c,d,vinyl,STEEL)
  for(const [p,q] of [[a,b],[a,d],[b,c]])m.tube(p,q,.013,.013,yellow,4)
}
function coachFlight(m:Batch){
  const {top,foot,low,upper,rail}=coach
  const rise=upper-low,run=foot-top,z=(-1.232+rail)/2,span=1.232+rail
  const count=10
  m.box(top,(upper+low)/2,z,.057,rise,span,pale,PAINT)
  m.box((top+foot)/2,(upper+low)/2,rail,run,rise,.062,grey,STEEL)
  m.box(foot,upper+.423,z,.042,.866,span,pale,PAINT)
  for(let i=0;i<count;i++){
    const y=low+rise*(i+1)/count,x=foot-run*(i+.5)/count
    m.box(x,y-.027,z,run/count+.003,.054,span,vinyl,PAINT)
    m.box(x+run/count*.5,y-rise/count/2,z,.031,rise/count,span,grey,STEEL)
    m.box(x+run/count*.5-.021,y+.003,z,.058,.009,span-.045,yellow)
  }
  for(const v of [rail-.03,-1.203]){
    m.rail([foot,low+.91,v],[top,upper+.91,v],.026,.026,yellow,8,STEEL)
    if(v< -1)continue
    m.rail([foot,upper+.91,v],[top,upper+.91,v],.028,.028,yellow,8,STEEL)
    for(const h of [.365,.621])m.rail([foot,upper+h,v],[top,upper+h,v],.017,.017,yellow,6)
    for(const x of [foot,(top+foot)/2,top])m.post(x,upper,v,.919,.026,yellow,7,.026,STEEL)
  }
  m.box((top+foot)/2,upper+.064,rail,run,.132,.054,grey,STEEL)
  m.box(top+.036,upper+.007,z,.061,.012,span,yellow)
}
function lowerDeck(m:Batch,t:Layover,mobile=false){
  const {w,go}=t,y=busAisle(go,0)
  if(go){
    m.box(0,y-.046,0,w*2-.11,.092,2.514,vinyl,PAINT)
    const {top,foot,rail,upper}=coach
    m.box(0,upper-.039,(1.269+rail)/2,2*w-.216,.078,1.269-rail,grey,PAINT)
    for(const [a,b] of [[-w+.11,top],[foot,w-.11]]){
      m.box((a+b)/2,upper-.039,(-1.268+rail)/2,b-a,.078,1.268+rail,grey,PAINT)
    }
    m.horizontal(0,upper+.001,.027,2*w-.361,.701,vinyl,PAINT)
    coachFlight(m)
    m.box(-w+.853,1.078,0,1.713,2.004,2.557,pale)
    m.box(-w+.389,upper+.424,0,.667,.857,2.508,grey)
  }else{
    const rear=busAisle(false,-5)
    m.box((w-2.221)/2,y-.038,0,w+2.221,.076,2.487,vinyl,PAINT)
    for(let i=0;i<3;i++){
      const x=-2.221-.29*(i+.5),h=y+(rear-y)*(i+1)/3
      m.box(x,h-.092,0,.291,.184,2.475,vinyl,PAINT)
      m.box(x+.109,h+.007,0,.071,.014,.72,yellow)
    }
    m.box((-w-3.091)/2,rear-.271,0,w-3.091,.542,2.501,vinyl,PAINT)
    m.box(-w+.242,1.19,0,.483,1.852,2.49,grey)
  }
  if(!mobile&&t.stop!==1262)for(const u of t.doors)slopingRamp(m,t,u)
  // Front wheel enclosures and the low-floor fare area.
  const wheel=go?w-2.798:w-2.633
  for(const k of [-1,1]){
    if(!go||k>0)m.box(wheel,.567,.937*k,1.117,.858,.519,grey,STEEL)
    const x=go?wheel-.51:2.521
    if(!go||k>0){
      const z=k*(mobile?.69:.616)
      m.rail([x,.289,z],[x,.289+(go?1.742:2.661),z],.024,.024,yellow,7,PAINT)
    }
  }
  if(!go){
    for(const [x,v] of grabPoles){
      const z=mobile&&x>4&&v>0?1.05:v
      m.rail([x,y,z],[x,y+2.687,z],.023,.023,yellow,8,PAINT)
    }
    for(const k of [-1,1]){
      m.rail([-5.51,2.829,.528*k],[-3.19,2.829,.528*k],.024,.024,yellow,6)
      m.rail([-3.19,2.829,.528*k],[-2.21,2.523,.528*k],.024,.024,yellow,6)
      m.rail([-2.21,2.523,.528*k],[4.3,2.523,.528*k],.024,.024,yellow,6)
      for(const x of [-1.823,-1.007,-.191,.625,1.441,2.257]){
        m.tube([x,2.529,.528*k],[x,2.274,.528*k],.018,.018,black,5)
        m.tube([x-.077,2.279,.528*k],[x+.077,2.279,.528*k],.022,.022,pale,6)
      }
    }
  }
}
function cab(m:Batch,t:Layover,mobile=false){
  const {w,go}=t,door=t.doors[0],x=door-(mobile?.902:.455),y=busAisle(go,0)
  m.box(w-1.097,.684,-.719,.146,.973,.97,grey,STEEL)
  m.box(w-.427,.643,-.687,.433,.951,1.079,black)
  m.frame(w-.923,y,-.697,mid,()=>chair(m,false,false))
  m.tube([w-.414,1.216,-.717],[w-.511,1.082,-.718],.043,.047,black)
  for(let j=0;j<14;j++){
    const p=(a:number):V=>[w-.528+.158*Math.cos(a),1.187+.073*Math.cos(a),-.719+.172*Math.sin(a)]
    m.tube(p(j*pi/7),p((j+1)*pi/7),.014,.014,black,6)
  }
  m.post(x,y,.788,.973,.034,steel,8,.034,STEEL)
  m.box(x,y+1.054,.795,.229,.306,.124,black,PAINT)
  m.box(x,y+1.107,.722,.179,.141,.035,go?0x42bb57:0x408abe,145)
  m.box(x,y+.984,.721,.117,.055,.027,0xe5e9dc,STEEL)
}

export function drawCabin(m:Batch,t:Layover,bay=false){
  lowerDeck(m,t,bay)
  cab(m,t,bay)
  for(const r of busRows(t)){
    if(bay&&r.fold&&r.v>0)continue
    const w=spacing(r)
    m.frame(r.u,r.y,r.v,r.a,()=>{
      m.box(0,.291,0,r.n*w-.061,.102,.221,steel,STEEL)
      for(const k of [-1,1])m.box(k*r.n*.139,.158,0,.043,.319,.186,steel,STEEL)
      for(let j=0;j<r.n;j++)m.frame((j-(r.n-1)/2)*w,0,0,0,()=>chair(m,!!t.go,r.fold))
    })
  }
  const h=reach(t)
  for(const k of [-1,1]){
    m.box(0,h-.106,.675*k,t.w*2-1.34,.071,.282,grey,STEEL)
    for(let i=-2;i<=2;i++){
      m.box(i*2.151,h-.151,k*.675,1.948,.027,.109,0xffefd5,LIGHT)
      if(t.go)m.box(i*2.151,coach.upper-.102,k*.258,1.897,.024,.078,0xfff5e4,LIGHT)
    }
  }
}

export function passengerArea(site:CampusProps,t:Layover,glass:Batch){
  const bounds=t.stop===1262?site.physics.coach:site.physics.outdoor
  const fixtures:import('./actions.ts').ActionPoint[]=[]
  const {x,y,z,angle,go,w}=t,h=reach(t)
  const point=(u:number,v:number)=>local(x,z,angle,u,v)
  for(let i=-2;i<=2;i++){
    const [a,b]=point(i*2.151,0)
    site.gfx.air?.add(a,y+h-.155,b,3.474,1.077)
  }
  const line=(a:number,b:number,c:number,d:number,lo=-.146,hi=h,r=.038)=>
    bounds.line(point(a,b),point(c,d),r,y+lo,y+hi)
  const block=(u:number,v:number,w:number,d:number,lo:number,hi:number,a=0)=>
    bounds.box(...point(u,v),w,d,angle+a,y+lo,hi-lo,false)
  for(const k of [-1,1])line(w*k,-1.276,w*k,1.276)
  for(const k of [-1,1])for(const [l,r] of panels(t,k>0)){
    line(l,k*1.269,r,k*1.269)
  }
  for(const u of t.doors)line(u-t.span/2,1.274,u+t.span/2,1.274,doorCeiling(t),h)
  const wheel=go?w-2.798:w-2.633
  for(const k of [-1,1])if(!go||k>0)block(wheel,.937*k,1.163,.53,.091,1.021)
  block(w-.866,-.777,1.448,.971,0,1.654)
  block(t.doors[0]-.455,.788,.195,.123,.231,1.565)
  if(go){
    const {rail,top,foot,upper}=coach
    line(top,rail,foot,rail,.127,upper+.98)
    line(foot,-1.251,foot,rail,upper+.067,upper+.994)
    line(top,-1.251,top,rail,.184,upper-.301)
    line(-w+1.674,-1.278,-w+1.674,1.278,0,upper-.114)
  }
  // Keep each adjacent pair linked. The existing seated controls move
  // laterally to the window, and stand up in the original aisle position.
  for(const row of busRows(t)){
    const {a,n,u,v,y:base}=row,pitch=spacing(row)
    const seats=[]
    const walls=block(u,v,n*pitch-.023,.459,base,base+1.043,a)
    const bank=t.stop===1262&&row.fold?(v<0?'left':'right'):undefined
    if(bank)for(const wall of walls)flipParts.set(wall,bank)
    for(let j=0;j<n;j++){
      const [px,pz]=local(...point(u,v),angle+a,(j-(n-1)/2)*pitch,.021)
      const q=site.seat(px,y+base,pz,angle+a)
      if(bank)flipParts.set(q,bank)
      q.radius=1.122
      fixtures.push(q)
      seats.push(q)
    }
    for(let j=1;j<n;j++){
      seats[j-1].left=seats[j]
      seats[j].right=seats[j-1]
    }
  }
  const [px,pz]=point(t.doors[0]-.216,.089)
  const [cx,cz]=point(t.doors[0]-.455,.7045)
  const reader=site.interact(px,y+busAisle(go,0),pz,go?words('bus-interior.action.tap-presto-card'):words('bus-interior.action.tap-easygo-on-board'),note=>{
    note(1126,.058,.116,.34)
    if(go)note(1511,.046,.103,.477)
  },.989,'push',angle+pi)
  const pad=surface(undefined,reader,cx,y+busAisle(go,0)+1.107,cz,angle+pi,.179,.141,{effect:note=>{note(1126,.058,.116,0);if(go)note(1511,.046,.103,.137);return true}})
  reader.route13=t.stop===1262
  if(reader.route13)pad.support=()=>pad.center
  fixtures.push(reader)
  glass.frame(x,y,z,angle,()=>{
    const tint=go?0x93adba:0x506778
    for(const k of [-1,1]){
      for(const [a,b] of panels(t,k>0)){
        const l=Math.max(a,-w+(go?1.22:1.402))
        if(l>=b)continue
        const low=go?.955:1.278,top=go?1.989:2.531
        glass.face((l+b)/2,(low+top)/2,k*1.279,b-l,top-low,tint)
      }
      if(go)glass.face(0,3.356,k*1.283,w*2-.623,1.134,tint)
    }
    glass.face(w-.187,go?1.671:1.73,0,2.359,go?1.021:1.329,tint,0,mid)
    if(go)glass.face(w-.153,3.287,0,2.333,1.223,tint,0,mid)
  })
  return fixtures
}

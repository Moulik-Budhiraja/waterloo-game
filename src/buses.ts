import {stands,flipParts} from './things/grt-bus-fleet/stand.ts'
import {parts as reachParts} from './things/reach-and-press/fit.ts'
import {animated} from './things/night-light-rendering/anchors.ts'
import {travel} from './things/surface-weather-layer/vehicles.ts'
import * as T from 'three'
import {local} from './geo.ts'
import {busway} from './rail-line.ts'
import {Batch,PAINT,STEEL,type V} from './mesh.ts'
import {drawCabin,slopingRamp,panels,doorCeiling,passengerArea} from './bus-interior.ts'
import {accessDecks,coach,layovers,type Layover as Trip} from './terminal-plan.ts'
import type {Graphics} from './graphics.ts'
import type {CampusProps} from './site.ts'
const black=0x14181d,ink=0x090d10,rubber=0x242529,steel=0x899196,chrome=0xd1d1ce
const white=0xf4f4ee,blue=0x145293,slate=0x455461,grass=0x83be46,leaf=0x376344
const pi=Math.PI,half=pi/2
// The body stays level with the boarding floor. Each wheel follows the
// crossfall of the apron under its outer tread.
export function axleHeight(trip:Trip,x:number,sign:number){
  return busway.y(trip.u-trip.side*x,trip.v-trip.side*sign*1.276)+.027-trip.y+.509
}
function tyre(m:Batch,x:number,sign:number,trip:Trip){
  const {go}=trip,h=axleHeight(trip,x,sign)
  const wheel=(a:number,b:number,r:number,s:number,col:number,style=0)=>m.tube([x,h,a*sign],[x,h,b*sign],r,s,col,24,style)
  wheel(1.194,1.276,.501,.509,rubber)
  wheel(1.274,1.32,.501,.452,rubber)
  wheel(1.32,1.333,.451,.399,0x232323)
  wheel(1.301,1.337,.346,.335,chrome,STEEL)
  wheel(1.337,1.341,.294,.279,go?steel:0x9a9a98,STEEL)
  wheel(1.341,1.363,.189,.154,chrome,STEEL)
  wheel(1.363,1.39,.112,.113,steel,STEEL)
  for(let n=0;n<10;n++){
    const phi=n*pi*.2,c=Math.cos(phi),s=Math.sin(phi)
    for(const r of [.234,.131]){
      m.tube([x+r*c,h+s*r,1.341*sign],[x+r*c,h+s*r,(r>.21?1.349:1.37)*sign],r>.21?.031:.021,r>.21?.034:.021,r>.21?black:chrome,7)
    }
  }
  for(let n=0;n<12;n++){
    const t=pi*n/12,s=t+pi/12
    const p=(a:number):V=>[x+.539*Math.cos(a),.499+.539*Math.sin(a),sign*1.308]
    m.tube(p(t),p(s),.025,.027,go?leaf:white,6,PAINT)
  }
}
function side(m:Batch,gfx:Graphics,w:number,trip:Trip,right:boolean,mobile=false){
  const {go,express}=trip
  const v=1.291
  const flip=right?1:-1,angle=right?0:pi
  const label=(title:string,x:number,y:number,width:number,h:number,bg:number,fg:number)=>
    gfx.poster.sign(m,title,x,y,(v+.047)*flip,width,h,angle,bg,fg,'rail')
  const pane=(x:number,y:number,l:number,h:number,c:number,style=PAINT,d=.029,z=v)=>
    m.box(x,y,z*flip,l,h,d,c,style)
  const low=go?.955:1.278,top=go?1.989:2.531
  const start=-w+(go?1.22:1.402)
  const skin=(x:number,y:number,l:number,h:number,c:number)=>pane(x,y,l,h,c,PAINT,.096,1.241)
  for(const [l,r] of panels(trip,right)){
    const width=r-l,middle=(l+r)/2
    if(go)skin(middle,(low+.16)/2,width,low-.16,white)
    if(go&&l<start)skin((l+start)/2,(low+top)/2,start-l,top-low,white)
    const a=Math.max(l,start)
    if(a>=r)continue
    const n=Math.max(1,Math.round((r-a)/1.243)),span=(r-a)/n
    for(const y of [top-.035,low+.036])skin((a+r)/2,y,r-a,.072,black)
    for(let i=0;i<=n;i++)skin(a+i*span,(top+low)/2,.067,top-low,black)
    if(!go){
      skin((a+r)/2,top-.283,r-a,.032,black)
      if(!express){
        pane(middle,1.174,width,.147,blue)
        pane(middle,.896,width,.043,0xc99147)
        pane(middle,.863,width,.027,blue)
      }
    }
  }
  if(go){
    const len=2*w-.605
    skin(-.063,2.394,w*2-.137,.81,white)
    for(const y of [2.824,3.888])skin(-.031,y,len,.072,black)
    for(let j=0;j<=10;j++){
      const x=-.031+len*(j/10-.5)
      skin(x,3.356,.054,1.116,black)
      pane(x,3.751,.04,.039,chrome,STEEL,.021,1.322)
    }
    for(const k of [-1,1])skin(k*(w-.181),3.354,.295,1.149,leaf)
    skin(-.052,3.99,w*2-.13,.205,white)
    pane(-1.602,2.527,w*2-3.831,.38,grass)
    pane(-1.602,2.182,w*2-3.831,.295,leaf)
    pane(-1.51,.616,w*2-3.16,.634,leaf)
    const outside=1.318*flip
    for(let j=0;j<12;j++){
      const x=(j-6)*.778+.1
      const y1=2.522-.11*Math.max(0,x+1.9),y2=2.52-.11*Math.max(0,x+2.67)
      if(x>2.974)continue
      m.tube([x,y1,outside],[x+.784,y2,outside],.052,.047,white,5,PAINT)
    }
    const x=w-3.491
    m.frame(x,2.393,(v+.024)*flip,angle,()=>{
      for(const k of [-1,1]){
        m.tube([k*.321,0,.006],[k*.321,0,.024],.305,.305,leaf,26,PAINT)
        m.box(k*.321,0,.028,.608,.036,.019,white)
      }
      m.box(-.176,-.153,.023,.287,.282,.029,leaf)
      m.box(-.299,-.162,.04,.027,.288,.016,white)
    })
    for(let j=0;j<5;j++)pane(-w+.255+2.01*j,.669,.016,.528,black,0,.009,1.315)
    label('GO Transit',-w+2.591,2.181,1.034,.156,leaf,white)
  }else{
    if(!express){
      label('Grand River Transit',-w+2.188,1.177,2.062,.154,blue,white)
      label('GRT',.47,1.112,1.089,.356,white,blue)
    }
    label(trip.code,w-1.444,2.709,.554,.176,white,black)
    label('Region of Waterloo',w-3.213,2.708,1.499,.269,white,black)
  }
  if(right){
    for(const x of trip.doors){
      const {span}=trip,top=doorCeiling(trip)
      skin(x,(top+(go?2.746:2.54))/2,span,(go?2.746:2.54)-top,black)
      for(const k of [-1,1]){
        const u=x+k*span*.489
        pane(u,(top+.206)/2,.058,top-.201,black,PAINT,.147,1.258)
        const grip=u+k*.069
        m.tube([grip,.677,1.155],[grip,1.79,1.155],.024,.024,0xf7cc3c,8)
        if(trip.stop===1262)continue
        // Sliding plug leaves parked clear beside the opening.
        const wide=go?span*.426:span*.293
        const sign=x>w-1.68?-1:k
        const leafX=x+sign*(span/2+wide*((x>w-1.68&&k>0)?1.53:.5))
        pane(leafX,(top+.214)/2,wide,top-.214,black,PAINT,.042,1.35)
        pane(leafX,(top+.217)/2,wide-.061,top-.356,slate,47,.029,1.382)
        pane(leafX,1.156,wide-.046,.058,black,0,.033,1.408)
      }
      pane(x,.195,span+.069,.061,steel,STEEL,.082,1.332)
      pane(x,.205,span+.058,.016,0xf9ce33,0,.035,1.371)
    }
    if(!go&&!mobile)label(trip.head,w-3.129,2.254,1.536,.253,ink,0xf3a643)
  }
  if(go)for(let i=0;i<6;i++)pane(-w+.257+(w*2-.628)*i/5,go?3.83:2.743,.118,.063,0xe99827,145,.036,1.29)
  if(go)for(let i=0;i<11;i++)pane(-w+.638,1.512+.066*i,.91,.027,steel,STEEL,.019,1.301)
  for(const x of go?[w-2.798,-w+4.189,-w+2.689]:[w-2.633,-w+3.341])tyre(m,x,flip,trip)
}

export function bus(m:Batch,gfx:Graphics,trip:Trip,bay=false){
  const {go,w}=trip,h=go?coach.high:3.05
  m.box(-.097,.147,0,w*2-.218,.101,2.516,rubber)
  drawCabin(m,trip,bay)
  for(const right of [true,false])side(m,gfx,w,trip,right,bay)
  if(!go){
    if(!bay)gfx.poster.sign(m,trip.head,5.97,2.664,0,2.136,.286,half,ink,0xffac44,'rail')
    gfx.poster.sign(m,trip.code,6.122,.854,0,.468,.137,half,white,black)
    gfx.poster.sign(m,'Grand River Transit',-6.16,1.482,0,2.197,.263,-half,blue,white)
    return
  }
  m.box(-.115,h-.044,0,w*2-.213,.088,2.554,white,PAINT)
  m.box(-w*.326,h+.069,0,go?1.896:4.811,go?.093:.218,2.037,0xc1c8c8,STEEL)
  for(const k of [-1,1])m.box(-.173,h-.044,k*1.25,w*2-.373,.092,.079,white,PAINT)
  m.frame(w,0,0,half,()=>{
    m.box(0,.697,-.194,2.558,.891,.334,white,PAINT)
    m.box(0,.299,.018,2.642,.238,.212,go?steel:rubber)
    m.box(0,.692,.001,.653,.348,.034,white)
    const contours=go?[[.954,1.239,-.019],[1.279,1.234,.022],[2.013,1.222,.031],[2.197,1.222,.022],[2.657,1.207,.079],[3.39,1.203,.034],[3.742,1.17,-.107],[3.945,1.089,-.211],[4.091,1.072,-.349]]:
      [[.932,1.184,.024],[1.065,1.182,.031],[2.411,1.163,-.139],[2.992,1.067,-.332]]
    for(let j=1;j<contours.length;j++){
      const [yl,l,a]=contours[j-1],[yr,r,b]=contours[j]
      const bottom:V=[-l,yl,a],top:V=[-r,yr,b]
      const dark=j===1||(go?j===4:j===3)
      if(dark||go&&j===7)m.quad(bottom,[l,yl,a],[r,yr,b],top,black,PAINT)
      for(const k of [-1,1]){
        m.tube([k*l,yl,a],[k*r,yr,b],.051,.051,black,6)
        const u:V=[k*l,yl,a],v:V=[k*r,yr,b]
        const x:V=[k*1.284,yl,-.412],z:V=[k*1.284,yr,-.412]
        m.quad(k>0?u:x,k>0?x:u,k>0?z:v,k>0?v:z,white,PAINT)
      }
    }
    const d=go?.089:-.115
    m.box(0,go?2.432:2.664,d,2.22,.374,.079,ink)
    gfx.poster.sign(m,trip.head,0,go?2.432:2.664,d+.043,2.136,.286,0,ink,0xffac44,'rail')
    gfx.poster.sign(m,trip.code,go?.807:-.857,.874,.019,.479,.107,0,white,black)
    gfx.poster.sign(m,go?'GO':'GRT',0,.789,.041,.464,.18,0,white,go?leaf:blue,'rail')
    for(const k of [-1,1]){
      const a=k*1.086
      m.box(a,.623,.011,.302,.302,.061,0xbcc1c1,STEEL)
      m.tube([a,.589,.024],[a,.589,.083],.116,.107,steel,15,STEEL)
      m.tube([a,.589,.081],[a,.589,.101],.083,.088,0xffedc8,14,145)
      m.tube([a,.796,.02],[a,.796,.076],.062,.06,0xd67c17,12)
      m.tube([k*1.149,2.069,-.233],[k*1.53,2.119,.184],.031,.033,black,7)
      m.box(k*1.532,1.936,.153,.207,.397,.128,black)
      m.box(k*1.532,1.936,.086,.174,.346,.027,steel,STEEL)
      m.tube([k*.329,1.053,.061],[k*1.116,1.284,.056],.015,.015,black,7)
      m.tube([k*.489,1.129,.073],[k*.925,1.243,.056],.019,.019,ink,6)
      m.tube([k*.479,.22,.069],[k*.538,.909,.226],.027,.025,black,8)
      m.box(k*.855,.691,.27,.041,.409,.043,steel)
      m.box(k*.618,.826,.255,.566,.048,.048,steel)
    }
    for(const y of [.257,.491,.603])m.box(0,y,.217,1.447,.046,.051,black,STEEL)
    m.box(0,.383,.235,.389,.198,.02,0xd9e5eb)
    m.box(0,.367,.257,.292,.043,.017,blue)
  })
  m.frame(-w,0,0,-half,()=>{
    m.box(0,h*.5+.113,0,2.552,h-.249,.106,go?leaf:white,PAINT)
    m.box(0,h-.884,.067,2.258,.977,.097,black)
    m.face(0,h-.91,.124,2.117,.845,slate,47)
    gfx.poster.sign(m,go?'GO Transit':'Grand River Transit',0,h-1.633,.071,2.197,.263,0,go?leaf:blue,white)
    for(const k of [-1,1])for(let i=0;i<3;i++)m.tube([k*1.094,.491+.216*i,.057],[k*1.094,.491+.216*i,.115],.091,.091,i===2?0xc47a22:0xed2729,10,i===0?145:PAINT)
    for(let i=0;i<6;i++)m.box(0,.511+.063*i,.082,1.614,.031,.031,steel,STEEL)
    m.box(0,.313,.051,2.612,.189,.151,black)
  })
}
export function buses(site:CampusProps,glass:Batch){
  for(const trip of layovers){
    const {x,z,v,y,angle,go,w}=trip
    if(trip.stop===1262){
      movingCoach(site,trip)
      continue
    }
    if(!go){
      const fallback=new T.Group(),windows=new Batch(),body=new Batch()
      const points=passengerArea(site,trip,windows)
      body.frame(x,y,z,angle,()=>bus(body,site.gfx,trip))
      fallback.add(body.mesh(site.gfx.walls),windows.mesh(new T.MeshPhongMaterial({
        color:0xa0bdc0,transparent:true,opacity:.399,side:T.DoubleSide,depthWrite:false
      }),false))
      site.group.add(fallback)
      stands(site.coachGroup).set(trip,{fallback,parent:site.group,points,x,y,z})
      continue
    }
    passengerArea(site,trip,glass)
    site.add(x,z,m=>m.frame(x,y,z,angle,()=>{
      bus(m,site.gfx,trip)
      const d=w+.371,k=v<10?-1:1
      const p=(a:number,b:number):V=>[a,.0013+k*(.00205*a-.01217*b),b]
      m.quad(p(-d,1.487),p(d,1.487),p(d,-1.487),p(-d,-1.487),0x95918a,49,[0,0,1,1])
    }))
  }
}

// Model the first 23 m of the pullout, stopping short of the 201.
// The GTFS trip has no in-terminal acceleration or door telemetry.
function movingCoach(site:CampusProps,t:Trip){
  const {x,y,z,u,v,angle,span}=t
  const windows=new Batch(),body=new Batch(),group=site.coachGroup
  animated.set(group,'coach')
  travel(group,x,y+3.3,z)
  const bounds=site.physics.coach
  const existing=new Set([...bounds.grid.cells.values()].flat())
  const points=passengerArea(site,t,windows)
  body.frame(x,y,z,angle,()=>bus(body,site.gfx,t))
  const fallback=new T.Group()
  group.add(fallback)
  stands(group).set(t,{fallback,parent:group,points,x,y,z})
  fallback.add(body.mesh(site.gfx.walls),windows.mesh(new T.MeshPhongMaterial({
    color:0xa0bdc0,transparent:true,opacity:.399,side:T.DoubleSide,depthWrite:false
  }),false))
  site.group.add(group)
  const walls=[...new Set([...bounds.grid.cells.values()].flat())].filter(w=>!existing.has(w))
  const owned=new Set(walls)
  const ramps=new Batch()
  ramps.frame(x,y,z,angle,()=>{for(const d of t.doors)slopingRamp(ramps,t,d)})
  const rampMesh=ramps.mesh(site.gfx.walls)
  fallback.add(rampMesh)
  const doors=t.doors.map(d=>{
    const leaves=new Batch()
    leaves.frame(x,y,z,angle,()=>{
      for(const k of [-1,1]){
        const a=d+k*span/4,h=doorCeiling(t)-.216
        leaves.box(a,.216+h/2,1.302,span/2,h,.041,black)
        leaves.box(a,.216+h/2,1.302,span/2-.075,h-.163,.056,slate,47)
        leaves.box(a,1.156,1.302,span/2,.057,.071,black)
      }
    })
    const obj=leaves.mesh(site.gfx.walls)
    obj.visible=false
    fallback.add(obj)
    return {obj,d}
  })
  let distance=0,folds=0,rearShut=false
  site.route13=(shift,p,seat)=>{
    const now=shift.now,service=shift.service()
    let i=service.length
    while(i&&service[i-1].time>now)i--
    const last=service[i-1]
    const departure=shift.aboard?service.find(b=>b.id===shift.aboard):last
    const elapsed=departure?now-departure.time:-1
    const next=shift.boarding()
    const network=shift.network
    const moving=network?network.distance>0:elapsed>=0&&(!next||!!shift.aboard)
    let seconds=moving?Math.min(10,elapsed):0

    // Let a passenger disembark once the simulated pullout is complete.
    let shut=network?!network.open:moving?seconds<10||!shift.aboard:!next&&!shift.aboard
    const equipment=accessDecks.get(t)
    if(equipment){
      const a=equipment.read()
      if(equipment.site.automatic)equipment.site.manualRear=moving&&!!shift.aboard&&(network?network.open:distance>=23)
      shift.capacity=a.capacity
      // Admission can end while the doorway is occupied. Keep an exit, not a ride.
      if(equipment.site.automatic&&shut&&a.open&&!a.deploy&&
        !(network?.distance===0&&!shift.aboard&&shift.inside(p)))equipment.operate('close')
      // A clock jump can request motion, but never complete a stroke.
      if(moving&&distance<23&&!a.ready)seconds=10*Math.acos(1-2*distance/23)/Math.PI
      else if(equipment.site.automatic&&!shut&&!a.open&&!a.blocked)equipment.operate('open')
      shut=!equipment.passage()
    }
    const d=network?network.distance:23*(1-Math.cos(Math.PI*seconds/10))/2
    const banks=equipment?.banks
    const mask=(banks?.left.fraction===1?1:0)+(banks?.right.fraction===1?2:0)
    const rearClosed=shut||!!equipment&&equipment.read().rearDoor!==1
    if(distance===d&&t.closed===shut&&folds===mask&&rearShut===rearClosed)return
    rearShut=rearClosed
    folds=mask
    distance=d
    t.closed=shut
    rampMesh.visible=!shut
    const [a,b]=busway.world(u-d,v),height=busway.y(u-d,v)+.042
    const dx=a-t.x,dy=height-t.y,dz=b-t.z
    if(shift.aboard){
      p.x+=dx;p.y+=dy;p.z+=dz
      if(seat){seat.x+=dx;seat.y+=dy;seat.z+=dz}
    }
    for(const q of points){
      const grid=site.points
      for(let i=Math.floor((q.x-2.35)/grid.size);i<=Math.floor((q.x+2.35)/grid.size);i++)
        for(let j=Math.floor((q.z-2.35)/grid.size);j<=Math.floor((q.z+2.35)/grid.size);j++){
          const cell=grid.at(i*grid.size,j*grid.size),index=cell?.indexOf(q)??-1
          if(cell&&index>=0)cell.splice(index,1)
        }
      q.x+=dx;q.y+=dy;q.z+=dz
      const part=reachParts.get(q)
      if(part){
        part.center.add(new T.Vector3(dx,dy,dz))
        part.face?.setPosition(part.center)
      }
      site.points.add(q,q.x,q.z,2.35)
    }
    t.x=a;t.y=height;t.z=b;t.u=u-d
    const offset=group.position.set(a-x,height-y,b-z)
    for(const [key,cell] of bounds.grid.cells){
      const keep=cell.filter(w=>!owned.has(w))
      if(!keep.length)bounds.grid.cells.delete(key)
      else if(keep.length!==cell.length)bounds.grid.cells.set(key,keep)
    }
    owned.clear()
    for(const w of walls){
      const bank=flipParts.get(w)
      if(bank&&banks?.[bank].fraction===1)continue
      owned.add(bounds.line([w.a[0]+offset.x,w.a[1]+offset.z],[w.b[0]+offset.x,w.b[1]+offset.z],
        w.r,w.base+offset.y,w.top+offset.y,w.camera))
    }
    for(const {obj,d} of doors){
      obj.visible=d<0?rearShut:shut
      if(obj.visible)owned.add(bounds.line(local(a,b,angle,d-span/2,1.274),local(a,b,angle,d+span/2,1.274),.04,height,height+2.3))
    }
  }
}

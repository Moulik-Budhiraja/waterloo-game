import {surveyOpening} from './things/room-plates/inventory.ts'
import {Room} from './room.ts'
import {BOARD,BRICK,CARPET,GLASS,LIGHT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {amber,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {along,bounds,boxRing,clamp,distSq,inRing,local,midpoint,segments,winding,type Pt,type Ring} from './geo.ts'
import {davisHalls} from './davis-halls.ts'
import {board,studyBooth} from './classroom.ts'
import {core,desk,hanging,studyCluster} from './library.ts'
import {concourse} from './davis-atrium.ts'
import {davisFloors} from './davis-floors.ts'
import {upperDavis,cimStudios,westWing} from './davis-offices.ts'

const aqua=0x125a7c,coral=0xb23934,mustard=0xd7a436
function surveyedRooms(r:Room) {
  const {m}=r,areas=r.plan.data.rooms,outer=r.outer
  const doors=areas.flatMap(a=>a.entries.map(p=>r.toRoom(p)))
  const edges=new Set<string>()
  const key=(p:Pt)=>Math.round(p[0]*16)+':'+Math.round(p[1]*16)
  const nearGate=(p:Pt)=>r.entrances.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<1.58)
  for(const room of areas){
    const {usage,ref,name}=room
    const points=room.p.map(p=>r.toRoom(p))
    if(points.length<3||name==='atrium'||usage==='corridor'||usage==='elevator')continue
    const [x,z]=midpoint(points),[x1,z1,x2,z2]=bounds(points),w=x2-x1,d=z2-z1
    const conf=usage==='conference',study=/study/i.test(name||''),hall=usage==='lecture'
    if(z>56||!r.inside(x,z)||z> -37.09&&z< -29.251&&x>4.1&&x<17.519)continue
    if(z< -46&&z> -73&&(x<1.633||x>42.31))continue
    if(conf||hall||study)r.zone(name||'DC '+ref,x,z,w,d)
    const candidates=[...segments(points,true)]
    const defaultEdge=!room.entries.length&&usage!=='stairs'&&w*d>6?
      candidates.filter(([a,b,len])=>len>1.75&&r.inside((a[0]+b[0])/2,(a[1]+b[1])/2,.98)).sort((a,b)=>b[2]-a[2])[0]:undefined
    const h=conf?3.584:hall?3.507:3.548
    let posted=false
    for(const e of candidates){
      const [a,b,len,yaw]=e
      const id=[key(a),key(b)].sort().join('|')
      if(edges.has(id)||!r.inside((a[0]+b[0])/2,(a[1]+b[1])/2,.12))continue
      edges.add(id)
      const open=doors.filter(q=>distSq(...q,a,b)<.051).map(q=>along(...q,a,b)*len)
      if(defaultEdge===e)open.push(len/2)
      for(const q of r.entrances)if(distSq(...q,a,b)<1.52)open.push(along(...q,a,b)*len)
      const clear=hall?1.08:conf?.828:.673
      const thick=conf?.098:.129
      let start=0
      for(const t of [...open.sort((a,b)=>a-b),len+clear]){
        const to=clamp(t-clear,0,len),from=start,length=to-from
        if(length>.038){
          const cp=local(...a,yaw,(to+from)/2,0)
          if(!nearGate(cp)){
            if(conf||study){
              for(const k of [.329,h-.61]){
                const hh=k<1?.653:1.22
                m.box(cp[0],k,cp[1],length,hh,.145,conf?teal:0xa88e75,conf?0:PLASTER,yaw)
              }
              r.glass.face(cp[0],(h-.561)*.5,cp[1],length,h-1.81,0x61b6ca,0,yaw)
              const n=Math.ceil(length/1.771)
              for(let j=0;j<=n;j++){
                const [u,v]=local(...a,yaw,from+j*length/n,0)
                m.box(u,h/2,v,.064,h,.143,conf?aqua:ink,0,yaw)
              }
              m.box(cp[0],1.24,cp[1],length,.079,.137,ivory,0,yaw)
            }else{
              m.box(cp[0],h/2,cp[1],length,h,thick,hall?0x9c5443:0xd8d7c9,hall?BRICK:PLASTER,yaw)
              m.box(cp[0],.091,cp[1],length,.182,.146,0x474844,0,yaw)
            }
            r.wall(local(...a,yaw,from,0),local(...a,yaw,to,0),.063,h)
          }
        }
        if(t<len+.02){
          const pos=local(...a,yaw,t,0)
          if(!nearGate(pos)){
            m.box(pos[0],(h+2.404)/2,pos[1],clear*2,h-2.404,.125,conf?aqua:0x867d68,PLASTER,yaw)
            m.box(pos[0],2.381,pos[1],clear*2+.084,.092,.19,ink,0,yaw)
            for(const j of [-1,1])if(t+clear*j>=0&&t+clear*j<=len){
              const [u,v]=local(...a,yaw,t+clear*j,0)
              m.box(u,1.176,v,.063,2.364,.163,aqua,0,yaw)
            }
            surveyOpening(r,{ref,name,x:pos[0],z:pos[1],yaw,clear,glazed:conf||study,ring:points},()=>{
              if(!posted&&(name||ref)){
                const label=name||'DC '+ref
                for(const j of [-1,1]){
                  const [u,v]=local(...pos,yaw,0,j*.101)
                  r.label(label,u,2.616,v,clear*2-.037,.292,yaw+(j>0?0:pi),ink,ivory)
                }
                posted=true
              }
            })
          }
        }
        start=Math.max(t+clear,start)
      }
    }
    if(w*d>3.5){
      // The upper edges of the partitions meet a dropped acoustic ceiling.
      m.slab(points,h-.012,0xdeddd6,PANEL,[],true)
      if(hall||conf)for(let i=x1+1.65;i<x2;i+=2.94)for(let j=z1+1.67;j<z2;j+=3.114){
        if(!inRing(i,j,points)||!r.inside(i,j,.794))continue
        m.box(i,h-.18,j,1.364,.228,.531,0xb8b9ba,STEEL)
        m.box(i,h-.304,j,1.297,.029,.467,0xfff1da,LIGHT)
      }
    }
    if(study&&w>3.12&&d>2.55){
      if(name==='Silent Study'){
        for(const u of [11.367,14.324,17.379,20.367])for(const v of [-19.321,-16.266])r.bench('carrel',u,v,0)
      }else if(name?.includes('Room'))r.bench('workstation',x,z)
    }else if(!usage&&!name&&w>2.231&&d>2.212&&room.entries.length&&r.inside(x,z,.84)){
      r.bench('workstation',x,z,half)
    }
  }
}

function eventRooms(r:Room) {
  davisHalls(r)
  board(r,22.812,-52.852,pi,4.964)
  r.block(22.812,-52.852,4.963,.147,0,2.412)
  for(const [x,z,a] of [[17.192,-55.801,.461],[21.217,-56.877,.255],[25.531,-57.533,-.061],[29.076,-59.412,-.29],[24.203,-60.184,-.455]]){
    r.pod(x,z,a)
    if(r.rnd()<.6)r.patron('study',...local(x,z,a,.512,-.817),a)
  }
  for(const [x,z] of [[12.572,-60.438],[15.752,-62.851],[19.832,-66.156],[14.978,-68.548],[17.125,-71.532]]){
    r.pod(x,z,-.054)
  }
  board(r,19.019,-62.471,half,2.865)
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const x=24.064+i*1.419,z=-69.728+j*1.576
    if(j>1&&i>3)continue
    r.prop('chair-grey',x,z,pi)
    r.block(x,z,.467,.459,0,.862,false)
  }
  board(r,25.007,-72.268,0,4.221)
}
function hood(r:Room,x:number,z:number,a:number){
  const [u,v]=local(x,z,a,0,.173)
  r.prop('hood',x,z,a)
  // The chair sits outside the curved side panels. A single tall
  // cuboid across its front makes the seated position invisible.
  r.block(u,v,1.128,1.174,a,.794,false)
  const edge=(s:number,t:number)=>r.world(...local(x,z,a,s,t))
  r.barriers.line(edge(-.558,-.379),edge(.558,-.379),.027,r.y,r.y+1.541,true,r.l)
  for(const s of [-.561,.561]){
    r.barriers.line(edge(s,-.368),edge(s,.206),.022,r.y,r.y+1.514,true,r.l)
    r.barriers.line(edge(s,.206),edge(s,.39),.021,r.y,r.y+1.286,true,r.l)
  }
  if(r.rnd()<.166)r.prop('laptop',x,z,a,.754,.817)
}
const arc=(t:number):Pt=>[29.014+.78*Math.cos((t-.19)*2*pi),-6.053+35.472*t]
function dcLibrary(r:Room){
  const {m}=r
  r.zone('Davis Centre Library',22.071,-1.579,66.71,69.576)
  r.carpet(26.558,-23.787,4.391,17.363,0x7d6f60,0,TILE)
  for(let i=0;i<40;i++){
    const p=arc(i/40),q=arc((i+1)/40)
    const a=Math.atan2(p[1]-q[1],q[0]-p[0])
    const w=Math.hypot(p[0]-q[0],p[1]-q[1])
    const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2
    r.carpet(x,z,w+.054,2.319,0xaea499,a,TILE,.014)
    for(const s of [-1,1])r.carpet(...local(x,z,a,0,1.18*s),w+.069,.086,0x553d31,a,TILE,.016)
  }
  // The main floor guide shows the circulation counter beside Silent Study,
  // banks of diagonal desks to its east and stack ranges across the centre.
  desk(r,25.721,-15.182,7.211,pi,'Library Services',0xba7544)
  r.plant(30.761,-14.926);r.plant(21.01,-11.863)
  for(const z of [-3.509,5.631,14.77,23.917]){
    for(let i=0;i<10;i++)r.shelf(10.261+1.541*i,z,6,half)
  }
  for(const x of [29.756,33.316])for(let i=0;i<6;i++){
    const u=i%3
    if(i<3)r.bench('workstation',x+u*1.398,-24.285,pi)
    else if(x>32)r.bench('workstation',x+u*1.398,-20.663,pi)
  }
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const x=32.633+3.188*j+i*.891
    const z=-3.717+i*6.024+(j%2===0?1.514:-1.417)
    if(x<41.552)r.pod(x,z,.557)
  }
  for(const x of [32.702,37.211])for(let i=0;i<4;i++)hood(r,x,30.613-1.135*i,-half)
  for(const x of [39.101,41.639])for(const z of [-21.011,-17.172,-13.192,-9.221])r.pod(x,z)
  // Back-to-back orange study carrels below the west roof lantern.
  for(const [i,x] of [1.011,4.134,4.981,8.172].entries()){
    for(const start of [-23.17,-15.354,-7.538,.278,8.094,15.91,23.726]){
      for(let j=0;j<5;j++){
        const z=start+j*1.135
        if(x>7&&z< -13.016||x<1.2&&[1.866,5.322,15.964,22.122,23.453,28.444].some(c=>Math.abs(z-c)<1.233))continue
        hood(r,x,z,i%2===0?half:-half)
      }
    }
  }
  for(let j=0;j<16;j++)hood(r,10.544+1.135*j,31.947,pi)
  for(let i=0;i<3;i++)studyCluster(r,19.879+i*2.671,-31.478,3)
  for(const x of [2.115,25.364,42.751])for(const z of [-7.934,3.927,14.737,29.399]){
    if(x<3)continue
    r.column(x,z,0xbdbdb5,.352)
  }
  for(let i=0;i<5;i++){
    r.shelf(46.357+i*1.727,9.145,6,half)
    r.shelf(46.357+i*1.727,17.817,6,half)
  }
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)r.pod(46.929+2.877*i+j*1.073,24.167+j*3.826,.611)
  for(let i=0;i<3;i++)r.patron('browse',12.641+i*3.084,-1.717+i*3.721,half)
  hanging(r,'Quiet study   ←',26.11,-9.761,pi,3.036,2.843,ink)
  hanging(r,'Atrium   ↑',26.771,-31.275,0,2.71,3.064)
}
function lower(r:Room){
  r.zone('Davis Centre Library · Lower level',22,0,65.665,64.937)
  for(let i=0;i<17;i++){
    const x=-5.043+i*3.218
    for(const z of [-18.426,-8.001,5.667,22.572]){
      if(z< -15&&x>28.243&&x<36.376)continue
      if(z===5.667&&(x<6||x>39))continue
      if(z===22.572&&Math.abs(i-13)<2)continue
      const count=z===5.667?11:z===22.572?10:7
      if(z===22.572&&i%4===1){
        for(const offset of [-3.72,0,3.72])r.pod(x,z+offset,half)
      }else r.shelf(x,z,count,half)
    }
  }
  for(const x of [2.687,40.913]){
    r.divider(x,5.763,11.474,half,0xd1cec6,1.642)
    for(const v of [1.713,9.871])r.bench('workstation',x+(x>30?-1:1)*1.016,v,x<10?half:-half)
    for(const v of [-20.411,-8.06,13.77,26.124])if(x>30&&v>-12||x<10&&v<0)r.column(x,v,0xb9b2a0,.356)
  }
  for(let i=0;i<12;i++){
    const x=10.225+i*2.479
    if(x>=34)continue
    r.pod(x,-30.524,half)
    if(i%3)r.bench('workstation',x,-26.757,pi)
  }
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    hood(r,-9.863+1.135*j,1.411+2.718*i,0)
    hood(r,49.356+1.135*j,2.048+2.718*i,pi)
  }
  for(const v of [-21.566,-12.143,-1.216,11.012,21.593,29.319]){
    r.pod(52.531,v,half)
    if(v< -10||v>17)r.pod(-8.117,v,half)
  }
  for(const v of [18.614,22.576,26.338,30.254])studyCluster(r,36.191,v,4)
  hanging(r,'LOWER LEVEL',31.317,-14.971,0,3.316,2.939)
  hanging(r,'Library   ↑',9.495,-28.323,half,3.104,2.871)
  r.patron('browse',26.012,-8.519,-half)
}

export function davis(r:Room){
  davisFloors(r)
  if(r.l.b.ref==='CIM')return cimStudios(r)
  if(r.level===0)return lower(r)
  if(r.level>1)return upperDavis(r)
  surveyedRooms(r)
  eventRooms(r)
  concourse(r)
  dcLibrary(r)
  westWing(r)
}

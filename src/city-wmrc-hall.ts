import {label as words} from './things/localized-text-system/city.ts'
import {local,segments,type Ring,type Pt} from './geo.ts'
import {STEEL,PAINT,STONE,TILE,PANEL,PLASTER,SLATS,WOOD,LIGHT} from './mesh.ts'
import {cup} from './furniture.ts'
import type {Room} from './room.ts'
import {teaMachines} from './city-counter.ts'
import {cafeChair,notice,panelLights,vend,serviceDesk} from './west-furnish.ts'
import {flight} from './stairs.ts'
import {across,along,siteWall,window,closed,passage,meetingRoom,bench,pi,half,ivory,iron,white,lightGrid,ink,birch,teal,alloy,concrete,rise} from './city-wmrc-kit.ts'

export const arenaEntry:Pt=[108.9745,94.6965]
const entryAngle=Math.atan2(7.435,6.635)
export const stairFoot=local(...arenaEntry,-entryAngle,0,-9.098)
const stairWidth=6.632
const cut=(u:number,v:number)=>local(...arenaEntry,-entryAngle,u,-v)

export function grandStairs(r:Room){
  const upper=!r.ground
  flight(r,{from:stairFoot,to:arenaEntry,width:stairWidth,lower:1,y:upper?-rise:0,rise,landing:1.49,
    steps:13,brushed:true,openRail:iron,edge:0x94857b,draw:!upper})
  const [a,b]=[cut(-stairWidth/2,0),cut(stairWidth/2,0)]
  for(let j=0;j<12;j++){
    const from=cut(0,9.098*j/12),to=cut(0,9.098*(j+1)/12)
    const y=r.y-(upper?rise:0)+rise*(1-(j+.5)/12)
    r.barriers.line(r.world(...from),r.world(...to),.074,y-.537,y+1.031,false,r.l)
  }
  if(upper){
    for(const [p,q] of [[[105.657,90.979],a],[b,[112.292,98.414]]] as [Pt,Pt][]){
      r.wall(p,q,.099,r.h)
    }
    return
  }
  const {m}=r
  const run=(9.098-1.49)*.5
  for(const side of [-1,1]){
    const u=side*(stairWidth/2+.168)
    const low=cut(u,9.098),high=cut(u,0)
    siteWall(r,low,high,concrete,rise,.341)
    m.frame(...[arenaEntry[0],0,arenaEntry[1]] as [number,number,number],pi-entryAngle,()=>{
      m.box(u,rise+.427,2.022,.371,.919,4.106,0xb7ab94,STONE)
    })
  }
  // The railing splits the six-metre flight into two independent walks.
  for(const side of [-1,1]){
    const u=.064*side
    let prev:Pt|undefined,y0=0
    for(const [d,h] of [[0,0],[run,rise/2],[run+1.49,rise/2],[9.098,rise]]){
      const p=cut(u,9.098-d)
      if(prev)m.tube([prev[0],y0+.942,prev[1]],[p[0],h+.942,p[1]],.031,.031,iron,6,STEEL)
      m.post(p[0],h-.01,p[1],.968,.031,iron,6,.031,STEEL)
      prev=p;y0=h
    }
  }
  const shell=[cut(-5.691,0),cut(5.691,0)]
  siteWall(r,shell[0],shell[1],0xd6cebe,rise,.261)
  m.frame(arenaEntry[0],rise,arenaEntry[1],pi-entryAngle,()=>{
    for(const s of [-1,1])m.box(s*4.777,1.759,0,2.033,3.522,.239,ivory,PLASTER)
    m.box(0,3.023,0,11.627,1.164,.241,ivory,PLASTER)
    for(const j of [-3,-2,-1,0,1,2,3])m.box(j*1.169,2.553,-.094,.108,.194,.084,0x397b8a,STEEL)
    r.label('Sun Life Financial   A R E N A',0,3.127,.14,9.14,.737,0,ivory,ink)
  })
}
function entryDoors(r:Room){
  const {m}=r
  for(const [u,z0,z1,x,doors] of [
    [119.68,77.17,86.968,122.18,[78.635,82.074,85.593]],
    [56.724,79.73,89.087,52.49,[82.206,86.069]]
  ] as [number,number,number,number,number[]][]){
    const head=3.188
    let prev=z0
    for(const v of doors){
      window(r,[u,prev],[u,v-1.039],head,.057,head-.126,alloy)
      passage(r,u,v,2.079,half,'',head)
      prev=v+1.039
    }
    window(r,[u,prev],[u,z1],head,.056,head-.126,alloy)
    for(const v of [z0,z1])window(r,[u,v],[x,v],head,.069,head-.126,alloy)
    m.box((u+x)/2,3.258,(z0+z1)/2,Math.abs(u-x),.108,z1-z0,white,STEEL)
    m.horizontal((u+x)/2,.021,(z0+z1)/2,Math.abs(u-x)-.421,z1-z0-.496,0x5a5a55,SLATS)
    lightGrid(r,(u+x)/2,(z0+z1)/2,1,z1-z0,3.187,1,2)
    for(const v of [z0+.673,z1-.728])m.box(u+(u<x?-.107:.107),1.126,v,.081,.236,.141,ink,STEEL)
  }
  // Tactile strip between entrances A and B.
  m.horizontal(88.156,.012,82.123,62.718,.309,0xb19d7f,TILE)
  for(let i=0;i<6;i++)m.horizontal(88.152,.016,82.004+i*.047,62.699,.018,0xd3c9ae,STEEL)
  for(const x of [58.334,80.012,102.198,117.058]){
    m.horizontal(x,.017,82.122,.788,.779,0x957c53,TILE)
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)m.post(x+i*.096,.017,82.12+j*.096,.012,.016,0xd8c193,5,.017,STEEL)
  }
}
function wayfinding(r:Room,x:number,name:string){
  const m=r.m
  for(const k of [-1,1])m.post(x,3.005,82.174+k*1.001,.992,.018,iron,5,.018,STEEL)
  m.box(x,2.864,82.174,.102,.52,2.794,teal,STEEL)
  for(const k of [-1,1])r.label(name,x+k*.061,2.864,82.174,2.739,.498,half*k,teal,ivory)
}

function eastCounter(r:Room){
  const m=r.m,x=118.845,z=98.794,w=7.173
  m.frame(x,0,z,half,()=>{
    m.box(0,.546,0,w,1.081,.978,0xb68452,WOOD)
    m.box(0,1.117,0,w+.094,.122,1.188,0xd3cec2,STONE)
    m.box(0,.127,.499,w,.254,.035,alloy,STEEL)
    m.box(0,.986,.517,w,.045,.051,0xf7c36b,LIGHT)
    for(let i=0;i<59;i++)m.box(i*.1197-3.498,.58,.495,.019,.714,.03,0x86613a,WOOD)
    m.box(0,1.537,-2.026,w,3.036,.198,white,PLASTER)
    m.box(0,.541,-1.613,w,1.081,.631,alloy,STEEL)
    m.box(0,1.106,-1.644,w+.04,.091,.721,ink,STEEL)
    m.box(0,3.197,-.633,w+1.03,.361,2.981,white,PANEL)
    const order=['Coffee','Bakery','Snacks']
    for(let j=0;j<3;j++){
      const u=(j-1)*2.072
      m.box(u,2.394,-1.826,1.723,.984,.108,ink,STEEL)
      r.label(order[j],u,2.552,-1.754,1.533,.27,0,0x162d32,ivory)
      for(let k=0;k<6;k++){
        const q=.876-.117*k
        m.face(u-.114,2.338-k*.056,-1.753,q,.018,ivory)
        m.face(u+.638,2.338-k*.056,-1.753,.117,.018,0xf4c87d)
      }
      m.box(u,2.992,-.346,1.217,.047,.12,0xffebbf,LIGHT)
    }
    teaMachines(m,-1.987,-1.625,2.58)
    // Bakery case under sloping glass.
    m.box(.543,1.214,0,2.676,.082,.727,ink,STEEL)
    for(let i=0;i<3;i++){
      const y=1.252+i*.217
      m.box(.541,y,-.014,2.624,.028,.678,alloy,STEEL)
      for(let k=0;k<11;k++){
        const u=.549+(k-5)*.231
        m.post(u,y+.017,-.092,.084,.092,0x814f29,8,.079)
        m.post(u,y+.017,.154,.079,.097,k%3?0xc67f44:0x9d6646,9,.076)
      }
    }
    m.box(.548,1.914,0,2.719,.084,.748,alloy,STEEL)
    m.box(.548,1.848,.241,2.619,.055,.111,0xffedce,LIGHT)
    for(const side of [-1,1])m.box(.548+side*1.321,1.554,.291,.041,.634,.046,alloy,STEEL)
    for(let k=0;k<4;k++)cup(m,-2.956+k*.162,1.182,.073)
  })
  r.glass.face(x+.303,1.564,z-.55,2.667,.657,0xa2b3b5,0,half)
  r.prop('display',x,101.162,-half,1.174)
  r.patron('counter',117.956,100.681,half)
  r.block(x,z,7.164,1.174,half,1.158,true)
  r.block(117.093,z,w,.796,half,3.064)
  r.counter(words('city-wmrc-hall.counter.order-coffee'),119.804,101.153,'coffee')
  r.counter(words('city-wmrc-hall.counter.get-a-muffin'),119.803,98.159,'snack')
  r.zone('Coffee shop',120.037,98.824,5.861,8.764)
  for(const [x,z] of [[125.363,100.993],[129.238,103.97]]){
    m.post(x,.022,z,.045,.363,iron,11,.344,STEEL)
    m.post(x,.054,z,.684,.044,alloy,7,.044,STEEL)
    m.post(x,.723,z,.056,.536,0xd6b389,16,.547,WOOD)
    r.block(x,z,1.05,1.05,0,.78,false)
    for(const j of [-1,1])cafeChair(r,x+.822*j,z,-j*half,iron)
  }
}

function memorial(r:Room){
  const x=106.37,z=82.151
  const m=r.m
  // Rounded sections on pins, modelled from the public lobby views.
  m.frame(x,0,z,.88,()=>{
    m.box(0,.062,0,2.167,.124,1.618,0x8e785e,STEEL)
    for(let i=0;i<6;i++){
      const t=i/5,u=(t-.5)*1.692,scale=.806+.284*Math.sin(t*pi),y=1.734-.391*t
      m.post(u,.092,.062,y-.503,.049,0x76573a,7,.049,STEEL)
      for(let j=0;j<9;j++){
        const a=j*pi/9,b=(j+1)*pi/9
        const sec=(side:number,d:number):[number,number,number]=>[u+side*.125,y+.738*scale*Math.cos(d),.112*Math.cos(d)+.744*scale*Math.sin(d)]
        for(const side of [-1,1]){
          const p=sec(side,a),q=sec(side,b)
          m.quad([p[0],p[1],-p[2]],[q[0],q[1],-q[2]],q,p,i%2?0xaf8c63:0xc7a578,STONE)
          m.quad(sec(-1,a),sec(-1,b),sec(1,b),sec(1,a),0x796451,STONE)
        }
      }
    }
    r.label('Etched into Memory',0,.409,.688,1.376,.191,0,iron,ivory)
  })
  r.block(x,z,2.166,1.633,.88,2.642,true)
}
export function lobby(r:Room){
  const m=r.m
  entryDoors(r)
  r.zone('West entrance',57.037,82.184,10.223,9.733)
  r.zone('Memorial lobby',112.77,83.397,19.827,13.983)
  r.zone('Concourse',79.69,82.274,42.333,5.161)
  // Back-of-house and program rooms under the seats at the north end.
  across(r,56.697,64.911,84.763)
  across(r,67.11,76.064,84.763)
  along(r,61.75,84.76,94.162)
  along(r,71.114,84.76,98.552)
  across(r,66.772,71.152,98.482)
  siteWall(r,[61.75,93.912],[66.912,98.582])
  passage(r,66.01,84.756,2.196,pi,'101   Program room')
  meetingRoom(r,'Program room 101',66.309,90.683,8.807,10.775,0,4,3)
  along(r,75.928,84.75,92.217)
  along(r,77.559,91.729,106.462,concrete,3.421)
  along(r,81.722,91.729,106.462,concrete,3.421)
  passage(r,79.644,91.729,4.163,pi,'Ice level')
  panelLights(r,79.647,98.374,1,4,0,3.398,2.914)
  m.box(79.644,3.061,98.317,4.165,.174,13.61,white,PANEL)
  across(r,75.917,77.559,91.729)
  across(r,81.722,83.471,91.729)
  along(r,83.432,84.75,92.189)
  across(r,83.381,102.276,84.763)
  along(r,102.32,84.813,91.268)
  siteWall(r,[102.316,91.128],[106.697,94.693])
  serviceDesk(r,93.662,79.667,0,5.672,'Guest services')
  for(const [x,z,w] of [[90.749,84.287,4],[99.095,84.289,3],[62.515,80.212,3],[70.153,80.191,3]])bench(r,x,z,z>82?pi:0,w)
  for(const [x,name] of [[72.548,'Dressing rooms'],[86.668,'First aid'],[94.116,'Washrooms'],[96.886,'Washrooms']] as const)closed(r,x,84.604,pi,name)
  for(const [x,name] of [[60.847,'Activity court    →'],[89.831,'←    Swimplex'],[103.087,'Arena    →']] as const)wayfinding(r,x,name)
  panelLights(r,81.174,82.014,14,1,3.689,1,4.114)
  notice(r,58.476,84.621,2.974,pi,'Community')
  vend(r,87.675,84.173,pi,false)
  memorial(r)
  eastCounter(r)
  // High glazed east front and the forum between reception and court.
  for(const [x,z] of [[107.654,77.407],[113.472,74.03],[119.438,75.137],[119.023,90.24],[125.626,97.795]]){
    m.post(x,0,z,7.311,.173,white,12,.173,PAINT)
    r.barriers.circle(...r.world(x,z),.174,r.y-.047,7.453,true)
    m.post(x,.048,z,.211,.187,alloy,10,.187,STEEL)
  }
  for(let i=0;i<5;i++){
    const x=106.88+i*2.957
    m.box(x,6.962,82.219,.146,.19,17.372,white,STEEL)
    for(const side of [-1,1])m.box(x,6.816,82.167+side*4.366,.079,.103,3.453,0xfff8e7,LIGHT)
  }
  r.plant(117.242,88.433,true,1.152)
  r.plant(110.826,74.494)
  r.plant(116.186,103.656)
  for(const [x,z] of [[111.671,77.448],[114.079,77.448]])bench(r,x,z,0,3)
}

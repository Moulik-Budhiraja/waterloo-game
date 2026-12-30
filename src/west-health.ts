import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {inRing,local,segments,type Pt,type Ring} from './geo.ts'
import {LIGHT,PANEL,PLASTER,STEEL,TILE,WOOD,SLATS} from './mesh.ts'
import {desks} from './health-furniture.ts'
import {copier} from './office-print.ts'
import {partition,locked,storey} from './west-college.ts'
import {softSeat,panelLights,notice,pendant} from './west-furnish.ts'
import {cream,iron,half,pi} from './west-shell.ts'
import {circulation,foyerCut,reception,towerCut,windowSeats} from './west-health-lobby.ts'
import {hsAngle,hsGround,hsUpper,hsRise,pondAt} from './west-health-plan.ts'
import type {Room} from './room.ts'

const silver=0xa8adb1,sky=0x276d99,wheat=0xc0a45f,green=0x679067,white=0xebece8,plum=0x895878
const birch=0xb59c7b,marine=0x416575

// The public circulation bands follow HS-01 and HS-02. Clinical spaces
// off the public halls end at the closed doors shown in the drawings.
function offices(r:Room,a:Pt,b:Pt,ids:string[],c:number,depth:number,ceiling=r.h){
  const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),w=Math.hypot(a[0]-b[0],a[1]-b[1])
  partition(r,a,b,white,PLASTER,ceiling)
  const [x,z]=local(...a,angle,w*.5,-depth*.5)
  r.block(x,z,w,depth,angle,ceiling)
  for(const [i,id] of ids.entries()){
    const [u,v]=local(...a,angle,(i+.47)*w/ids.length,.114)
    locked(r,u,v,angle,id,birch,.938)
    r.m.frame(u,0,v,angle,()=>{
      r.m.box(.659,1.465,.032,.247,.278,.069,c)
      r.label(id,.659,1.476,.071,.234,.149,0,c,white)
      r.m.box(-.6,1.19,.008,.076,2.389,.062,c)
    })
  }
}

function southClinic(r:Room){
  const {m}=r
  const hall=-12.377
  r.zone('Health Services',-.07,hall,58.214,2.131)
  offices(r,[-29.468,-13.56],[-1.444,-13.56],
    ['1321','1319','1317','1315','1307','1306','1904','1903','1902','1309'],sky,4.652)
  offices(r,[-6.063,-11.126],[-26.783,-11.126],['1409','1411','1413','1415','1417','1419'],green,4.028)
  offices(r,[26.783,-11.126],[6.057,-11.126],['1519','1517','1515','1513','1511','1509','1507'],plum,4.028)
  partition(r,[-6.052,-11.116],[-6.052,-7.216])
  partition(r,[6.057,-11.116],[6.057,-7.216])
  for(const k of [-1,1]){
    const center=17.654*k
    r.zone(k<0?'West hall':'East hall',center,-5.588,23.024,2.686)
    const range=k<0?[-29.444,-5.497]:[5.497,29.444]
    const ids=k<0?['1408','1410','1412','1916','1416']:['1516','1918','1512','1510','1508']
    offices(r,[range[1],-3.412],[range[0],-3.412],ids,k<0?green:plum,3.411)
    m.horizontal(center,.007,-5.262,23.457,.111,k<0?green:plum)
    panelLights(r,center,-5.386,7,1,3.321,1)
    partition(r,[k*6.014,-7.107],[k*26.783,-7.107])
    partition(r,[k*26.783,-7.149],[k*26.783,-11.113])
  }
  r.zone('South hall',0,-3.673,10.814,4.439)
  offices(r,[5.5,-1.687],[-5.5,-1.687],['1506','1504','1502','1807','1402','1404','1406'],marine,3.401)
  for(const k of [-1,1])partition(r,[k*5.498,-1.691],[k*5.498,-3.418])
  panelLights(r,0,-4.213,2,1,4.441,1)
  panelLights(r,0,hall,17,1,3.336,1)
  windowSeats(r)
  desks(r).fountain(-12.93,-13.4695,0)
  copier(r,26.226,-13.401,boardText('city.counter.print-a-health-services-map'))
  notice(r,27.973,-13.781,2.357,0,'CAMPUS WELLNESS')
  for(let i=0;i<3;i++){
    const x=8.711+i*4.714
    m.box(x,2.944,-13.914,1.893,.386,.167,plum)
    r.label('EAST',x,2.949,-13.823,1.543,.244,0,plum,white)
  }
}

function waterClinic(r:Room){
  const {m}=r,a=hsAngle,p=pondAt,h=2.752
  const old:Ring=hsGround.slice(15,31)
  m.slab(old,h,white,PANEL,[],true)
  const before=r.headroom
  r.headroom=(x,z,y)=>inRing(x,z,old)?h:before(x,z,y)
  // Two branches of the old hallway flank the central waiting room.
  for(const [start,end,colour,n] of [[-39.861,-18.751,sky,1100],[-9.65,7.354,wheat,1200]]){
    const t=(start+end)*.5,lights=Math.round((end-start)/3)
    const ids=Array.from({length:6},(_,i)=>String(n+2*i+1))
    r.zone(n===1100?'West clinic hallway':'East clinic hallway',...p(t,-38.102),end-start,2.217,a)
    offices(r,p(start,-39.451),p(end,-39.451),ids,colour,6.456,h)
    offices(r,p(Math.min(6.586,end),-36.802),p(Math.max(-35.811,start),-36.802),
      ids.map(x=>String(+x+1)).reverse(),colour,7.043,h)
    partition(r,p(n===1100?end:start,-39.451),p(n===1100?end:start,-46.092),white,PLASTER,h)
    partition(r,p(n===1100?end:start,-36.802),p(n===1100?end:start,-28.864),white,PLASTER,h)
    m.frame(0,0,0,a,()=>{
      for(let j=0;j<lights;j++){
        m.box(t+((j+.5)/lights-.5)*(end-start),2.693,-38.3,1.264,.071,.303,0xfef9e5,LIGHT)
      }
      m.horizontal(t,.014,-39.172,end-start,.091,colour)
    })
  }
  r.zone('Pond lounge',...p(-13.737,-47.588),8.455,8.986,a)
  for(let j=0;j<5;j++){
    const u=-17.052+j*1.692
    softSeat(r,...p(u,-47.033),a+pi,j%2===0?marine:green)
    softSeat(r,...p(u,-41.277),a,j%2===0?green:marine)
  }
  for(let k of [-1,1]){
    r.plant(...p(-13.67+4.208*k,-51.671))
    const u=-13.641+k*3.337
    m.frame(0,0,0,a,()=>{
      m.box(u,.436,-49.231,.624,.032,.527,0xb09068,WOOD)
      m.box(u,.211,-49.231,.381,.425,.291,0x735e43,WOOD)
    })
    r.block(...p(u,-49.231),.63,.535,a,.457)
  }
  // Trim the end of the wing around the triangular court, preserving
  // the diagonal access route from each lobby entrance.
  m.frame(0,0,0,a,()=>{
    for(let j=0;j<6;j++){
      m.box(-13.838,2.684,-32.189-j*2.751,1.364,.054,.46,0xf6faec,LIGHT)
    }
    m.horizontal(-13.721,.007,-43.815,7.519,10.783,0x8d9288)
  })
  r.label('CAMPUS WELLNESS',-11.361,2.161,-32.937,3.728,.282,0,sky,white)
}

function waiting(r:Room){
  const {m}=r
  r.zone('West waiting area',-14.22,-22.613,6.274,8.4)
  for(let i=0;i<4;i++){
    softSeat(r,-16.988,-25.691+1.472*i,half,i%2===1?sky:green)
    softSeat(r,-11.81,-25.61+1.491*i,-half,sky)
  }
  r.plant(-16.794,-19.212)
  panelLights(r,-14.146,-22.52,1,3,1,2.264)
  r.zone('East lobby',-1.082,-18.701,4.591,10.166)
  for(const x of [-1.021,.306])pendant(m,x,-16.616,r.h,3.191,.245)
  m.box(.21,3.119,-15.324,1.466,.365,.181,sky)
  r.label('EXIT',.21,3.114,-15.222,1.286,.239,0,0x256955,white)
  panelLights(r,-.27,-20.146,1,2,1,3.881)
}

function second(r:Room){
  const {m}=r
  const desk=desks(r)
  r.zone('Health Services offices',-13.711,-12.186,30.532,2.611)
  offices(r,[-29.466,-13.668],[-7.163,-13.668],['2329','2327','2325','2323','2321','2319','2317'],sky,4.494)
  offices(r,[-4.91,-11.13],[-28.523,-11.13],['2306','2310','2312','2314','2316','2318','2320','2324','2326','2328'],green,4.43)
  partition(r,[-4.887,-11.143],[-4.887,-6.614],white)
  partition(r,[-7.158,-13.693],[-7.158,-18.262],white)
  // Meeting room facing the pond. Its long windows and overhanging floor
  // are separate from the lower, one-storey rooms on the car park side.
  r.zone('Meeting room 2302',8.272,-12.433,10.679,11.227)
  partition(r,[2.839,-18.214],[2.839,-15.592],white)
  partition(r,[2.839,-13.445],[2.839,-6.733],birch,SLATS)
  r.label('HS 2302',2.733,1.692,-13.147,1.027,.205,-half,sky,white)
  desk.meeting(8.563,-12.737,half,12,6.781,1.973,0xbe9a6b,'black')
  desk.whiteboard(3.017,-10.712,half,3.063,true)
  r.plant(12.821,-7.636)
  r.plant(12.795,-15.472)
  panelLights(r,8.269,-12.491,3,3,3.462,3.412)
  m.horizontal(8.293,.005,-12.47,10.423,11.199,0x90948b)
  softSeat(r,-3.377,-7.376,pi,green)
  softSeat(r,-2.169,-7.376,pi,sky)
  softSeat(r,-.816,-7.376,pi,green)
  notice(r,2.689,-9.512,2.389,-half,'CAMPUS WELLNESS')
  r.block(2.689,-9.512,2.441,.148,-half,2.251)
  r.plant(1.679,-7.467)
  panelLights(r,-13.179,-12.286,10,1,3.036,1)
  panelLights(r,-1.059,-14.293,2,2,2.844,2.491)
  const p=pondAt
  r.zone('North lobby',...p(-13.141,-25.06),9.498,13.724,hsAngle)
  offices(r,p(-17.165,-18.215),p(-17.165,-28.804),['2907','2906','2206','2204'],sky,4.811)
  partition(r,p(-17.145,-28.808),p(-19.638,-28.808))
  partition(r,p(-17.159,-18.21),p(-23.07,-18.21))
  // The older upper wing is staff space beyond the controlled doorway.
  partition(r,p(-19.768,-31.743),p(-7.837,-31.743),white)
  locked(r,...p(-9.645,-31.616),hsAngle,'2817',0xa09783,1.253)
  r.label('STAFF',p(-10.371,-31.53)[0],1.624,p(-10.371,-31.53)[1],.501,.151,hsAngle,sky,cream)
  for(let j=0;j<5;j++)softSeat(r,...p(-8.612,-26.45+j*1.372),hsAngle-half,j%2?green:marine)
  for(const z of [-30.177,-27.427]){
    const q=p(-15.199,z)
    r.plant(...q)
  }
  m.frame(0,0,0,hsAngle,()=>{
    for(let i=0;i<4;i++)m.box(-12.816,3.408,-29.814+2.761*i,1.021,.071,.267,0xfff5da,LIGHT)
  })
}
export function hsInterior(r:Room){
  const up=r.level===2,p=up?hsUpper:hsGround
  const cuts=[foyerCut,towerCut]
  storey(r,p,up?3.721:hsRise-.144,up?0xb8bcbc:0xc9c6b9,TILE,up?cuts:[],up?[]:cuts)
  if(up)for(const [a,b] of segments(p,true))r.wall(a,b,.146)
  else r.headroom=(x,z)=>cuts.some(q=>inRing(x,z,q))?7.754:r.h
  circulation(r)
  if(up)second(r)
  else{
    southClinic(r)
    waterClinic(r)
    reception(r)
    waiting(r)
  }
}

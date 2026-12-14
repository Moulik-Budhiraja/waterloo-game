import {local,random,sampleLine,segments,type Pt,type Ring} from './geo.ts'
import {Batch,LIGHT,PAINT,STEEL,STONE,tint,type V} from './mesh.ts'
import {arc,bench,charcoal,fixture,stripe} from './park-kit.ts'
import {median,medianLights,walkCycle,walkPoint,walkYaw} from './park-plan.ts'
import type {CampusProps} from './site.ts'
const pi=Math.PI,black=0x292d2c,cream=0xf3ecd9,blue=0x204c92

function routeIcon(m:Batch,cycle:boolean){
  m.tube([0,0,0],[0,0,.041],.235,.235,0xebe8d4,20,PAINT)
  m.tube([0,0,.039],[0,0,.05],.223,.223,blue,20,PAINT)
  const line=(x:number,y:number,u:number,v:number,r=.009)=>m.tube([x,y,.056],[u,v,.056],r,r,cream,5,0,false)
  if(cycle){
    for(const side of [-1,1])for(const [p,q] of segments(arc(side*.096,-.031,.062,16)))line(...p,...q,.007)
    line(-.096,-.032,-.036,.049);line(-.096,-.032,.017,-.032)
    line(.096,-.032,.049,.097);line(.049,.097,.085,.097)
    line(-.036,.049,.061,.049);line(.017,-.032,-.048,.077);line(.017,-.032,.062,.048)
    line(-.067,.077,-.029,.077)
  }else{
    m.tube([-.019,.128,.052],[-.019,.128,.063],.031,.031,cream,10)
    line(-.019,.083,-.017,-.007,.021)
    line(-.011,.061,.074,.002,.013);line(-.019,.061,-.106,.014,.013)
    line(-.017,-.007,.053,-.128,.014);line(-.017,-.007,-.096,-.124,.014)
  }
  line(-.038,-.162,.038,-.162,.008)
}

function doubleLight(site:CampusProps,u:number,i:number){
  const p=median(u),h=5.316
  const y=fixture(site,p,walkYaw,m=>{
    m.post(0,-.133,0,.412,.287,0xaaa99f,14,.255,STONE)
    m.post(0,.267,0,.138,.13,black,10,.126)
    m.post(0,.359,0,h-.365,.084,black,10,.063,STEEL)
    for(const s of [-1,1]){
      m.tube([0,h-.204,0],[0,h-.052,.636*s],.048,.044,black,8)
      m.box(0,h-.035,.625*s,.471,.115,.686,black,STEEL)
      m.box(0,h-.108,.679*s,.321,.039,.494,0xe7e7d4,LIGHT)
    }
    m.box(0,h-.022,0,.167,.103,.176,black)
    if(i%3===0){
      // Small blue cycle / pedestrian disks face both approaching paths.
      for(const s of [-1,1]){
        m.box(0,2.757,.252*s,.078,.056,.541,black)
        for(const side of [-1,1])
          m.frame(.034*side,2.757,.423*s,side*pi/2,()=>routeIcon(m,s===1))
      }
    }
    if(i%4===2){
      for(const y of [3.448,4.764])m.tube([0,y,0],[0,y,.878],.029,.023,black)
      for(const s of [-1,1])m.frame(.014*s,4.111,.496,s*pi*.5,()=>{
        m.face(0,0,0,.681,1.295,0x507782)
        m.face(0,-.358,.003,.68,.571,0xdad5ac)
        site.gfx.poster.sign(m,'Waterloo',0,-.35,.007,.604,.132,0,0xdad5ac,0x263f46)
        m.tube([0,.235,.002],[0,.235,.009],.175,.175,0xebc466,15)
      })
    }
  })
  site.physics.outdoor.circle(...p,.23,y-.18,h+.24)
  for(const s of [-1,1]){
    const [x,z]=local(...p,walkYaw,0,.679*s)
    site.gfx.air?.add(x,y+h-.113,z,9.429,.982,true)
  }
}

function meadow(site:CampusProps){
  // Narrow ribbons of switchgrass and small summer flowers between the
  // paths. Leave all flush crossing aprons clear.
  for(const [j,start] of [-140,-116,-82,-58,-34,-10,14,38,62,86,110,134,158].entries()){
    site.add(...median(start+9),m=>{
      const rnd=random(217+j)
      for(let i=0;i<34;i++){
        const u=start+rnd()*22.4
        if([-90,-.18,36.7,162.4].some(t=>Math.abs(t-u)<4.3))continue
        const [x,z]=local(...median(u),walkYaw,0,(rnd()-.5)*.832)
        const h=.235+rnd()**2*.391,y=site.plan.terrain.at(x,z)
        for(let k=0;k<5;k++){
          const a=k*2.51,s=.113+rnd()*.125
          const top:V=[x+s*Math.cos(a),y+h*(.61+.44*rnd()),z+s*Math.sin(a)]
          const dx=.029*Math.sin(a),dz=.03*Math.cos(a),col=tint(0x64813d,.74+.47*rnd())
          const A:V=[x-dx,y-.063,z+dz],B:V=[x+dx,y-.06,z-dz]
          m.tri(A,B,top,col)
          m.tri(B,A,top,col)
          if(k===0&&i%5===0)m.post(top[0],top[1],top[2],.053,.033,i%3?0xe9b746:0xe4d6ae,5,.011)
        }
      }
    })
  }
}
function cyclePaint(site:CampusProps){
  const yellow=0xe3bc50
  for(const [a,b,len,yaw] of segments(walkCycle)){
    const p=local(...a,yaw,len*.5,0)
    if(len<8&&Math.hypot(a[0]-705,a[1]-176)<7)continue
    site.add(...p,m=>stripe(site,m,[a,b],.102,yellow,.027,1.22))
  }
  // Arrows and bicycle stencils on both approaches, mirrored for right-hand travel.
  for(const d of [24,78,111,157,205,244,296,328]){
    const p=sampleLine(walkCycle,d),q=sampleLine(walkCycle,d+.66)
    const yaw=Math.atan2(p[1]-q[1],q[0]-p[0])
    site.add(...p,m=>{
      for(const side of [-1,1]){
        const mark=(path:Ring,w:number)=>stripe(site,m,path.map(([x,z])=>local(...p,yaw,x*side,(z+.917)*side)),w,cream,.032,.484)
        for(const i of [-1,1])mark(arc(i*.501,0,.234,16),.037)
        mark([[-.501,0],[-.131,-.189],[.155,0],[-.501,0]],.042)
        mark([[-.131,-.189],[.327,-.189],[.155,0],[-.131,-.189],[-.233,-.286]],.042)
        mark([[.501,0],[.249,-.282],[.453,-.296]],.043)
        mark([[1.23,0],[2.286,0]],.087)
        mark([[1.94,-.245],[2.29,0],[1.94,.245]],.083)
      }
    })
  }
}

function wayfinding(site:CampusProps,p:Pt,yaw:number,main:boolean){
  const y=fixture(site,p,yaw,m=>{
    m.post(0,-.17,0,3.31,.051,0x9a9b92,9,.051,STEEL)
    const labels=main?
      [['Laurier-Waterloo Park','ION Station  100 m'],['Seagram Drive','130 m'],['Uptown Waterloo','1 km']]:
      [['Eby Farm','Playground'],['Seagram Drive','Laurel Trail'],['Uptown Waterloo','Silver Lake']]
    for(const [i,[name,dist]] of labels.entries()){
      m.frame(0,2.881-i*.37,0,[pi*.5,0,pi][i],()=>{
        m.box(.593,0,0,1.038,.341,.053,0xb8bdc4,STEEL)
        m.tri([1.092,-.173,.031],[1.319,0,.032],[1.092,.171,.031],cream)
        m.tri([1.087,-.146,.034],[1.279,0,.035],[1.087,.146,.034],blue)
        site.gfx.poster.sign(m,name,.599,.073,.033,1.026,.166,0,blue,cream)
        site.gfx.poster.sign(m,dist,.599,-.086,.033,1.026,.152,0,blue,cream)
        m.post(.08,-.117,0,.245,.045,charcoal)
      })
    }
  })
  site.physics.outdoor.circle(...p,.054,y-.22,3.39)
}

export function promenade(site:CampusProps){
  for(const [i,u] of medianLights.entries())doubleLight(site,u,i)
  for(const u of [-60.14,58.04,69.84])bench(site,walkPoint(u,-.986),walkYaw)
  meadow(site)
  cyclePaint(site)
  wayfinding(site,[686.63,145.81],-.197,true)
  wayfinding(site,[842.79,334.34],walkYaw,false)
}

import type {CampusProps} from './site.ts'
import {local,type Ring} from './geo.ts'
import {LIGHT,STEEL,STONE,WOOD,type Batch,type V} from './mesh.ts'
import {bikeStand,footLamp,planting} from './west-gardens.ts'
import {bankFoliage} from './park-planting.ts'
import {fixture} from './park-kit.ts'
import {half,iron,pi} from './west-shell.ts'
import {hsWorld,hsYaw,hsAngle,hsOrigin,pondAt,hsBase,hsRise} from './west-health-plan.ts'

const pale=0xcac5b7,wood=0xad794f
function precast(m:Batch,height:number){
  // The two sides meet on a common foot. The shorter limb turns under
  // the bronze projection rather than extending out into the forecourt.
  for(const s of [-1,1]){
    const span=s>0?2.425:2.067
    const face=(v:number):V[]=>[[s*-.262,.443,v],[s*.349,.443,v],[s*(span+.448),height,v],[s*(span-.482),height,v]]
    const a=face(-.204),b=face(.204)
    if(s<0){a.reverse();b.reverse()}
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      m.quad(a[i],a[j],b[j],b[i],pale,STONE)
    }
    m.quad(a[3],a[2],a[1],a[0],pale,STONE)
    m.quad(b[0],b[1],b[2],b[3],pale,STONE)
  }
  m.box(0,.144,0,1.538,.446,.901,0xb0a795,STONE)
  for(let j=0;j<12;j++){
    const u=(j-5.5)*.146
    m.box(u,.406,0,.131,.087,1.075,j%3===1?0xc0916a:wood,WOOD)
  }
}
function trestle(site:CampusProps){
  const p=hsWorld(12.294,-15.721),a=hsYaw+half
  const y=site.plan.terrain.at(...p)
  fixture(site,p,a,m=>precast(m,hsRise+hsBase-y),y)
  const seat=local(...p,a,0,.336)
  for(const x of [-.435,.435]){
    const [u,v]=local(...seat,a,x,0)
    site.seat(u,y,v,a)
  }
  site.physics.outdoor.box(...p,1.744,1.064,a,y-.123,.589)
  for(const k of [-1,1])for(let j=0;j<4;j++){
    const d=(k>0?2.425:2.067)*k
    site.physics.outdoor.box(...local(...p,a,d*(j+.5)*.25,0),1.021,.398,a,y+.431+j*.868,.917)
  }
}
export function hsSite(site:CampusProps){
  trestle(site)
  for(const [x,z,h] of [[-314.79,-127.12,.137],[-315.69,-126.36,.089]]){
    fixture(site,[x,z],hsYaw,m=>{
      m.post(0,(h-.076)*.5,0,.159,h+.076,0x604a38,9,.176,WOOD)
      m.post(0,h,0,.134,.014,0xcead81,9,.134,WOOD)
    })
  }
  const bank=(p:Ring):Ring=>p.map(([x,z])=>hsWorld(x,z))
  bankFoliage(site,hsWorld(14,-68),[
    [bank([[7.81,-55.702],[5.634,-60.717],[-5.473,-66.013],[-2.115,-61.801],[4.311,-57.493]]),2.019],
    [bank([[4.021,-61.898],[-4.821,-68.839],[-3.415,-77.452],[-10.176,-70.011],[-8.419,-64.718]]),1.542],
    [bank([[18.91,-48.77],[24.427,-48.021],[34.451,-43.244],[37.847,-40.894],[32.79,-38.621],[26.56,-42.607],[21.752,-44.289]]),2.254],
    [bank([[31.92,-43.542],[41.146,-39.022],[51.15,-37.254],[42.268,-35.61],[36.514,-37.312],[32.641,-38.781]]),1.472],
    [bank([[3.861,-96.95],[16.816,-95.111],[28.912,-91.634],[42.019,-82.155],[45.726,-78.542],
      [48.099,-79.618],[39.04,-87.591],[30.05,-92.641],[18.47,-97.652],[7.188,-99.2]]),1.141],
    [bank([[40.457,-84.667],[46.043,-78.061],[47.426,-70.138],[51.338,-74.411],[48.241,-81.656]]),1.947]
  ])
  for(let j=0;j<4;j++){
    const p=hsWorld(5.246+j*.917,-18.986),h=fixture(site,p,hsYaw+half,bikeStand)
    site.physics.outdoor.box(...p,.815,.088,hsYaw+half,h-.09,.931)
  }
  const beds:Ring[]=[
    [[-22.14,2.247],[-22.135,2.948],[-2.019,2.892],[-1.868,2.199]],
    [[1.733,2.188],[1.664,2.733],[21.733,2.792],[21.622,2.186]],
    [[22.4,.328],[22.45,1.302],[29.373,1.161],[29.381,.311]],
    [[9.237,-16.26],[9.742,-15.159],[10.516,-15.321],[10.173,-16.483]],
    [[28.907,-34.466],[29.242,-33.013],[32.126,-34.931],[30.883,-35.567]],
    [[4.407,-51.166],[3.168,-52.577],[-10.921,-61.235],[-12.02,-60.461]],
    [[-15.937,-52.966],[-16.812,-52.87],[-14.701,-58.132],[-13.674,-57.535]]
  ]
  for(const bed of beds)planting(site,bed.map(p=>hsWorld(...p)),1.624)
  footLamp(site,hsWorld(-13.888,-28.582),hsYaw,5.014)
  footLamp(site,hsWorld(34.769,-23.894),hsYaw,4.253)
  for(const [x,z] of [[10.414,-17.156],[6.617,-17.128],[-10.208,-28.416]]){
    const p=hsWorld(x,z)
    fixture(site,p,hsYaw,m=>m.post(0,4.393,0,.056,.142,0xfff3da,9,.142,LIGHT),0)
    site.gfx.air?.add(p[0],4.316,p[1],6.137,.82)
  }
  // The low concrete wall and short dark railing connect the reeds to
  // the glass room over the pond. Below the parapet the bank falls away.
  const p=hsWorld(...pondAt(-5.37,-48.034))
  site.add(...p,m=>m.frame(hsOrigin[0],0,hsOrigin[1],hsYaw+hsAngle,()=>{
    m.box(-4.047,-.832,-49.041,7.872,2.131,.322,0xb1ad9e,STONE)
    m.box(-23.758,-.842,-49.041,8.674,2.162,.322,0xb1ad9e,STONE)
    m.box(-7.872,-.788,-47.46,.314,2.217,3.116,pale,STONE)
    m.box(-4.019,.321,-49.061,7.912,.101,.466,pale,STONE)
    for(let i=0;i<=5;i++)m.box(-7.782+1.491*i,.707,-49.048,.053,.816,.052,iron,STEEL)
    m.box(-4.072,1.122,-49.049,7.535,.068,.078,iron,STEEL)
    m.box(-4.072,.91,-49.049,7.535,.036,.037,iron,STEEL)
  }))
  site.physics.outdoor.box(...hsWorld(...pondAt(-4.047,-49.041)),7.872,.316,hsYaw+hsAngle,-1.611,2.768)
  // Low, round flush paving in the drop-off circle.
  fixture(site,hsWorld(-25.08,-36.116),hsYaw,m=>{
    for(let k=0;k<3;k++){
      const p=(j:number):V=>[(3.091-k*.125)*Math.cos(pi*j/24),.041,(3.091-k*.125)*Math.sin(pi*j/24)]
      for(let j=0;j<48;j++)m.tube(p(j),p(j+1),.017,.017,0x8b8c89,4)
    }
  })
}

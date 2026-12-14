import type {CampusProps} from './site.ts'
import {boxRing,type Pt,type Ring} from './geo.ts'
import {LIGHT,SOIL,STEEL,STONE,type Batch} from './mesh.ts'
import {fixture} from './park-kit.ts'
import {planterBeds} from './park-planting.ts'
import {villageYaw,vPoint as at} from './west-luther-plan.ts'
import {low,top} from './west-luther-court.ts'

const trim=0x303039,quartz=0xaba59d,earth=0x614e38
const beds:Ring[]=[
  [[-75.922,-19.931],[-75.974,-13.698],[-74.617,-13.616],[-74.542,-19.838]],
  [[-75.935,-9.641],[-75.888,-3.762],[-74.534,-3.762],[-74.681,-9.53]],
  [[-71.416,-9.538],[-71.42,.143],[-69.613,.168],[-69.423,-9.613]],
  [[-59.052,-7.293],[-59.061,.117],[-49.748,-1.432],[-49.821,-7.324]],
  [[-44.171,-2.407],[-40.78,-2.965],[-40.618,-7.064],[-43.87,-6.526]],
  [[-44.342,-19.978],[-44.354,-16.738],[-40.728,-16.223],[-40.624,-19.411]],
  [[-64.577,-24.493],[-65.523,-22.498],[-51.058,-20.513],[-45.214,-20.331]]
]
const lampSites:Pt[]=[[-74.133,-2.902],[-74.048,-20.83],[-62.673,-21.65],[-43.481,-17.422],[-30.923,-17.731]]
export function lamp(m:Batch){
  m.post(0,-.092,0,.572,.134,trim,8,.117,STEEL)
  m.post(0,.416,0,3.338,.062,trim,8,.052,STEEL)
  m.post(0,3.681,0,.139,.085,trim,9,.228,STEEL)
  m.post(0,3.791,0,.344,.179,0xfff2d3,10,.223,LIGHT)
  m.post(0,4.127,0,.113,.274,trim,10,.062,STEEL)
  m.post(0,4.234,0,.113,.039,trim,8,.031,STEEL)
}
export function villageGarden(site:CampusProps){
  const flowers:[Ring,number,number?][]=[]
  for(const [i,p] of beds.entries()){
    const raised=i===6
    flowers.push([p.map(q=>at(...q)),i>3?.737:.499,raised?top+.056:undefined])
  }
  flowers.push([boxRing(...at(-65.976,-16.011),2.769,.433,villageYaw),.432,low+.484])
  for(const [u,v] of [[-64.118,-2.083],[-64.193,-8.152],[-44.611,-8.036],[-44.841,-16.744]]){
    const p=at(u,v)
    const y=fixture(site,p,villageYaw,m=>{
      m.box(0,-.071,0,2.636,.227,2.606,quartz,STONE)
      m.box(0,.039,0,2.427,.079,2.416,earth,SOIL)
    })
    flowers.push([boxRing(...p,2.286,2.292,villageYaw),.436,y+.092])
  }
  planterBeds(site,at(-57,-12),'Atrium garden',flowers)
  for(const p of lampSites){
    const [x,z]=at(...p)
    const h=fixture(site,[x,z],villageYaw,lamp)
    site.physics.outdoor.circle(x,z,.112,h-.16,4.51)
    site.gfx.air?.add(x,h+4.066,z,10.4,1.033,true)
  }
}

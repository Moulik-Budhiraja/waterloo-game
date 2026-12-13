import {unitedMap,unitedGrade,unitedPaving} from './west-united.mjs'
import {villageGrade,villageTrails,villageTrees,villagePaving} from './west-approaches.mjs'
import {houseMap} from './west-houses.mjs'
import {vWorld,vLocal,vBase,village,vCourt,vOutline} from '../src/west-plan.ts'
import {inRing,smooth} from '../src/geo.ts'

const place=path=>path.map(([u,v])=>vWorld(u,v))
const rect=(x,z,w,d)=>place([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]])
const court=rect(vCourt.x-.705,vCourt.z-.55,vCourt.width,vCourt.length)
export function westMap({blocks,areas,streets,trees,props}){
  unitedMap(blocks,streets)
  const centre=blocks.find(b=>b.id===village)
  if(!centre)return
  centre.p=place(vOutline)
  houseMap(blocks,streets)
  villageTrails(streets,props)
  centre.h=9.723;centre.base=vBase
  const link=blocks.find(b=>b.id===294269724)
  if(link)link.p=link.p.map(p=>{
    const [u,v]=vLocal(...p)
    return u<39.039?vWorld(39.039,v):p
  })
  // These OSM paths are the first-storey roof walk. The ground-floor
  // interior and the court beneath it have their own walkable connections.
  for(let i=streets.length-1;i>=0;i--){
    const path=streets[i]
    if(!['steps','foot'].includes(path.type))continue
    const p=path.p.map(q=>vLocal(...q))
    if(p.some(([u,v])=>Math.hypot(u-7.51,v-10.53)<.15||Math.hypot(u+39.06,v-3.15)<.15||
      Math.hypot(u-40.05,v+17.93)<.15))streets.splice(i,1)
  }
  const pitch=areas.find(a=>a.type==='pitch'&&inRing(...vWorld(vCourt.x,vCourt.z),a.p))
  if(pitch){pitch.p=court;pitch.surface='concrete'}
}

export function westGrade(field,ix,trees){
  // Form the flat outdoor court from the level of the west entrance.
  // The driveway beyond its north end falls away towards Villages Road.
  for(let i=-353;i<=-313;i++)for(let j=-119;j<=-55;j++){
    const [u,v]=vLocal(i*2,j*2)
    const margin=Math.max(Math.abs(u+19.9)-9.85,Math.abs(v+17.63)-14.98)
    const k=ix(i,j)
    if(margin<=6.25)field[k]+=(vBase-.049-field[k])*smooth(6.25,.673,margin)
    // Blend the lower loading court up to the entrance sill. The parked
    // vehicles on the north apron are a metre below the basketball court.
    const apron=Math.max(Math.abs(u+4.503)-9.736,Math.abs(v+39.31)-9.365)
    if(apron<6.49){
      const h=vBase-.051-.714*smooth(-33.51,-48.16,v)
      field[k]+=(h-field[k])*smooth(6.49,.13,apron)
    }
  }
  unitedGrade(field,ix)
  villageGrade(field,ix)
  villageTrees(trees)
}

export function westSurfaces(g,inside,{fill,stroke,colors}){
  unitedPaving(g,inside,{fill,stroke,colors})
  villagePaving(g,inside,{fill,stroke,colors})
  if(!inside({p:rect(0,0,196,189)}))return
  const line=(ps,w,c=colors.concrete)=>stroke(g,place(ps),w,c)
  fill(g,court,null,colors.concrete)
  fill(g,place([[-12.22,-32.56],[-12.22,-64.86],[-6.03,-64.86],[-6.033,-55.41],[-5.199,-52.374],
    [-3.427,-51.147],[-.818,-50.444],[6.337,-50.482],[5.081,-31.309]]),null,colors.parking)
  line([[-13.34,-33.071],[-13.41,-52.31]],2.05)
  line([[-45.313,-4.41],[-45.186,9.368]],4.582,colors.paved)
  line([[-44.905,.811],[-39.822,.811]],6.142,colors.paved)
  line([[38.728,-14.357],[48.901,-14.929],[60.431,-14.974]],5.104,colors.paved)
  line([[-1.882,24.941],[-2.398,36.651],[-1.494,39.817],[6.931,53.613]],2.49)
}

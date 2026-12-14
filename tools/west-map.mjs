import {perimeterMap,perimeterPaving,perimeterGrade} from './west-perimeter.mjs'
import {hsMap,hsGrade,hsPaving} from './west-health.mjs'
import {sjMap,sjGrade,sjPaving} from './west-jerome.mjs'
import {renMap,renGrade,renPaving} from './west-renison.mjs'
import {grebelMap,grebelPaving,grebelGrade} from './west-grebel.mjs'
import {icefieldMap,icefieldApron,icefieldGrade} from './west-icefield.mjs'
import {sandMap,sandGrade,sandPaving} from './west-volleyball.mjs'
import {unitedMap,unitedGrade,unitedPaving} from './west-united.mjs'
import {villageGrade,villageTrails,villageTrees,villagePaving} from './west-approaches.mjs'
import {lobbyDoor} from '../src/city-entries.ts'
import {houseMap} from './west-houses.mjs'
import {vWorld,vLocal,vBase,village,villageHouses,vCourt,vOutline,vSidewalk} from '../src/west-plan.ts'
import {inRing,smooth,local} from '../src/geo.ts'

const place=path=>path.map(([u,v])=>vWorld(u,v))
const rect=(x,z,w,d)=>place([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]])
const court=rect(vCourt.x-.705,vCourt.z-.55,vCourt.width,vCourt.length)
export function westMap({blocks,areas,streets,trees,props}){
  perimeterMap(blocks)
  hsMap(blocks,streets,trees)
  sjMap(blocks,streets,trees)
  renMap(blocks,streets,trees)
  grebelMap(blocks,streets)
  icefieldMap(blocks,streets)
  sandMap(areas)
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

// Compare the crowns along the college façades against the 2018 laser
// returns and the 2026 spring image. These points are roofs, open lawns,
// or low borders. Keep the neighbouring garden trees and the large
// willow west of the pond, even where branches overhang a building.
const openWest=[
  [-276.63,4.15],[-478.3,-560.72],
  [-250,432],[-256,428],[-406,136],[-420,178],[-460,146],
  [-754,-230],[-690,-198],[-652,-130],[-729.7,-216.76],[-762,-226],
  [-756,-180],[-742,-230],[-640,-82],
  [-356.64,-78.34],[-359.19,-84.95],[-357.94,-72.61],[-345.9,-91.59],[-339.66,-91.69]
]

export function westGrade(field,ix,trees,layouts=[]){
  // Form the flat outdoor court from the level of the west entrance.
  // The driveway beyond its north end falls away towards Villages Road.
  for(let i=-353;i<=-313;i++)for(let j=-119;j<=-55;j++){
    const [u,v]=vLocal(i*2,j*2)
    const margin=Math.max(Math.abs(u+19.9)-9.85,Math.abs(v+17.63)-14.98)
    const k=ix(i,j)
    if(margin<=6.25)field[k]+=(vBase-.049-field[k])*smooth(6.25,.673,margin)
  }
  perimeterGrade(field,ix,trees)
  hsGrade(field,ix,trees)
  sjGrade(field,ix)
  renGrade(field,ix,trees)
  grebelGrade(field,ix,trees)
  icefieldGrade(field,ix)
  unitedGrade(field,ix)
  villageGrade(field,ix)
  // Preserve the lower driveway below the raised sidewalk and loading
  // dock. Interior steps and the retaining wall hide the sharp grade break.
  for(let i=-353;i<=-314;i++)for(let j=-123;j<=-88;j++){
    const [u,v]=vLocal(i*2,j*2)
    if(v> -29.718||v< -60.615||u< -18.296||u>10.317)continue
    const k=ix(i,j)
    const margin=Math.max(Math.abs(u+4.714)-9.524,Math.abs(v+40.4)-8.673)
    const floor=8.666+.129*smooth(-9.623,3.674,u)+.564*smooth(-38.486,-53.338,v)
      +.694*smooth(-51.961,-61.236,v)
    const h=u< -13.263?vSidewalk(v):floor
    const weight=smooth(4.082,.052,margin)
    field[k]+=(h-field[k])*weight
  }
  // Form a tiny level landing at each of the 26 halls. Some of the
  // paths are on a crossfall, particularly between West 4 and West 5.
  for(const {b,edges} of layouts){
    if(!villageHouses.has(b.id))continue
    for(const e of edges){
      const door=lobbyDoor(b,e)
      if(!door)continue
      const [x,z]=local(e.x,e.z,e.yaw,door.x,.463)
      for(let i=Math.floor(x/2)-3;i<=x/2+3;i++)for(let j=Math.floor(z/2)-3;j<=z/2+3;j++){
        const [u,v]=local(0,0,-e.yaw,2*i-x,2*j-z)
        const r=Math.hypot(Math.max(0,Math.abs(u)-door.w*.361),v)
        if(r>4.386)continue
        const k=ix(i,j)
        field[k]+=(b.base-.041-field[k])*smooth(4.386,1.073,r)
      }
    }
  }
  villageTrees(trees)
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(x< -244&&openWest.some(([u,v])=>(u-x)**2+(v-z)**2<.78**2))trees.splice(i,1)
  }
  sandGrade(field,ix)
}

export function westSurfaces(g,inside,{fill,stroke,colors}){
  perimeterPaving(g,inside,{fill,colors})
  hsPaving(g,inside,{fill,stroke,colors})
  sjPaving(g,inside,{fill,stroke,colors})
  renPaving(g,inside,{fill,stroke,colors})
  grebelPaving(g,inside,{fill,stroke,colors})
  icefieldApron(g,inside,{fill,colors})
  unitedPaving(g,inside,{fill,stroke,colors})
  villagePaving(g,inside,{fill,stroke,colors})
  sandPaving(g,inside,{fill,colors})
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

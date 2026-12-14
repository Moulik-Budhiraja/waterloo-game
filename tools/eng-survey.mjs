import {engDoors,entrancePoint,engOutline,engWorld,e5Gate,e6Gate} from '../src/eng-plan.ts'
import {sixFootprint,sixWorld,sixBase,sixPortal} from '../src/eng-six-plan.ts'
import {eastSections,earthLocal,earthWorld} from '../src/eng-east-plan.ts'
import {setback} from '../src/eng-physics-plan.ts'
import {basins,courtHeight} from '../src/eng-two-plan.ts'
import {driveGrade,pollockCourt} from '../src/eng-south-plan.ts'
import {e3Gate} from '../src/eng-three-plan.ts'
import {dcWorld,dcYaw} from '../src/davis-plan.ts'
import {local,inRing,smooth} from '../src/geo.ts'

// The mapped basins, paving outlines and footpaths all share vertices.
// Align all three with the concrete ramp between the two basins.
function courtyard(areas,streets,field,ix){
  const move=point=>{
    const [x,z]=earthLocal(...point)
    if(x<57.91||x>64.11||z<227.411||z>253.44)return point
    const u=x<58.7?58.28:x<61?59.911:63.654
    const v=z<229?basins[0][0]:z<232?basins[0][1]:z<233.8?234.318:z<237?basins[1][0]:basins[1][1]
    return earthWorld(u,v)
  }
  for(const a of areas)a.p=a.p.map(move)
  for(const t of streets)if(t.type==='foot')t.p=t.p.map(move)
  for(const p of [[[56.234,232.503],[56.234,236.116],[65.675,236.116],[65.675,232.503]],
    [[2.685,221.328],[2.685,224.32],[4.975,224.32],[4.975,221.328]]]){
    areas.push({type:'paved',surface:'concrete',p:p.map(p=>earthWorld(...p))})
  }
  const [cx,cz]=earthWorld(60,241)
  for(let i=Math.floor(cx/2)-13;i<=cx/2+13;i++)for(let j=Math.floor(cz/2)-13;j<=cz/2+13;j++){
    const [x,z]=earthLocal(i*2,j*2)
    const d=Math.max(58-x,x-64.431,227.971-z,z-254.816)
    if(d>=4.21)continue
    const k=ix(i,j),ramp=smooth(4.261,1.932,Math.abs(z-234.318))
    const y=1.856+ramp*(courtHeight(x)-1.883)
    field[k]+=(y-field[k])*smooth(4.21,0,d)
  }
}

// Canopy peaks beside the museum include the roof over the passage.
const activeEast=['EIT','ESC','PHY','E2','E3','CIM','CPH','DWE']
function pollockTerrace(areas,field,ix){
  const p=[[112.097,264.056],[112.097,278.358],[115.927,278.358],[115.927,283.421],
    [124.588,284.079],[126.894,283.164],[128.544,281.386],[130.217,278.959],[130.217,264.056]]
  areas.push({type:'paved',surface:'concrete',p:p.map(q=>earthWorld(...q))})
  const [u,v]=earthWorld(130,277)
  for(let i=Math.floor(u/2)-15;i<=u/2+16;i++)for(let j=Math.floor(v/2)-17;j<=v/2+17;j++){
    const [x,z]=earthLocal(i*2,j*2),k=ix(i,j)
    if(x<109||x>149||z<260||z>295)continue
    // The 2m terrain grid otherwise makes a broad ramp over the narrower
    // treads. The terrace and both stair returns have their own surfaces.
    if(x>=110.23&&x<131.7&&z>276.46&&z<285.28){
      field[k]=1.511
      continue
    }
    // The POETS corner and the first pair of piers stand in the drive.
    // Its surface continues beneath the upper floors. Ground returns at
    // the corner are 1.56 m, well below the 2.04 m lobby landing.
    const apron=Math.max(129-x,x-137.25,281.594-z,z-291.638)
    if(apron<3.154){
      const rise=Math.min(.035,Math.max(0,x-130)*.005)+Math.max(0,z-288)*.004
      field[k]+=(driveGrade+rise-field[k])*smooth(3.154,0,apron)
    }
    const y=field[k],h=pollockCourt(x,z,y)
    if(h===y)continue
    const under=z>277.646&&z<284.621||x>140&&z>286.91?.28:.115
    field[k]=h-under
  }
}
export function surveyCourt(trees,areas,streets,field,ix,active=activeEast,props=[]){
  // The mapped point is on the south rail, not the centre of the rack.
  // Place both rows of bikes on the paved side of the ESC wall.
  for(const p of props){
    if(p[2]!=='rack'||Math.hypot(p[0]+91.12,p[1]+188.91)>.18)continue
    const [x]=earthLocal(p[0],p[1])
    const [u,v]=earthWorld(x,30.036)
    p[0]=u;p[1]=v;p[3]=dcYaw+Math.PI
  }
  if(active.includes('CPH'))pollockTerrace(areas,field,ix)
  if(streets)courtyard(areas,streets,field,ix)
  // Ring Road runs along E3's north doors. The building shadow hides
  // a paved apron and the smaller path under the E2 service bridge.
  for(const p of [
    [[-16.78,221.411],[-16.78,232.791],[-1.758,232.791],[-1.758,221.411]],
    [[-16.78,181.661],[-16.78,188.61],[-7.665,188.61],[-7.665,181.661]],
    [[-1.849,213.607],[-1.849,221.411],[3.991,221.411],[3.991,213.607]],
    [[60.722,50.382],[60.722,54.283],[62.697,56.962],[62.697,57.533],[72.926,57.533],
      [72.926,57.881],[99.748,57.881],[99.748,62.671],[105.132,62.671],[105.132,49.877]],
    [[104.023,60.462],[104.023,76.292],[108.13,76.292],[109.12,70.842],[106.428,60.462]],
    [[107.936,106.918],[107.936,112.995],[116.948,112.995],[116.948,131.222],
      [121.416,131.222],[121.416,107.082]],
    [[21.296,89.373],[21.296,94.417],[46.834,94.417],[46.834,89.373]],
    [[84.633,169.393],[84.633,176.444],[91.523,176.444],[91.523,173.489],
      [99.058,173.489],[99.058,172.932],[122.245,172.932],[122.245,169.393]]
  ])areas.push({type:'paved',surface:'concrete',p:p.map(q=>earthWorld(...q))})
  // The orthophoto sees the roof of the southwest wing. At grade this
  // is a concrete passage across the court above the mine tunnel.
  areas.push({type:'paved',surface:'concrete',p:[
    [-71.931,107.073],[-71.931,107.816],[-73.491,107.816],[-73.491,111.004],
    [-71.931,111.004],[-71.931,111.354],[-65.231,111.354],[-65.231,125.757],
    [-41.828,125.757],[-41.828,114.58],[-46.295,114.58],[-46.295,119.398],
    [-49.956,119.398],[-49.956,110.713],[-48.41,110.713],[-48.41,108.194],
    [-51.827,108.194],[-51.827,107.073]
  ].map(p=>earthWorld(...p))})
  // At both ends the gallery shadows cover a surfaced path, not lawn.
  areas.push({type:'paved',surface:'paving_stones',p:[
    [-88.962,20.618],[-88.962,31.144],[-86.201,31.144],[-86.201,32.388],
    [-84.02,32.388],[-84.02,31.144],[-81.187,31.144],[-81.187,20.618]
  ].map(p=>earthWorld(...p))})
  const overhead=eastSections.filter(s=>s.ref==='EIT'||s.ref==='ESC').map(s=>s.outline(3))
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=earthLocal(...trees[i])
    if(overhead.some(p=>inRing(x,z,p))||active.includes('CPH')&&Math.hypot(x-133.979,z-301.42)<.73)
      trees.splice(i,1)
  }
}

export function surveyEast(blocks,streets,active=activeEast){
  // These formerly freestanding bridge models now lie inside the
  // measured corridors. Leaving one produces a sheet of glass across
  // the hall, even though the floor underneath is fully walkable.
  const original=(x,z,u,v)=>{
    const index=streets.findIndex(t=>{
      if(!t.sky||t.name||t.p.length!==2)return false
      const [a,b]=earthLocal(...t.p[0]),[c,d]=earthLocal(...t.p[1])
      return Math.hypot(a-x,b-z,c-u,d-v)<.19
    })
    if(index>=0)streets.splice(index,1)
  }
  if(active.includes('ESC'))original(-85.07,20.5,-85.07,30.78)
  if(active.includes('NH')){
    const walk=streets.findIndex(t=>t.sky&&!t.name&&t.p.length===3&&
      Math.hypot(t.p[0][0]+137.56,t.p[0][1]+49.03,t.p[2][0]+139.55,t.p[2][1]+29.6)<.37)
    if(walk>=0)streets.splice(walk,1)
  }
  if(active.includes('E2')){
    original(72.24,295.43,72.28,309.26)
    // The southern overhead section and the canopy outside the west
    // vestibule also exist as independent roof footprints in the map.
    for(const id of [1028284848,182920244]){
      const index=blocks.findIndex(b=>b.id===id)
      if(index>=0)blocks.splice(index,1)
    }
  }
  if(active.includes('PHY'))original(-3.27,213.97,3.06,213.94)
  for(const s of eastSections){
    if(!active.includes(s.ref))continue
    const b=blocks.find(b=>b.ref===s.ref)
    const loc=([x,z])=>local(...s.origin,dcYaw,x,z)
    const apply=p=>s.ref==='EIT'&&active.includes('PHY')?setback(p):p
    b.p=apply(s.grade).map(loc)
    b.survey=apply(s.outline(3)).map(loc)
    b.levels=s.stops.length+s.first-2
    b.h=+(s.roof-s.base).toFixed(3)
    b.base=s.base
    b.entries=s.doors.map(loc)
    if(s.ref==='EIT'){
      const bridge=streets.find(t=>t.name==='CIM to EIT')
      bridge.p=[dcWorld(21.576,82.185),earthWorld(1.527,82.008),earthWorld(1.527,90.145)]
    }
    if(s.ref==='E3'){
      const two=blocks.find(b=>b.ref==='E2')
      two.entries.push(loc([93.884,173.403]))
      const bridge=streets.find(t=>t.name==='E5 Bridge')
      bridge.p.splice(-1,1,loc([e3Gate[0],101.836]),loc(e3Gate))
    }
    if(s.ref==='CIM'){
      for(const line of streets){
        if(line.name?.startsWith('DC to CIM'))line.p[line.p.length-1]=loc([37.305,57.837])
        if(line.name==='CIM to EIT')line.p[0]=loc([21.035,82.008])
      }
    }
  }
}

export function surveySix(blocks,streets){
  const b=blocks.find(b=>b.ref==='E6')
  b.p=sixFootprint.map(p=>sixWorld(...p))
  b.entries=[sixWorld(-24.876,16.871),sixWorld(-24.876,-16.818)]
  b.levels=5
  b.base=sixBase
  b.h=22.92
  streets.find(s=>s.name==='E6 Bridge').p[0]=sixWorld(...sixPortal)
}

// Replace the overpass-inclusive outlines with the actual entrance level.
// Upper floors and the roof garden are cut independently in engOutline.
export function surveyEngineering(blocks,streets){
  for(const seven of [true,false]){
    const b=blocks.find(b=>b.ref===(seven?'PSE':'E5'))
    const outline=engOutline(seven,seven?1:2)
    b.p=outline.map(p=>engWorld(...p))
    b.entries=engDoors(seven).map(([i,t])=>engWorld(...entrancePoint(seven,i,t)))
  }
  const five=streets.find(s=>s.name==='E5 Bridge'),six=streets.find(s=>s.name==='E6 Bridge')
  five.p[0]=engWorld(...e5Gate)
  six.p[six.p.length-1]=engWorld(...e6Gate)
}

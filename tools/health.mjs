import {hallman,healthGrade,healthEntrances,healthOutline,healthLocal,healthWorld,vestibule,foyer,walkway} from '../src/health-plan.ts'
import {courtCenter} from '../src/health-route.ts'
import {smooth,clamp} from '../src/geo.ts'
export function surveyHealth(blocks,streets,areas,props=[]){
  for(const [ref,levels,h,name] of [['BMH',3,11.39,'B.C. Matthews Hall'],['HLTH',4,20.226,'Health Expansion Building'],['LHI',1,4.39,'Lyle S. Hallman Institute']]){
    const b=blocks.find(v=>v.ref===ref)
    Object.assign(b,{name,levels,h,base:healthGrade,p:healthOutline(ref).map(p=>healthWorld(...p)),
      entries:healthEntrances(ref).map(([x,z])=>healthWorld(x,z))})
  }
  // OSM conflates the upper enclosed crossing with an at-grade spur and
  // traces the underpass along the old wall. Keep both public routes clear.
  const world=pts=>pts.map(p=>healthWorld(...p))
  const green=pts=>world(pts.map(p=>hallman(...p)))
  for(let i=props.length-1;i>=0;i--){
    const [x,z,type]=props[i]
    if(type!=='rack')continue
    const [u,v]=healthLocal(x,z)
    if(Math.abs(u-87.18)<.28&&Math.abs(v-59.89)<.28)props.splice(i,1)
  }
  for(let i=streets.length-1;i>=0;i--){
    const s=streets[i]
    if(s.sky)continue
    const end=healthLocal(...s.p.at(-1))
    const near=(x,z)=>Math.hypot(x-end[0],z-end[1])<.15
    if(near(43.84,30.83)&&s.type==='steps'){
      s.type='foot';s.w=3.45;s.surface='concrete'
      s.p=world([[41.4,34.105],[41.4,30.895]])
      continue
    }
    if(s.type!=='foot')continue
    if(near(43.84,30.83)){
      s.p=world([...courtCenter].reverse().concat([[41.4,30.895]]))
      s.w=3.2;s.surface='paving_stones'
    }
    if(near(44.79,35.31)){
      s.p=world([[49.06,40.99],[46.492,40.821],[45.496,39.343],[44.385,37.804],[43.116,36.13],[41.826,34.105]])
      s.w=3.38;s.surface='paving_stones'
    }
    if(near(38.54,85.41)){streets.splice(i,1);continue}
    if(near(35.8,58.02)){
      s.p=world([[36.6,96.8],[35.09,90.06],[34.14,63.28],[34.25,58.24]])
      s.w=3.13
    }
    if(near(35.27,-.49)){s.p=world([[35.67,-11.42],[35.67,-1.26]]);s.w=7.22}
    if(near(93.28,54.68)){
      s.p=[s.p[0],...green([[92.44,80.21],[91.45,76.6],[91.08,72.47],[90.32,66.39],
        [88.38,61.42],[88.13,56.025]])]
      s.w=3.633;s.surface='concrete'
    }
    if(near(47.38,44.9)){s.p.pop();s.p.push(...world([[47.476,42.297],[47.602,43.667],[47.562,45.934]]))}
    if(near(87.04,19.87)){s.p.pop();s.p.push(healthWorld(85.695,19.471))}
    if(near(38.48,31.01)){s.p=world([[41.4,30.895],[39.65,30.895]]);s.surface='concrete'}
    if(near(20.07,54.19)){s.p.pop();s.p.push(...world([[16.9,54.663],[20.81,54.663]]))}
  }
  // Concrete widens below the diagonal link, narrowing to the Green
  // below the south windows of 1632. Keep clear of the lawn and marker.
  areas.push({type:'paved',surface:'concrete',p:green([
    [83.58,57.22],[83.58,65.59],[84.198,65.52],[84.22,68.02],[86.1,68.02],
    [86.1,71.46],[87.806,71.45],[89.57,77.19],[93.23,77.29],[93.17,71.48],
    [94.671,63.38],[99.95,60.814],[98.12,56.736],[94.63,58.29],[92.752,57.18],[91.468,57.18],
    [89.165,56.003],[87.096,56.049],[84.814,57.223]
  ])})
  streets.push({type:'foot',bridge:true,sky:true,name:'Hallman Walkway',w:2.136,
    p:world([[33.126,85.176],[36.73,85.084]]),surface:'concrete'},
    {type:'foot',w:1.88,p:world([[16.9,54.663],[16.96,57.075]]),surface:'concrete'})
}
export function gradeHealth(field,ix,trees){
  for(let i=-199;i<=-99;i++)for(let j=-237;j<=-144;j++){
    const [x,z]=healthLocal(2*i,2*j),k=ix(i,j)
    const fit=(l,t,r,b,h,ramp)=>{
      const d=Math.max(l-x,x-r,t-z,z-b)
      if(d>=ramp)return
      field[k]+=smooth(ramp,0,d)*(healthGrade-.055+h-field[k])
    }
    fit(-1.54,-1.86,33.21,39.81,foyer,8)
    fit(32.24,-14.26,40.52,3.7,vestibule,5.5)
    fit(39.15,27.9,41.08,33.8,0,3.7)
    // Below the pavers, leave clearance for the rise into the east doors.
    fit(43,25,54,35.8,-.122,2.21)
    fit(61.66,21.9,66,25.8,-.156,2.06)
    fit(45.44,41.2,50.47,46.86,0,4.8)
    fit(12,50,24,58.75,0,6.63)
    fit(82,11,95,22,0,5.62)
    fit(86,50,97,61,0,4.9)
    fit(32.239,56.97,36.986,99,walkway-2.085*clamp((z-60)/22,0,1),4.87)
    // Keep the earth below the sloping auditoriums and the approach
    // changes inside the glazing, including neighbouring grid vertices.
    const lower=(l,t,r,b,h)=>{
      if(x>=l&&x<=r&&z>=t&&z<=b)field[k]=Math.min(field[k],healthGrade+h-.102)
    }
    lower(-2.53,-1.497,34.63,41.5,foyer)
    lower(-2.53,-2.54,32.11,41.5,foyer)
    lower(26.68,5.06,41.84,34.82,foyer)
    lower(19,35.18,47,56.69,0)
    // The return of the kitchen north of the coffee counter sits at
    // cafe grade behind the lift. Include the diagonal grid neighbours.
    lower(23.42,29.76,35.23,39.2,0)
    lower(23.83,55.38,34.19,59.92,walkway)
    lower(32,54.09,40.91,60.62,walkway)
    lower(46.77,67.04,59.91,83.24,-1.809)
    lower(40.89,-1.33,89.4,24,0)
    lower(77.16,-7.154,90.391,.74,0)
    lower(.213,52.082,12.17,59.053,0)
    // The Hallman stairwell projects into the court. Lower the adjacent
    // terrain vertices too, including those across the grid diagonal.
    lower(38.21,8.47,43.72,21.09,0)
    lower(-19.37,53.81,-10.2,62.6,0)
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=healthLocal(...trees[i])
    // The three slender specimens behind the inclined walk have much
    // smaller crowns in the summer orthophoto than the mature trees along
    // Ring Road. Preserve their surveyed positions and trunk heights.
    if(x>46&&x<59&&z>27.5&&z<34){
      const width=x<49?.328:.257
      trees[i].splice(4,3,width,width*.852,.46)
    }
    if(x>0&&x<42&&z> -11&&z<0||x>31.5&&x<38&&z>57.5&&z<97)trees.splice(i,1)
  }
  for(const [u,v,h] of [[6.42,-5.7,5.4],[24.68,-5.97,5.02]]){
    trees.push([...healthWorld(u,v),h,0])
  }
}

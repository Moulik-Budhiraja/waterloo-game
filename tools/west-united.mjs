import {local} from '../src/geo.ts'
import {united,graduate,uOrigin,uWorld,uLocal,uOutline,uBase,uRise,uDown,uRoof,
  graduatePath,graduateOrigin,graduateYaw,uDoors} from '../src/west-united-plan.ts'
import {landings} from './west-routes.mjs'

const world=path=>path.map(q=>uWorld(...q))
const near=([x,z],u,v)=>Math.hypot(x-u,z-v)<.238
function trails(streets){
  for(let i=streets.length-1;i>=0;i--){
    const r=streets[i]
    if(!['foot','approach','steps'].includes(r.type))continue
    if(!r.p.some(([x,z])=>Math.hypot(x-uOrigin[0],z-uOrigin[1])<78))continue
    // Foot-worn paths on the wooded berm split around a picnic table.
    if(r.p.some(q=>near(q,-399.13,204.46))){
      r.surface='dirt';r.w=1.159
      r.p=r.p.filter(q=>!near(q,-398.97,204.46)).map(q=>near(q,-399.13,204.46)?[-399.538,206.673]:q)
    }
    const p=r.p.map(q=>uLocal(...q))
    // One line on the hillside goes through the connector between the
    // west residence and the public hall. It belongs to the upstairs plan.
    if(near(p[0],.48,-13.32)||r.type==='approach'&&near(p[0],36.38,21.99)){
      streets.splice(i,1)
      continue
    }
    if(near(p[0],-14.5,-8.49))p.splice(0,1,[-10.84,-8.479],[-15.46,-8.479])
    if(near(p[0],-10.13,9.76))p[0]=[-15.642,10.313]
    if(near(p[0],-9.77,-3.14))p[0]=[-11.129,-3.062]
    if(near(p[0],-42.7,-20.11))p.splice(0,2,[-42.087,-18.825],[-42.087,-17.373],[-43.77,-16.224])
    if(near(p[0],-1.72,36.08))p.splice(0,2,[-2.685,36.315],[-5.024,35.873])
    if(near(p[0],-6.02,57.48))p.splice(0,2,[-4.216,59.563],[-4.985,60.87])
    if(near(p[0],12.52,21.95))p[0]=[13.429,19.91]
    if(near(p[0],32.12,24.98))p.splice(1,2,[28.719,24.871],[28.524,19.478])
    if(near(p.at(-1),-12.72,20.31))p.splice(-1,1,[-13.478,19.769],[-13.478,21.784])
    if(near(p.at(-1),31.81,-18.13))p.splice(-1,1,[32.866,-17.742],[32.866,-18.804])
    for(let j=0;j<p.length;j++){
      const q=p[j]
      if(near(q,5.96,-14.51))p[j]=[5.91,-13.231]
      else if(near(q,42.73,11.4)||near(q,43.314,11.224))p[j]=[43.491,12.587]
      else if(near(q,45.04,-1.07))p[j]=[45.805,-.232]
      else if(near(q,37.38,17.89))p[j]=uLocal(-360,215.866)
      else if(near(q,35.86,19.92))p[j]=uLocal(-356,215.866)
      else if(near(q,38.73,16.06))p[j]=[39.631,14.664]
      else if(near(q,-9.5,-13.33))p[j]=[-10.339,-13.134]
      else if(near(q,.48,-13.32))p[j]=[.822,-13.107]
    }
    r.p=world(p).map(([x,z])=>[+x.toFixed(3),+z.toFixed(3)])
  }
}

export function unitedMap(blocks,streets){
  const b=blocks.find(v=>v.id===united),a=blocks.find(v=>v.id===graduate)
  if(!b)return
  const i=blocks.findIndex(v=>v.id===423464593)
  // The Green Wing and Watson's share one continuous public floor.
  if(i>=0)blocks.splice(i,1)
  Object.assign(b,{p:world(uOutline),base:uBase+uRise,h:uRoof.green-uBase-uRise,levels:7,visit:true,
    entries:uDoors.map(([x,z])=>uWorld(x,z))})
  if(a){
    delete a.city
    Object.assign(a,{p:graduatePath.map(p=>local(...graduateOrigin,graduateYaw,...p)),base:1.962,h:uRoof.apartments-1.962,levels:6})
  }
  trails(streets)
}

// Landing elevations are tied to the 2018 ground returns on either
// side of the college, and the creek walk at the foot of the Green Wing.
const high=uBase+uRise-.041,low=uBase-uDown-.036,main=uBase-.053
const heights=[
  [-11.634,-13.227,high,-42.792,-13.258,high,1.883],
  [-42.792,-13.258,high,-54.15,-13.035,8.699,2.324],
  [-40.756,-1.719,8.461,-20.82,-8.592,9.322,1.579],
  [-20.82,-8.592,9.322,-10.534,-8.479,high,1.728],
  [-43.695,-15.048,high,-43.374,-.084,8.176,1.824],
  [-43.295,0,8.176,-28.224,9.253,7.681,1.76],
  [-28.224,9.253,7.681,-15.678,10.315,7.599,2.122],
  [-21.966,9.514,7.563,-13.478,20.724,6.795,2.628],
  [-12.427,-2.972,8.437,-22.681,5.478,7.608,1.428],
  [1.493,-13.087,high,29.651,-11.355,9.509,1.494],
  [44.711,-11.638,9.353,48.463,-4.278,8.512,1.725],
  [50.036,-10.011,8.915,45.826,-.298,8.153,2.375],
  [46.554,-.791,8.294,42.941,11.399,7.459,1.983],
  [42.941,11.399,7.459,38.779,15.496,7.464,2.284],
  [10.278,71.499,1.806,12.222,55.023,3.074,1.868],
  [12.222,55.023,3.074,12.945,47.529,3.798,2.484],
  [12.945,47.529,3.798,22.221,35.115,4.791,2.261],
  [22.221,35.115,4.791,32.598,23.886,5.522,2.403],
  [12.998,20.413,main,14.011,27.651,5.292,2.121],
  [14.011,27.651,5.292,22.221,35.115,4.791,2.216],
  [-8.973,37.151,3.595,-2.836,36.335,3.846,1.686],
  [-8.973,37.151,3.595,-21.732,52.629,2.154,1.686],
  [-4.996,60.433,low,3.326,62.119,2.315,1.721],
  [3.326,62.119,2.315,12.222,55.023,3.074,1.424],
  [-10.418,-8.479,high,-15.68,-8.479,high,1.956],
  [-42.087,-19.238,high,-42.087,-16.424,high,2.42],
  [32.866,-19.314,high,32.866,-16.344,high,2.274],
  [-17.865,-1.741,8.171,-12.127,-2.973,8.493,1.297],
  [12.222,55.023,3.074,12.945,47.529,3.798,2.137],
  [-3.912,59.053,low,-5.22,61.063,low,1.814],
  [28.51,18.73,main,28.51,23.031,5.58,2.46],
  [13.427,19.24,main,13.427,22.522,main,2.049],
  [-13.478,22.224,6.795,-13.478,20.058,6.795,1.582]
]
export function unitedGrade(field,ix){
  landings(field,ix,uWorld,heights,3.82)
  landings(field,ix,(x,z)=>[x,z],[
    [-359.512,209.127,7.421,-365.463,207.517,7.513,2.297],
    [-362.516,207.439,7.428,-362.349,214.044,7.458,2.062]
  ],2.87)
  // This stair is straight east-west. Align its ends with height samples
  // to keep the 2 m ground mesh behind all eleven concrete treads.
  for(let i=-181;i<=-177;i++)for(let j=107;j<=109;j++){
    field[ix(i,j)]=i<=-180?7.461:i>=-178?5.519:6.49
  }
}

export function unitedPaving(g,inside,{fill,stroke,colors}){
  if(!inside({p:world([[-58,-53],[56,-53],[56,72],[-58,72]])}))return
  const slab=(ring,c=colors.concrete)=>fill(g,world(ring),null,c)
  const lane=(ring,w,c=colors.concrete)=>stroke(g,world(ring),w,c)
  slab([[11.118,19.7],[33.77,18.96],[33.483,23.19],[30.059,27.163],
    [24.756,32.26],[22.541,29.956],[17.364,27.258],[13.123,27.114]],colors.paved)
  lane([[13.47,20.169],[13.925,25.69],[15.806,30.729],[22.079,35.153]],2.423)
  lane([[-10.359,-8.479],[-15.373,-8.479],[-20.867,-8.677]],3.027)
  lane([[-14.726,10.46],[-23.641,9.039]],3.25)
  lane([[-13.375,21.986],[-13.458,19.264],[-17.975,12.482]],3.207)
  lane([[-1.936,35.574],[-3.441,35.624],[-5.201,35.64],[-8.773,37.055]],2.424)
  lane([[-4.332,59.331],[-5.063,60.936],[-3.375,61.604],[3.583,62.178]],1.818)
  slab([[-24.97,-12.803],[-21.306,-12.912],[-20.25,-9.965],[-21.084,-8.343],
    [-25.061,-7.047],[-27.91,-7.416],[-27.079,-9.326]])
}

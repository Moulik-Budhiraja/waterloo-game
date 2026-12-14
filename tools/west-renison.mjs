import {renison,renWorld,renLocal,renOutline,renDoors,renBase,renY,atriumY,entryRamp,
  eastApproach,eastExit,eastWidth,linkBay,northGate} from '../src/west-renison-plan.ts'
import {renIslands,renLot} from './west-renison-lot.mjs'
import {clamp,inRing,smooth} from '../src/geo.ts'
import {landings,walkway} from './west-routes.mjs'

const path=points=>points.map(([x,z])=>renWorld(x,z))
const outline=path(renOutline)
const stepY=renY[2]-.048
const court=[[northGate.x,northGate.z,atriumY],[-6.956,-42.393,5.017],[-4.214,-42.367,4.986],
  [-.613,-41.697,5.117],[.565,-37.293,5.29],[5.591,-36.984,5.501]]
// Keep the service lane tangent to the curb around the projecting pier.
// The northwest junction and the connection to the ramp stay put.
const loop=[[8.551,-45.268,5.237],[8.738,-47.63,5.196],[8.096,-49.924,5.032],[6.774,-51.88,4.902],
  [4.865,-53.291,4.741],[2.583,-53.978,4.689],[.205,-53.884,4.675],[-2,-53.012,4.631],[-3.741,-51.535,4.644],
  [-4.931,-49.6,4.663],[-5.051,-47.9,4.712],[-4.526,-46.326,4.764],[-3.561,-45.161,4.858],
  [-2.214,-44.364,4.902],[-.418,-43.954,5.012],[1.18,-42.945,5.168],[2.364,-41.178,5.278],
  [3.883,-40.236,5.38],[5.973,-41.361,5.391],[7.587,-43.106,5.38],[8.551,-45.268,5.237]]
const ramp=[[-3.982,-29.764,renBase],[-2.748,-29.754,renBase],[-2.216,-28.891,renBase],
  [entryRamp.end,-28.891,entryRamp.low],[9.268,-29.657,5.836],[10.806,-34.291,5.65]]
const south=[[-6.384,39.692,stepY],[-3.781,42.439,9.513],[2.625,49.713,8.817],[5.624,53.819,8.836]]
const link=[[21.734,22.527,6.605],[21.602,17.694,6.312],[20.789,12.742,6.219],[16.536,1.953,6.231]]
const founders=[[30.446,24.576,6.598],[30.446,21.748,6.423],[27.412,18.31,6.284],[21.602,17.694,6.312]]
const hall=[[-2.779,2.173,6.604],[.186,.482,6.577],[5.491,.428,6.552],[10.332,.34,6.415]]
const library=[[11.276,-1.734,6.604],[11.852,.223,6.41],[15.088,.667,6.276],[16.536,1.953,6.231]]
const amber=[[5.295,10.847,6.622],[8.179,11.349,6.584],[14.662,11.014,6.433],[17.756,9.073,6.314],[18.974,6.946,6.288]]
const stream=[[36.507,61.561,stepY],[36.059,63.254,9.446],[36.571,67.912,9.547],[41.11,73.761,9.688]]
const westBed=[[51.896,23.451,6.424],[51.896,18.643,6.248],[51.902,11.231,5.938],[51.891,10.288,5.914]]
const east=eastApproach.map(([x,y])=>[x,eastExit,y])
const rear=[[linkBay.x,linkBay.z],[linkBay.x,37.671],[19.054,37.671],[19.054,linkBay.stairs]]
const upper=[[19.054,43.172],[19.054,48.124],[16.926,50.361],[6.433,50.361],[2.625,49.713]]
const service=[[9.968,-27.56,5.777],[13.926,-28.991,5.571],[19.364,-33.183,4.898]]
const close=(x,z,u,v)=>Math.hypot(x-u,z-v)<.29
const route=(q,w)=>q.slice(1).map((end,i)=>[...q[i],...end,w])

// The service road is the source for both painted asphalt and curb
// geometry. Register the drop-off before either is generated.
export function renApproach(streets,areas){
  renLot(areas)
  for(const r of streets){
    if(r.type!=='service'||r.p.length<12)continue
    if(close(...renLocal(...r.p[0]),...loop[0])&&close(...renLocal(...r.p.at(-1)),...loop[0])){
      r.p=path(loop)
      r.w=4.816
    }
  }
}

export function renMap(blocks,streets,trees){
  const b=blocks.find(q=>q.id===renison)
  if(!b)return
  Object.assign(b,{p:outline,levels:4,h:12.542,base:renBase,visit:true,entries:path(renDoors)})
  const alter=(r,p,w)=>Object.assign(r,{p:path(p),w,surface:'concrete'})
  for(const r of streets){
    if(r.type==='steps'&&close(...renLocal(...r.p[0]),71.39,27)){
      alter(r,east.slice(0,2),eastWidth)
      r.type='foot'
      for(let i=1;i<east.length-1;i++){
        const type=eastApproach[i][2]?'steps':'foot'
        streets.push({type,p:path(east.slice(i,i+2)),w:eastWidth,surface:'concrete'})
      }
    }
    if(r.type!=='foot')continue
    const [x,z]=renLocal(...r.p[0])
    if(x< -12||x>39||z< -45||z>62)continue
    if(close(x,z,16.53,1.96)&&close(...renLocal(...r.p.at(-1)),8.17,11.35)){
      // Reach the footbridge between the two seats at its open end.
      r.p=path([[16.536,1.953],[15.088,.667],[11.852,.223],[10.332,.34],[8.14,6.289],[8.067,8.826],[7.362,9.878],[7.374,10.965],amber[1]])
    }
    if(close(x,z,6.36,-33))alter(r,ramp,2.269)
    if(close(x,z,-6.05,41.35))alter(r,south,2.169)
    if(close(x,z,21.85,21.68))alter(r,link,2.771)
    if(close(x,z,36.26,60.52))r.p[0]=renWorld(...stream[0])
    if(r.p.length===4&&r.p.some(q=>close(...renLocal(...q),-.09,-26.76)))alter(r,service,1.812)
  }
  for(const [p,w] of [[court,2.845],[hall,2.166],[library,2.154],[founders,1.965],[westBed,2.322],
    [amber.slice(0,2),2.133],[ramp.slice(3,5).concat([[6.365,-32.995,5.689]]),1.995],
    [rear,1.439],[upper,1.971]]){
    const q=path(p)
    if(streets.some(r=>r.p.length===q.length&&q.every((v,k)=>close(...r.p[k],...v))))continue
    streets.push({type:'foot',p:q,w,surface:'concrete'})
  }
  if(!streets.some(r=>r.type==='steps'&&close(...renLocal(...r.p[0]),...rear.at(-1))))
    streets.push({type:'steps',p:path([rear.at(-1),upper[0]]),w:2.457,surface:'concrete'})
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(Math.abs(x+434)<90&&Math.abs(z-121)<86&&inRing(x,z,outline))trees.splice(i,1)
  }
}

export function renGrade(field,ix,trees=[]){
  // Place the ornamental trees after the regional height pass. At the
  // light well the roof behind them can read as a ten-metre crown.
  for(const [x,z,h] of [[2.489,43.395,5.686],[8.733,43.91,4.118],[12.291,43.95,4.343]]){
    const [u,v]=renWorld(x,z)
    if(!trees.some(q=>Math.hypot(u-q[0],v-q[1])<1.746))trees.push([u,v,h,1])
  }
  const courtSide=[[5.591,-36.984,5.501],[6.36,-33,5.664],[9.268,-29.657,5.836]]
  const main=[[5.591,-36.984,5.501],[10.806,-34.291,5.644],[19.364,-33.183,4.898],
    [25.673,-23.647,5.045],[32.751,-16.426,5.327],[29.993,-13.187,5.429],
    [25.839,-9.24,5.683],[21.181,-.487,6.094],[16.536,1.953,6.231]]
  const north=[[29.089,-12.445,5.468],[29.185,-5.721,5.978],[28.621,11.01,6.183],[27.412,18.31,6.284]]
  const lane=[[-68.64,32.83,5.883],[-48.551,19.589,5.37],[-42.627,21.313,5.85]]
  walkway(field,ix,renWorld,[
    ...route(loop,2.806),...route(courtSide,2.061),...route(court,2.727),...route(lane,3.149),
    ...route(ramp.slice(3),2.247),...route(service,1.617),...route(main,1.866),...route(south,1.748),
    ...route(link,2.095),...route(north,1.724),...route(founders,1.677),...route(library,1.848),
    ...route(hall,1.856),...route(amber,1.687),...route(stream,1.517),...route(westBed,1.853)
  ],2.543)
  // Leave room for the lower stone wall under the ramp and the glass
  // vestibule facing the loop. The concrete ramp itself has its own deck.
  landings(field,ix,renWorld,[
    [-3.739,-31.631,5.502,-1.514,-31.631,5.511,1.957],
    [-8.977,-40.883,5.047,-4.524,-40.883,5.017,1.741],
    [-3.972,-37.294,5.274,.546,-37.294,5.263,2.641],
    [-.39,-26.21,4.947,6.382,-26.21,5.062,.692],
    [7.849,-28.911,5.827,10.836,-29.709,5.765,1.893]
  ],1.748)
  // The stair structure spans the raster cells. Set the underlying
  // earth below both sets of risers to keep it clear of the nosings.
  const bed=east.map(([x,z,y],i)=>[x,z,y-[.118,.241,.323,.239,.315,.027][i]])
  bed.splice(3,0,[75.638,eastExit,5.244],[80.728,eastExit,4.968])
  bed.splice(-1,0,[85.866,eastExit,3.835])
  walkway(field,ix,renWorld,route(bed,1.898),1.497)
  // Keep the sunken south entry below the switchbacks. As at the
  // atrium, the actual walking surface is a separate deck.
  const {left,right}=linkBay
  for(let i=-222;i<=-207;i++)for(let j=74;j<=89;j++){
    const [x,z]=renLocal(i*2,j*2)
    const k=ix(i,j),distance=Math.max(left-x,x-right,35.024-z,z-43.286)
    const base=5.951+(1.48+1.02*smooth(6.718,16.366,x))*clamp((z-40.186)/3.484,0,1)
    field[k]+=(base-field[k])*smooth(2.836,1.611,distance)
  }
  landings(field,ix,renWorld,[[3.513,45.668,8.584,21.433,45.668,8.584,1.146]],1.512)
}
export function renPaving(g,inside,{fill,stroke,colors}){
  if(!inside({p:outline}))return
  for(const bed of renIslands){
    fill(g,bed,null,colors.garden)
    stroke(g,[...bed,bed[0]],.167,colors.concrete)
  }
  const slab=(q,c=colors.concrete)=>fill(g,path(q),null,c)
  slab([[-10.364,-40.416],[-10.368,-50.891],[-8.87,-51.092],[-7.631,-44.372],[-3.34,-42.531],[-.18,-40.491]])
  slab([[-4.243,-40.976],[-3.916,-29.71],[8.402,-28.069],[13.473,-30.731],
    [17.669,-31.174],[17.425,-39.245],[7.971,-42.532],[2.346,-39.371]])
  slab([[-3.387,-1.187],[17.919,-2.268],[17.672,1.066],[.254,1.711],[-3.068,3.89]])
  slab([[3.91,7.972],[8.244,8.001],[8.244,15.992],[3.871,15.99]])
  slab([[48.847,9.141],[54.067,9.141],[54.092,18.756],[48.869,18.756]])
  slab([[20.297,17.625],[26.465,17.631],[32.785,21.041],[32.774,24.808],[20.301,24.773]])
  slab([[-34.245,8.091],[-49.268,8.15],[-50.096,20.539],[-42.15,24.523],[-34.267,24.371]],colors.parking)
  for(const [p,w] of [[court,3.752],[founders,1.747],[hall,2.195],[south,2.573],[stream,1.418],
    [westBed,2.447],[link,2.884],[ramp,2.373],[amber,1.447],[upper.slice(0,2),4.046]])stroke(g,path(p),w,colors.concrete)
}

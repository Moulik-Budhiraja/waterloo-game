import {grebel,grebelApts,gOrigin,gBase,gOutline,gLocal,gWorld,gDoor,gAptWorld,gApt,gAptYaw,
  gStair,gStairPoint} from '../src/west-grebel-plan.ts'
import {inRing,smooth,clamp,local} from '../src/geo.ts'
import {landings,walkway} from './west-routes.mjs'

const around=(x,z,u,v)=>Math.hypot(x-u,z-v)<.221
const path=p=>p.map(q=>gWorld(...q))
const east=gLocal(...gAptWorld(17.245,-4.667))
const west=gLocal(...gAptWorld(-14.258,1.613))
const upper=gStairPoint(0,0),lower=gStairPoint(gStair.length,0)
const passage=[[-64.421,-14.411],[-57.29,-17.642],[-51.63,-21.113],[-48.716,-24.486],[-44.151,-26.674],[-40.333,-28.031],[-35.728,-28.736],[-31.03,-30.33]]
const front=[[41.901,9.574],[45.337,9.665],[52.27,10.63]]
const rear=[[-64.421,-14.411],[-58.739,-12.431],[-53.024,-10.649],[-48.982,-9.628],[-43.98,-9.144]]
const room=[gDoor[5].slice(0,2),[53.546,-5.398],[59.274,-6.219],[70.026,-6.814],[77.613,-6.79]]
const eastWalk=[[-42.771,-60.698],[-43.621,-61.261],gLocal(...gAptWorld(17.783,-4.667))]
const westWalk=[[-58.739,-12.431],[-58.151,-22.043],[-55.742,-27.862],gLocal(...gAptWorld(-14.811,1.613))]
const patio=[[-31.03,-30.33],[-30.084,-27.876],[-27.942,-25.559],[-27.639,-20.723]]
const creek=[[2.242,-9.845],[2.225,-13.281],[2.093,-20.127],[.874,-26.471],[.701,-28.598]]
const main=path(gOutline)

export function grebelMap(blocks,streets){
  const b=blocks.find(b=>b.id===grebel),a=blocks.find(b=>b.id===grebelApts)
  if(!b||!a)return
  // The chapel is part of the same stepped interior. Remove its separate
  // collision envelope once its stone walls are in the college perimeter.
  const i=blocks.findIndex(o=>o.id===144575020)
  if(i>=0)blocks.splice(i,1)
  Object.assign(b,{p:main,h:14.838,base:gBase,visit:true,levels:4,entries:path(gDoor)})
  Object.assign(a,{p:gApt.map(p=>gAptWorld(...p)),name:'Conrad Grebel Apartments',visit:false,
    base:1.738,h:12.486,entries:[gWorld(...east),gWorld(...west)]})
  for(let i=streets.length-1;i>=0;i--){
    const r=streets[i]
    if(!['foot','approach','steps'].includes(r.type))continue
    if(Math.hypot(r.p[0][0]-gOrigin[0],r.p[0][1]-gOrigin[1])>96)continue
    const [u,v]=gLocal(...r.p[0]),near=(x,z)=>around(u,v,x,z)
    if(near(-64.42,-14.4)&&r.p[1]&&gLocal(...r.p[1])[0]> -60)r.p=path(passage)
    if(near(2.31,-9.3))r.p=path(creek)
    // The outer end moves during campus walk registration. Identify
    // this trail by its fixed bend at the corner of the retaining wall.
    if(r.p.length>=5&&r.p.some(p=>around(...gLocal(...p),-23.753,-24.737))){
      // The brick retaining wall by the chapel is almost four metres
      // high. The low walk ends at its foot, below the dining terrace.
      r.p=path([[-22.187,-24.853],[-19.522,-25.591],[.874,-26.471]])
    }
    if(r.type==='steps'&&near(70.68,13.16)){r.p=path([lower,upper]);r.w=gStair.width}
    if(near(52.27,10.63))r.p[r.p.length-1]=gWorld(...upper)
    if(r.type==='foot'&&near(70.68,13.16))r.p[0]=gWorld(...lower)
    if(r.type==='approach'&&r.p.some(p=>inRing(...p,main)))streets.splice(i,1)
  }
  for(const [p,w] of [[front,3.29],[rear,2.469],[room,1.942],[eastWalk,1.642],[westWalk,1.822],[patio,2.619]]){
    const q=path(p)
    if(streets.some(r=>r.p.length===q.length&&q.every((v,k)=>around(...r.p[k],...v))))continue
    streets.push({p:q,w,type:'foot',surface:'concrete'})
  }
}

const route=(p,y,w)=>p.slice(1).map((v,i)=>[...p[i],y[i],...v,y[i+1],w])
export function grebelGrade(field,ix,trees){
  // The access drive has a planted island and young trees separating
  // the two walks. The spring orthophoto still shows the cut-outs.
  for(const [u,v,h] of [[66.847,23.779,3.018],[67.795,17.148,3.244],[67.721,9.354,3.649],
    [58.369,-3.901,5.716],[60.411,-9.126,4.522],[44.327,34.891,3.923]]){
    const p=gWorld(u,v)
    if(!trees.some(t=>Math.hypot(t[0]-p[0],t[1]-p[1])<2.519))trees.push([...p,h,1])
  }
  // Elevations are from the 2018 flight. The 2021 serving and kitchen
  // addition extends under the grass on the Westmount side of the house.
  landings(field,ix,gWorld,[
    ...route(front,[4.069,4.035,3.808],2.867),
    [52.27,10.63,3.808,57.76,11.82,3.503,1.835],
    [57.76,11.82,3.503,...upper,3.105,1.597],
    [...lower,1.541,75.52,13.58,1.314,1.646],
    [58.541,8.883,3.478,56.311,19.791,3.424,2.057],
    [51.258,12.641,3.829,49.253,28.382,3.862,1.946],
    [49.253,28.382,3.862,45.89,35.26,3.489,1.964],
    [45.89,35.26,3.489,39.844,38.33,3.349,1.851],
    [39.844,38.33,3.349,2.493,39.468,4.239,1.971],
    [2.493,39.468,4.239,-6.011,37.031,4.783,1.824],
    [-6.011,37.031,4.783,-17.758,18.812,6.486,1.805],
    [-17.758,18.812,6.486,-25.056,13.036,7.036,1.684],
    [-25.056,13.036,7.036,-68.721,12.457,7.742,1.618],
    [-68.721,12.457,7.742,-69.156,-11.158,7.174,1.811],
    ...route(rear,[7.08,7.156,7.225,7.253,7.281],1.396),
    [-34.724,-51.712,1.687,-38.608,-57.543,1.649,1.681],
    [-38.608,-57.543,1.649,-42.771,-60.698,1.638,1.653],
    [-42.771,-60.698,1.638,-53.64,-67.74,1.496,1.753],
    [-34.724,-51.712,1.687,-28.162,-45.711,1.554,1.517],
    [-28.162,-45.711,1.554,-11.35,-37.86,-.178,1.571],
    ...route(eastWalk,[1.638,1.633,1.675],1.326),
    ...route(patio,[3.864,3.983,4.056,4.072],1.486)
  ],3.442)
  landings(field,ix,gWorld,[
    // The hall door opens onto the low end of the parking approach.
    ...route(room,[.164,.159,.313,.682,.861],1.419),
    ...route(creek,[.792,.746,.337,-.064,-.091],1.772),
    [.701,-28.598,-.091,-30.88,-62.35,-.667,1.565],
    [-22.187,-24.853,.081,.874,-26.471,-.064,1.425],
    [-19.522,-25.591,.014,-10.19,-40.91,-.253,1.522]
  ],2.423)
  const [x,z]=gWorld(69.23,13.053)
  for(let i=Math.floor(x/2)-5;i<=x/2+5;i++)for(let j=Math.floor(z/2)-5;j<=z/2+5;j++){
    const [u,v]=gLocal(2*i,2*j)
    const a=clamp((u-gStair.x)/gStair.length,0,1),k=ix(i,j)
    const y=gStair.top+(gStair.low-gStair.top)*a-.055-.191*Math.sin(a*Math.PI)
    field[k]+=(y-field[k])*smooth(5.14,1.914,Math.hypot(Math.max(0,Math.abs(u-69.324)-1.94),v-13.058))
  }
  // The patio slab is lifted over the lower forecourt, bounded by the
  // same retaining wall seen at the end of the creek walk.
  for(let i=-151;i<=-123;i++)for(let j=168;j<=202;j++){
    const [u,v]=gLocal(2*i,2*j),k=ix(i,j)
    const left=smooth(-26.718,-22.911,u)
    const low=.103+.59*smooth(-22.731,-10.293,v)
    const y=4.043+(low-4.043)*left
    const d=Math.max(-29.554-u,u+.863,-26.031-v,v+11.624)
    field[k]+=(y-field[k])*smooth(2.13,.208,d)
  }
  landings(field,ix,gWorld,[
    [64.955,3.325,2.342,58.541,8.881,3.373,1.933],
    [-28.162,-45.711,1.554,-11.35,-37.86,-.178,1.272],
  ],2.144)
  // The car aisle and adjoining sidewalk occupy the same hillside.
  const [ax,az]=gWorld(69.421,1.416)
  for(let i=Math.floor(ax/2)-9;i<=ax/2+9;i++)for(let j=Math.floor(az/2)-9;j<=az/2+9;j++){
    const [u,v]=gLocal(i*2,j*2),k=ix(i,j)
    const d=Math.max(Math.abs(u-69.421)-10.374,Math.abs(v-1.416)-3.727)
    field[k]+=(1.764-.111*(u-69.421)+.008*(v-1.416)-field[k])*smooth(2.743,0,d)
  }
  // Preserve the creek embankment beyond the apartments' lower walk.
  const [bx,bz]=gAptWorld(21,-4.67)
  for(let i=Math.floor(bx/2)-10;i<=bx/2+10;i++)for(let j=Math.floor(bz/2)-10;j<=bz/2+10;j++){
    const [u,v]=local(0,0,-gAptYaw,i*2-bx,j*2-bz),k=ix(i,j)
    const d=Math.max(Math.abs(u-2.124)-3.016,Math.abs(v)-5.958)
    const y=1.601-.329*clamp(u-.704+.25*v,0,7.24)
    field[k]+=(y-field[k])*smooth(3.616,0,d)
  }
  walkway(field,ix,gWorld,[
    ...route(passage,[7.08,6.88,6.023,5.403,4.791,4.466,4.221,3.849],1.565),
    ...route([westWalk[0],[-58.443,-17.468],...westWalk.slice(1)],[7.156,6.985,7.051,7.213,7.287],1.287),
    [-31.031,-30.324,3.849,-33.086,-43.571,2.306,1.637],
    [-33.086,-43.571,2.306,-34.724,-51.712,1.687,1.542]
  ],2.768)
}
export function grebelPaving(g,inside,{fill,stroke,colors}){
  if(!inside({p:main}))return
  const slab=(q,c=colors.concrete)=>fill(g,path(q),null,c)
  slab([[39.304,1.74],[42.827,.659],[49.569,6.484],[54.468,7.883],[49.491,27.599],
    [43.468,31.754],[38.177,26.085]])
  slab([[20.054,24.329],[20.452,27.139],[23.758,30.68],[38.847,30.481],[41.186,24.405]])
  slab([[46.893,1.614],[50.748,1.568],[52.79,1.331],[56.503,.941],[60.014,-.053],[71.04,-1.889],[72.938,-2.358],
    [72.197,-2.957],[61.518,-1.98],[55.121,.173],[51.04,.321]],colors.concrete)
  slab([[65.747,7.171],[69.433,6.041],[70.712,6.427],[71.209,9.298],[70.107,26.413],[68.854,28.173],
    [65.484,28.46],[64.703,26.306],[67.209,18.331],[67.671,15.116],[67.673,11.797],[64.677,10.661]],colors.gravel)
  slab([[7.744,7.189],[7.807,16.38],[11.579,25.253],[19.243,22.963],[19.433,6.735]],colors.parking)
  slab([[-30.144,-12.386],[-31.338,-27.531],[-23.351,-27.381],[-23.351,-20.219],[.149,-20.219],[.149,-11.367]])
  slab([[-69.468,-18.93],[-69.541,-6.78],[-62.194,-6.104],[-60.093,-19.414]])
  for(const p of [front,rear,room,eastWalk,westWalk,patio,creek])stroke(g,path(p),2.203,colors.concrete)
}

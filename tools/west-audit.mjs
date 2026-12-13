// Spring 2018 airborne laser survey. Each sample is a two-metre square in
// world coordinates, independent of later roof and footprint changes. Use
// the saved median classified roof height or remeasure it from the tiles
// produced by tools/survey/laser.py by passing their folder on the CLI.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {Cloud,quantile} from './survey/cloud.mjs'
import {inRing} from '../src/geo.ts'

export const houseRoofs=[
  [141711588,-771.62,-110.01,14.31],[141712434,-733.03,-166.55,16.73],[141712436,-705.65,-105.59,15.53],
  [141712440,-590.63,-252.78,19.14],[141712447,-642.46,-129.25,16.76],[141712451,-765,-195.33,19.16],
  [141718251,-566.13,-202.61,16.72],[141718267,-562.19,-167.75,16.14],[182922400,-535.07,-204.16,16.15],
  [182922401,-612.46,-232.48,19.11],[182922404,-593.54,-161.87,16.75],[182922407,-529.09,-174.14,14.94],
  [182922411,-612.46,-280.72,20.98],[182922415,-595.25,-199.23,16.74],[182922417,-643.17,-274.44,21.61],
  [182922418,-668.18,-256.9,20.38],[182922421,-650.24,-234.66,19.13],[293219222,-702.94,-172.49,17.98],
  [350394202,-751.85,-84.27,13.1],[293225024,-636.43,-98.53,16.13],[293225025,-661.31,-78.66,14.94],
  [293225026,-687.54,-73.6,13.7],[293225028,-684.63,-126.31,16.76],[293219226,-743.51,-214.65,19.19],
  [293219227,-718.85,-230,20.39],[293219228,-699.55,-208.95,19.2],
  [2146361010,-658.32,-266.04,24.08],[2146361011,-662.65,-224.43,21.64],[2146361012,-546.07,-170.81,18.58],
  [2146361013,-690.53,-174.62,20.48],[2146361014,-675.96,-134.5,19.22],[2146361015,-623.94,-221.6,21.62],
  [2146361016,-652.23,-94.58,18.62],[2146361017,-732.19,-222.2,22.91],[2146361018,-564.34,-185.56,19.2]
]

// The rail and the treads create mixed returns. For the two upper flights
// retain the 75th percentile to reject returns through to the ground.
export const terraceTreads=[
  [-615.27,-210.82,10.3,.5],[-616.18,-212.25,10.95,.5],[-618.86,-214.87,10.97,.5],
  [-620.08,-214.27,11.47,.75],[-620.54,-213.58,11.84,.75],[-622.18,-212.9,12.34,.75],
  [-621.78,-211.32,12.67,.75],[-621.23,-210.2,13.29,.75],[-620.58,-208.72,14.07,.75],
  [-619.49,-207.02,14.62,.75]
]

export function compareHeights(data,cloud){
  const controls=houseRoofs.map(([id,x,z,median])=>({id,x,z,median,hits:[]}))
  const stairs=terraceTreads.map(([x,z,y,q])=>({x,z,y,q}))
  if(cloud){
    // Visit each tile only once. Group the small roof boxes by 8 m grid
    // cell to avoid filtering every return against every sample.
    const grid=new Map()
    for(const q of controls){
      for(let i=Math.floor((q.x-1)/8);i<=Math.floor((q.x+1)/8);i++){
        for(let j=Math.floor((q.z-1)/8);j<=Math.floor((q.z+1)/8);j++){
          const key=i*1024+j
          if(!grid.has(key))grid.set(key,[])
          grid.get(key).push(q)
        }
      }
    }
    cloud.strip(-670,-180,286,248,0,(u,v,y,t)=>{
      if(t!==6)return
      const x=u-670,z=v-180
      const list=grid.get(Math.floor(x/8)*1024+Math.floor(z/8))
      if(list)for(const q of list)if(Math.abs(x-q.x)<=1&&Math.abs(z-q.z)<=1)q.hits.push(y)
    })
    for(const q of stairs){
      const hits=[]
      cloud.strip(q.x,q.z,1.1,.884,.47526885,(u,v,y)=>hits.push(y))
      q.y=quantile(hits,q.q)
    }
  }
  const roofs=controls.map(({id,x,z,median,hits})=>{
    const b=data.blocks.find(b=>b.id===id)
    const match=b&&inRing(x,z,b.p)
    const measured=cloud?quantile(hits):median
    const error=match?Math.abs(b.base+b.h-measured):Infinity
    return {id,match,measured,error,samples:hits.length}
  })
  return {roofs,stairs}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {villageLanding}=await import('../src/west-plan.ts')
  const data=JSON.parse(readFileSync('public/assets/campus.json'))
  const {roofs,stairs}=compareHeights(data,process.argv[2]?new Cloud(process.argv[2]):undefined)
  const stepError=Math.max(...stairs.map(q=>Math.abs(villageLanding(q.x,q.z)-q.y)))
  const roofError=Math.max(...roofs.map(q=>q.error))
  console.log({roofs:roofs.length,roofError,steps:stairs.length,stepError})
  if(!(stepError<.136&&roofError<.147))process.exitCode=1
}

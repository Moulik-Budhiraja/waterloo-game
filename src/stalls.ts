import {clinicWorld,clinicPublic,clinicRows,clinicYaw} from './eye-clinic-plan.ts'
import {garageCars,garagePoint,garageYaw,heightsDeck} from './west-heights-plan.ts'
import {bays,parkingDeck,deckAngle,deckPoint,deckLevel,deckLocal,rampLevel} from './city-deck.ts'
import * as T from 'three'
import {plaza,plazaYaw,westYaw,east,eastYaw} from './plaza.ts'
import {insideWorld,bounds,Grid,inRing,local,nearLine,random,segments,boxRing,type Pt} from './geo.ts'
import type {Area} from './data.ts'
import {accessMark,paint,white} from './streets-paint.ts'
import type {CampusProps} from './site.ts'
import {lotAt,lotId,lotYaw,parkedCars} from './tatham-lot.ts'

// A vehicle somebody built brings its own frame. Without one the body index picks the family.
export type Build={mass:number,half:number,len:number,top:number,axle:number,track:number,radius:number,owner:()=>string,
  tune:ReturnType<typeof import('./road-contact.ts').family>}
export type Car={build?:Build,suspension?:[number,number,number,number],parking?:{key:string,half:number,len:number,top:number,walls:import('./physics.ts').Barrier[]},x:number,y:number,z:number,a:number,body:number,coat:number,matrix:T.Matrix4}
const finishes=[0xeef2ef,0x13171d,0xbac1ca,0x25374a,0x181b1e,0x601a21,0xd8d9d8,0xdcdedb,0x434b52,0x0d1b28,0xeee9e5,0x902524,0x202227,0x666361,0x244d62,0x24312e]

export type Mark={x:number,z:number,line:[Pt,Pt,number,number]}|{x:number,z:number,access:[number,number,number]}
export function populate(site:CampusProps,record?:(mark:Mark)=>void){
  const {plan,physics:phys}=site
  const ground=(x:number,z:number)=>plan.terrain.finished(x,z)
  // The two plaza courts, the fallback survey and each measured lot
  // have separate random sequences. Revising a bank no longer changes
  // the traffic clearance or parked cars across town.
  const northRandom=random(358130),southRandom=random(2485573807)
  const rng=random(3391657662)
  const cars:Car[]=[]
  const lots=new Grid<Area>(36),placed=new Grid<[number,number,number]>(11)
  for(const o of plan.data.areas)if(o.type==='parking')lots.addBox(o,bounds(o.p))
  function park(x:number,z:number,angle:number,body:number,coat:number,gravel=false,offset=rng(),raised?:(x:number,z:number)=>number){
    const a=angle+(offset-.5)*.043
    // Test the final position after the small in-stall displacement. A
    // neighbouring service drive or path can start inside an OSM lot.
    const surface=plan.terrain.surface(x,z)
    if(!raised&&surface&&surface!==5&&!(gravel&&surface===2))return
    if(plan.roads.at(x,z)?.some(r=>r.type!=='aisle'&&nearLine(x,z,r.p,r.w*.5)))return
    const h=(u:number,v:number)=>(raised??ground)(...local(x,z,a,u,v))
    const y=(h(-.82,-1.39)+h(.82,-1.39)+h(-.82,1.39)+h(.82,1.39))*.25
    const half=[.907,.965,.88,.92][body],len=[2.368,2.412,2.145,2.313][body],top=[1.493,1.812,1.603,1.462][body]
    // A mast or sign can intersect the middle of a bumper and miss every
    // corner. Test the actual car rectangle against each nearby barrier on
    // its two axes and the barrier normal, after the final yaw adjustment.
    const intersects=(p:Pt,e:Pt,r:number)=>{
      const [u,v]=local(0,0,-a,p[0]-x,p[1]-z)
      const [q,t]=local(0,0,-a,e[0]-x,e[1]-z)
      if(Math.min(u,q)>half+r||Math.max(u,q)<-half-r||Math.min(v,t)>len+r||Math.max(v,t)<-len-r)return false
      return Math.abs(u*t-v*q)<=Math.abs(t-v)*half+Math.abs(q-u)*len+Math.hypot(q-u,t-v)*r
    }
    // Leave at least one car width down the centre of the aisle even
    // where a curved return runs close to the ends of angled stalls.
    for(const path of plan.roads.at(x,z)||[]){
      if(path.type!=='aisle'||!nearLine(x,z,path.p,3.905))continue
      for(let i=1;i<path.p.length;i++)if(intersects(path.p[i-1],path.p[i],1.14))return
    }
    for(const b of phys.outdoor.grid.around(x,z,2.65)){
      if(b.top<y+.16||b.base>y+top)continue
      if(intersects(b.a,b.b,b.r+.022))return
    }
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(
      -Math.atan2(h(0,1.39)-h(0,-1.39),2.78),a,
      Math.atan2(h(.82,0)-h(-.82,0),1.64),'YXZ')).setPosition(x,y-.012,z)
    // Match the four mesh envelopes. Keep a solid interior for both camera
    // rays and position tests, including the raised roof of the hatchback.
    const walls=phys.outdoor.box(x,z,2*half,2*len,a,y-.19,top+.216)
    walls.push(phys.outdoor.line(local(x,z,a,0,-len+half),local(x,z,a,0,len-half),half,y-.19,y+top+.026))
    const parking=raised?undefined:{key:[x.toFixed(2),z.toFixed(2),body].join('/'),half,len,top,walls}
    cars.push({x,y,z,a,body,coat:coat===16?0xcd691b:finishes[coat],matrix:m,parking})
  }
  if(plan.layouts.some(l=>l.b.id===heightsDeck&&l.b.city?.ground)){
    for(const [u,v,body,coat] of garageCars){
      const yaw=garageYaw+(v>15||v<0&&v>-10?Math.PI:0)
      park(...garagePoint(u,v),yaw,body,coat,false,.5,ground)
    }
  }
  const painted=new Set<string>()
  function strip(x:number,z:number,a:number,len:number,col:number,width=.103,inside?:(x:number,z:number)=>boolean){
    const key=[x,z,a].map(u=>Math.round(u*100)).join(',')
    if(painted.has(key))return
    painted.add(key)
    // A measured row can extend past a slightly shorter OSM lot edge.
    // Clip the paint to the curb instead of losing the entire outer row.
    const end=(side:number)=>{
      let d=len/2
      while(inside&&d>0&&!inside(...local(x,z,a,0,side*d)))d-=.118
      return local(x,z,a,0,side*Math.max(0,d))
    }
    const from=end(-1),to=end(1)
    record?.({x,z,line:[from,to,width,col]})
    site.add(x,z,m=>paint(m,plan.terrain,from,to,width,col))
  }
  // The plaza has a transverse row beneath the canopy and three angled banks.
  const angle=plazaYaw,at=plaza
  const row=[6,9,23,16,3,29,-1,12,5,13,-1,42,52,1,44,22,32]
  const width=2.777
  for(let j=0;j<=row.length;j++){
    const u=(j-row.length/2)*width+.058
    strip(...at(u,5.742),angle,5.159,0xe5b73c)
    if(j===row.length)continue
    const id=row[j]
    const [x,z]=at(u+width/2,5.69)
    placed.add([x,z,angle],x,z,7)
    if(id<0)continue
    const [px,pz]=at(u+width/2+(northRandom()-.5)*.21,5.52+northRandom()*.47)
    // Keep the two cycle berths free without changing the random sequence.
    if(j===4||j===12){northRandom();continue}
    park(px,pz,angle+((j%5===0||j%4===2||j===9)?0:Math.PI),id%4,Math.floor(id/4),false,northRandom())
  }
  // First stall, number of spaces and bearing measured separately for
  // each bank in the two courts. Cars face perpendicular to the row.
  const rows=[
    [-71.221,-3.85,29,-1.18],[-56.399,-2.827,25,-1.169],[-50.928,-4.934,24,-1.172],
    [-36.84,-5.585,10,-1.155],[-31.486,-8.717,10,-1.162],[-25.229,22.126,12,-1.165],
    [6.477,-24.12,29,.029],[4.02,-12.284,27,-.003],[4.9615,19.9617,17,-.006],
    [11.39,34.618,12,0],[11.39,40.201,12,0],[10.274,52.708,12,0],
    [0,29.27,8,-1.582],[95.59,-15.857,6,-1.571],[-10.054,-42.881,6,-1.571],
    [4.02,70.57,15,0],[79.06,41.315,9,-.03]
  ]
  const access=new Set(['0:6','0:12','0:21','6:0','6:10','6:19','8:16'])
  // The low wall at the former Mr. Panino end separates an open patio
  // from the first of 17 marked spaces. Keep the corner bay accessible.
  // Two overlapping walking films meet in this row. The three back
  // windows facing the Nuri camera are especially useful sight lines.
  const pizza=[52,1,12,-1,1,24,-1,2,21,1,66,-1,-1,-1,-1,-1,-1]
  for(const [k,[u,v,n,rot]] of rows.entries()){
    const roll=k<8?northRandom:southRandom
    const w=k===8?2.758:2.726,bearing=.468+rot
    const origin=local(310,-251,.468,u,v)
    // South of the last reserved bay, the front row follows the surveyed
    // Hakka Nation wall. Preserve the full walk in front of its entrance.
    const bend=local(...origin,bearing,21*w,0)
    const place=(s:number)=>k===0&&s>21
      ?local(...bend,westYaw-Math.PI,(s-21)*w,0)
      :local(...origin,bearing,s*w,0)
    for(let j=0;j<n;j++){
      const a=k===0&&j>21?westYaw-Math.PI:bearing
      const [x,z]=place(j)
      if(plan.at(x,z)||plan.nearEntrance(x,z,.47)||Math.hypot(x-268.4,z+239.2)<3.2)continue
      const y=ground(x,z)
      if(boxRing(x,z,1.941,4.842,a).some(([p,q])=>plan.at(p,q)||
        Math.abs(ground(p,q)-y)>.403||phys.blocked(p,y+.11,q,.129))||phys.blocked(x,y+.1,z,.73))continue
      placed.add([x,z,a],x,z,7)
      const marked=access.has(k+':'+j)
      for(const o of [-.5,.5]){
        const accessible=marked||access.has(k+':'+(j+2*o))
        strip(...place(j+o),a,5.333,accessible?0x699bc4:0xe2b744)
      }
      if(marked){
        const [u,v]=local(x,z,a,0,-.22)
        {record?.({x,z,access:[u,v,a]});site.add(x,z,m=>accessMark(m,plan.terrain,u,v,a))}
        continue
      }
      if(k===8){
        const id=pizza[j]
        if(id>=0){
          const [px,pz]=local(x,z,a,.084*Math.cos(j*4.786),.054*Math.sin(j*2.832))
          park(px,pz,a+(j<7&&j%3?Math.PI:0),id%4,Math.floor(id/4),false,.5+.279*Math.sin(j*6.781))
        }
        continue
      }
      if(roll()>(k===0?.685:k<11?.744:.43))continue
      // Keep the nose of the centre bank inside the line where the
      // surveyed pedestrian route turns from the lane toward Nuri.
      const [px,pz]=local(x,z,a,(roll()-.5)*.185,(roll()-.5)*.277+(k===9&&j===10?.229:0))
      const yaw=a+(roll()<.48?0:Math.PI),body=Math.floor(roll()*4),coat=Math.floor(roll()*finishes.length),jitter=roll()
      // The filmed approach to Lazeez crosses three empty bays in the
      // centre bank. Keep the stripes and the diagonal walk between cars.
      if(k===3&&j<3)continue
      park(px,pz,yaw,body,coat,false,jitter)
    }
  }
  // The south return is on a separate alignment. A delivery van occupies
  // the first stall. The final space has a blue permit stencil.
  const apron=[19.073,21.82,24.631,27.326,30.083,32.773,35.552,38.281,41.04,43.772,46.421,49.207,52.406]
  const stalls=[-1,-1,-1,-1,5,34,48,-1,1,21,-1,-1],face=eastYaw-Math.PI/2
  for(const [i,v]of apron.entries()){
    strip(...east(21.177,v),face,5.33,i<11?0xe1bb62:0x82b7d9)
    if(i===stalls.length)continue
    const [x,z]=east(21.177,(v+apron[i+1])/2)
    placed.add([x,z,face],x,z,7)
    const id=stalls[i]
    if(i===11){record?.({x,z,access:[x,z,face]});site.add(x,z,m=>accessMark(m,plan.terrain,x,z,face))}
    else if(id>=0)park(x,z,face+(i===8?Math.PI:0),id%4,Math.floor(id/4),false,.53+.216*Math.cos(i*5.118))
  }
  // Surveyed banks use the first painted divider as their origin. A shared
  // bank has a single back line and two opposing rows. Paint is independent
  // of occupancy, so empty and obstructed bays still get their dividers.
  if(plan.data.parking){
    const parking=new Map(plan.data.areas.filter(a=>a.lot).map(a=>[a.lot,a]))
    const streams=new Map<number,()=>number>()
    for(const bank of plan.data.parking){
      const {p,a,n,w,d,paired,access=[],hatch=[],skip=[],skew=0,color}=bank
      if(bank.lot===lotId)continue // drawn from its own survey
      const lot=parking.get(bank.lot)
      if(!lot)continue
      let rng=streams.get(bank.lot)
      if(!rng){
        rng=random((Math.imul(bank.lot,0x85ebca6b)^3391657662)>>>0)
        streams.set(bank.lot,rng)
      }
      const ink=color==='yellow'?0xe4bb62:0xe8e3ce
      const stripeYaw=a+skew,yaw=bank.parallel?a+Math.PI/2:stripeYaw,depth=d/Math.cos(skew)
      const centre=(j:number,side:number)=>local(...p,a,j*w,side*d/2)
      const occupancy=bank.occupancy??(.372+rng()*.356)
      const owns=(x:number,z:number)=>inRing(x,z,lot.p)&&!lot.holes?.some(h=>inRing(x,z,h))
      const canPaint=(x:number,z:number)=>{
        const s=plan.terrain.surface(x,z)
        return (!s||s===5)&&owns(x,z)
      }
      for(const side of paired?[-1,1]:[0]){
        const base=side>0?n:0
        for(let j=0;j<n;j++){
          const index=base+j
          if(skip.includes(index))continue
          const [x,z]=centre(j+.5,side)
          if(!owns(x,z)||!insideWorld(x,z,-90)||plan.at(x,z)||phys.wet(x,z))continue
          const surface=plan.terrain.surface(x,z)
          if(surface&&surface!==5&&!(surface===2&&color==='none'))continue
          let corners=boxRing(x,z,1.9,4.684,yaw)
          if(corners.filter(([u,v])=>!owns(u,v)||plan.at(u,v)).length>2)continue
          const paths=plan.roads.at(x,z)
          if(paths?.some(r=>['foot','bike','road','steps'].includes(r.type)&&nearLine(x,z,r.p,r.w*.5)))continue
          const marked=access.includes(index),cross=hatch.includes(index)
          if(color!=='none'){
            for(const k of [0,1]){
              const neighbour=index+(k?1:-1)
              const isBlue=marked||neighbour>=base&&neighbour<base+n&&access.includes(neighbour)
              strip(...centre(j+k,side),stripeYaw,depth,isBlue?0x508bbb:ink,.103,canPaint)
            }
            if(paired&&side<0){
              const [u,v]=centre(j+.5,0)
              strip(u,v,a+Math.PI/2,w+.002,ink,.091,canPaint)
            }
            if(marked){record?.({x,z,access:[x,z,yaw+(side<0?0:Math.PI)]});site.add(x,z,m=>accessMark(m,plan.terrain,x,z,yaw+(side<0?0:Math.PI)))}
            if(cross){
              const width=w*Math.cos(skew)-.159
              for(let k=-depth/2+.18;k<depth/2-.23;k+=.678){
                const v=Math.min(k+1.041,depth/2-.07)
                const from=local(x,z,yaw,-width/2,k),to=local(x,z,yaw,width*((v-k)/1.041-.5),v)
                record?.({x,z,line:[from,to,.106,ink]})
                site.add(x,z,m=>paint(m,plan.terrain,from,to,.106,ink))
              }
            }
          }
          if(marked||cross||rng()>occupancy)continue
          let inset=0
          if(!paired&&!bank.parallel&&corners.some(q=>!owns(...q))){
            const sign=owns(...local(x,z,yaw,0,2.34))?1:-1
            for(const v of [.18,.34,.51]){
              const q=boxRing(...local(x,z,yaw,0,sign*v),1.9,4.684,yaw)
              if(q.every(p=>owns(...p))){inset=v*sign;corners=q;break}
            }
          }
          if(paths?.some(r=>r.type==='service'&&nearLine(x,z,r.p,1.48)||['foot','bike','road','steps'].includes(r.type)&&
            corners.some(q=>nearLine(...q,r.p,Math.min(.94,r.w*.42)))))continue
          const y=ground(x,z)
          if(plan.nearEntrance(x,z,2.71)||phys.blocked(x,y+.1,z,.93))continue
          if(corners.some(([u,v])=>!owns(u,v)||plan.at(u,v)||plan.nearEntrance(u,v,.533)||
            Math.abs(ground(u,v)-y)>.379||phys.blocked(u,y+.11,v,.187)))continue
          if(placed.at(x,z)?.some(([u,v,b])=>{
            const [du,dv]=local(0,0,-b,x-u,z-v)
            const c=Math.abs(Math.cos(yaw-b)),s=Math.abs(Math.sin(yaw-b))
            return Math.abs(du)<1.02+1.043*c+2.393*s&&Math.abs(dv)<2.414+2.427*c+1.037*s
          }))continue
          placed.add([x,z,yaw],x,z,7)
          const [px,pz]=local(x,z,yaw,(rng()-.5)*.183,inset+(rng()-.5)*.254)
          park(px,pz,yaw+(rng()<.5?Math.PI:0),Math.floor(rng()*4),Math.floor(rng()*finishes.length),color==='none',rng())
        }
      }
    }
    for(const [u,v,body,coat,turn] of parkedCars)park(...lotAt(u,v),lotYaw+turn,body,coat,false,.5)
    if(plan.layouts.some(l=>l.b.id===parkingDeck)){
    const randomBay=random(285)
    for(const space of bays){
      const {u,v,a,sloped}=space
      const placement=randomBay()
      if(placement>.648)continue
      const upper=sloped||placement<.345
      // These street aisles line up with the open spans under the first
      // transverse row. Only the elevated stalls run across their ends.
      if(!upper&&(u<0&&v>57||v<5&&[2,19.94,36.54,54.8,71.41].some(center=>Math.abs(u-center)<4.19)))continue
      const height=upper?(sloped?(x:number,z:number)=>rampLevel(deckLocal(x,z)[1]):()=>deckLevel):undefined
      park(...deckPoint(u,v),deckAngle+a+(randomBay()<.53?Math.PI:0),Math.floor(randomBay()*4),Math.floor(randomBay()*finishes.length),false,randomBay(),height)
    }
  }
  // Use the same measured diagonals at the end of the north approach
  // as the striping. Keep the four marked accessible bays available.
  if(plan.data.blocks.some(clinicPublic)){
    const pick=random(419003)
    for(const {x,z,w,v,pitch,dx,dz,n,paired,filled} of clinicRows){
      for(const i of filled){
        const r=(i%n+.5)*pitch,f=paired?(i<n?.25:.75):.5
        const p=clinicWorld(x+dx*r+w*f,z+dz*r+v*f)
        const a=clinicYaw+Math.atan2(w,v)+(pick()<.47?Math.PI:0)
        park(...p,a,Math.floor(pick()*4),Math.floor(pick()*finishes.length),false,pick())
      }
    }
  }
  return cars
  }
  // Only use a stall when it fits entirely in a mapped parking surface beside an aisle.
  for(const l of plan.data.streets)if(l.type==='aisle'){
    const occupancy=.41+rng()*.39
    for(const [a,,d,yaw] of segments(l.p)){
      if(d<6.6)continue
      const w=2.86, count=Math.floor((d-2.1)/w)
      for(const side of [-1,1])for(let j=0;j<count;j++){
        const u=d/2+(j-(count-1)*.5)*w
        const [x,z]=local(...a,yaw,u,side*(l.w*.5+2.79))
        if(!insideWorld(x,z,-150))continue
        const [du,dv]=local(0,0,-angle,x-262,z+255)
        if(du> -37&&du<133&&dv<94&&dv> -5||Math.hypot(x-267,z+232)<12)continue
        const lot=lots.at(x,z)?.find(o=>inRing(x,z,o.p))
        if(!lot||plan.at(x,z)||phys.wet(x,z)||plan.nearEntrance(x,z,3.5))continue
        if(placed.at(x,z)?.some(([u,v,b])=>{
          const [du,dv]=local(0,0,-b,x-u,z-v)
          return Math.abs(du)<2.79+1.84*Math.abs(Math.sin(yaw-b))&&Math.abs(dv)<5.32
        }))continue
        const y=ground(x,z)
        const corners=boxRing(x,z,2.22,4.86,yaw)
        if(corners.some(([i,k])=>!inRing(i,k,lot.p)||lot.holes?.some(p=>inRing(i,k,p))||plan.at(i,k)||plan.nearEntrance(i,k,.3)
          ||Math.abs(ground(i,k)-y)>.219||phys.blocked(i,y+.07,k,.195)||plan.roads.at(i,k)?.some(o=>o!==l&&nearLine(i,k,o.p,o.w*.5+.18))))continue
        if(phys.blocked(x,y+.09,z,1.25)||phys.wet(x,z))continue
        placed.add([x,z,yaw],x,z,7)
        for(const side of [-1,1])strip(...local(x,z,yaw,side*w*.5,0),yaw,5.38,white)
        if(rng()>occupancy)continue
        const [px,pz]=local(x,z,yaw,(rng()-.5)*.28,(rng()-.5)*.28)
        park(px,pz,yaw+(rng()<.51?0:Math.PI),Math.floor(rng()*4),Math.floor(rng()*finishes.length))
      }
    }
  }
  if(plan.layouts.some(l=>l.b.id===parkingDeck)){
    const randomBay=random(285)
    for(const space of bays){
      const {u,v,a,sloped}=space
      const placement=randomBay()
      if(placement>.648)continue
      const upper=sloped||placement<.345
      // These street aisles line up with the open spans under the first
      // transverse row. Only the elevated stalls run across their ends.
      if(!upper&&(u<0&&v>57||v<5&&[2,19.94,36.54,54.8,71.41].some(center=>Math.abs(u-center)<4.19)))continue
      const height=upper?(sloped?(x:number,z:number)=>rampLevel(deckLocal(x,z)[1]):()=>deckLevel):undefined
      park(...deckPoint(u,v),deckAngle+a+(randomBay()<.53?Math.PI:0),Math.floor(randomBay()*4),Math.floor(randomBay()*finishes.length),false,randomBay(),height)
    }
  }
  // Use the same measured diagonals at the end of the north approach
  // as the striping. Keep the four marked accessible bays available.
  if(plan.data.blocks.some(clinicPublic)){
    const pick=random(419003)
    for(const {x,z,w,v,pitch,dx,dz,n,paired,filled} of clinicRows){
      for(const i of filled){
        const r=(i%n+.5)*pitch,f=paired?(i<n?.25:.75):.5
        const p=clinicWorld(x+dx*r+w*f,z+dz*r+v*f)
        const a=clinicYaw+Math.atan2(w,v)+(pick()<.47?Math.PI:0)
        park(...p,a,Math.floor(pick()*4),Math.floor(pick()*finishes.length),false,pick())
      }
    }
  }
  return cars
}

import {institute,plot,pixel,piGrade,piDoorways,piGarden,piCourt,deckCentre,deckWidth,piBase,piStair,courtY,reflecting,unit} from '../src/perimeter-plan.ts'
import {clamp,lerp,smooth,inRing} from '../src/geo.ts'
import {stepPoint} from '../src/site-stairs.ts'

const w=(u,v)=>plot(u,v).map(x=>Math.round(x*1000)/1000)
const trace=p=>p.map(([u,v])=>w(u,v))
const near=([x,z],a,b)=>Math.hypot(x-a,z-b)<.62
export function instituteMap(blocks,streets,areas){
  const b=blocks.find(b=>b.id===institute)
  if(!b)throw Error('Missing Perimeter Institute')
  // The original outline is the shadow of the upper floors. Use the
  // underlying walls for entry detection, terrain holes and the atlas.
  Object.assign(b,{ref:'PI',p:trace(piGrade),survey:b.p,entries:trace(piDoorways),
    holes:[trace(piGarden)],base:piBase,h:17.186,levels:4,publicLevels:2,visit:true})
  const pool=areas.findIndex(a=>a.type==='water'&&a.p.some(p=>near(p,1088.92,490.64)))
  if(pool<0)throw Error('Missing reflecting pool')
  areas.splice(pool,1,...reflecting.map(p=>({type:'water',p:trace(p),name:'Perimeter reflecting pool'})))
  const bottom=stepPoint(piStair,0,piStair.landing+piStair.run)
  const changes=[]
  for(const s of streets){
    const a=s.p[0]
    if(s.type==='foot'){
      // The waterfront walk continues between the V columns. Keep its
      // centre on the north side of the water even under the cantilever.
      if(near(a,1072.35,489.66))s.p=[a,w(40,89),w(378,89),w(441,89)]
      if(near(a,1146.52,489.12))s.p=trace([[441,89],[698,89],[772,89]])
      if(near(a,1196.22,488.38))s.p[0]=w(772,89)
      if(near(a,1197.92,504.88)){
        s.p=[w(783,210.5),w(802,210.5),w(832,205),...s.p.slice(1)]
        s.w=3.426
      }
      if(near(a,1198.6,488.33)&&s.p.length>2)s.p[1]=w(802,210.5)
      if(near(a,1138.47,489.2)){
        s.p=trace([[378,89],[389,105]])
        s.w=2.12;s.name='Bistro deck'
      }
      if(near(a,1139.69,491.74)){
        s.p=trace([[389,105],[389,159.6],[418,159.6],[441,159.6]])
        s.w=2.016
      }
      if(near(a,1089.98,518.33)){
        s.p=[piStair.origin,w(...piCourt)]
        s.w=deckWidth
      }
      if(near(a,1188.63,540.94)){
        const south=w(461,492)
        s.p.splice(4,0,south)
        changes.push({type:'foot',p:[w(461,476.5),south],w:3.124,surface:'concrete'})
      }
    }else if(s.type==='steps'&&near(a,1065.86,519.44)){
      s.p=[bottom,piStair.origin]
      s.w=piStair.w
    }
  }
  streets.push(...changes)
  areas.push({type:'paved',p:trace([[380,102],[420,110],[420,154],[441,154],[441,167],[397,167],[397,173],[380,173]])})
  areas.push({type:'paved',p:trace([[783,201],[799,197],[815,195],[814,236],[779,235],[779,223],[783,223]])})
}

export function instituteGrade(field,ix,trees,areas){
  for(let i=529;i<=606;i++)for(let j=238;j<=278;j++){
    const x=2*i,z=2*j,k=ix(i,j)
    const [u,v]=pixel(x,z)
    const blend=(y,a)=>{field[k]=lerp(field[k],y,clamp(a,0,1))}
    if(u>23&&u<783&&v>32&&v<205){
      const street=smooth(46,80,v)*smooth(114,94,v)*smooth(796,739,u)
      blend(-3.94,street)
      if(u>355&&u<453&&v>103&&v<176)blend(piBase-.066,1)
      if(v>105&&reflecting.some(p=>inRing(u,v,p)))field[k]=Math.min(field[k],-4.991)
    }
    if(u>=43&&u<=285&&v>246&&v<299)field[k]=Math.min(field[k],courtY(u)-.27)
    if(u>53&&u<101&&v>248&&v<289)field[k]=Math.min(field[k],-3.965)
    if(u<55&&u>-124&&Math.abs(v-deckCentre)<35){
      const f=clamp((44-u)*unit/piStair.run,0,1)
      const y=lerp(piStair.high,piStair.low,f)-.17
      if(field[k]>y)blend(y,smooth(35,12,Math.abs(v-deckCentre)))
    }
    if(u>766&&u<834&&v>187&&v<238)blend(piBase-.066,smooth(834,797,u))
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(x<1062||x>1203||z<479||z>548)continue
    const [u,v]=pixel(x,z)
    if((u>43&&u<786&&v>47&&v<369)||(u>=-113&&u<52&&Math.abs(v-deckCentre)<15))trees.splice(i,1)
  }
}

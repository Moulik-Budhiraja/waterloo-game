import {clamp,inRing,winding} from '../src/geo.ts'
import {revCentre,revBase,revDeck,revEntries,revHeight,revLocal,revOutline,revPublic,revRoof,revStation,revWalk,revWorld} from '../src/city-rev-plan.ts'

const rounded=([x,z])=>[+x.toFixed(3),+z.toFixed(3)]
const projected=points=>points.map(([u,v])=>rounded(revWorld(u,v)))

// The same glass link is mapped as both a footbridge and a solid
// building. Use the bridge for the crossing and join the short glazed
// vestibule to the public entrance. Leave both residence wings private.
export function eydtVillage(blocks,areas,streets){
  const hall=blocks.find(b=>b.id===revCentre)
  const j=blocks.findIndex(b=>b.id===1029186776)
  const walkway=streets.find(r=>r.name==='REV'&&r.bridge)
  if(!hall||j<0||!walkway)return
  const p=projected(revOutline)
  if(winding(p)>0)throw Error('Unexpected REV outline')
  blocks.splice(j,1)
  Object.assign(hall,{p,base:revBase,h:revRoof.lantern.y-revBase,levels:3,publicLevels:2,entries:projected(revEntries)})
  Object.assign(walkway,{p:[rounded(revDeck(0,revWalk.end)),rounded(revDeck(0,0))],w:2*revWalk.half})
  for(const r of streets){
    if(r===walkway||r.type!=='foot')continue
    for(let i=0;i<r.p.length;i++){
      const q=r.p[i],[u,v]=revStation(...q),[x,z]=revLocal(...q)
      if(Math.abs(u)<1.961&&Math.abs(v-revWalk.side)<1)r.p[i]=rounded(revDeck(Math.sign(u)*revWalk.half,revWalk.side))
      if(Math.abs(x-18.621)<.219&&Math.abs(z+6.503)<.56)r.p[i]=rounded(revWorld(17.896,-6.494))
    }
  }
  for(const [surface,points] of [
    ['paving_stones',[[10.052,35.664],[16.75,30.448],[21.701,27.731],[25.795,26.126],[24.77,35.247],[20.24,38.952],[11.05,40.028]]],
    ['concrete',[[17.31,-9.823],[21.83,-9.823],[22.27,-3.567],[17.31,-3.567]]],
    ['concrete',[[22.053,22.348],[29.535,22.348],[25.654,31.504],[20.973,31.504]]]
  ])areas.push({p:projected(points),type:'paved',surface})
}

export function eydtGrade(field,ix,layouts,trees){
  const centre=layouts.find(l=>revPublic(l.b))
  if(!centre)return
  for(let i=-517;i<=-466;i++)for(let j=-42;j<=32;j++){
    const k=ix(i,j),x=2*i,z=2*j,[u,v]=revLocal(x,z)
    if(inRing(x,z,centre.b.p))field[k]=Math.min(field[k],revBase-.129)
    const flat=(y,d,pad)=>{
      const t=clamp(1-d/pad,0,1)
      field[k]+=(y-field[k])*t*t*(3-2*t)
    }
    flat(revBase-.056,Math.max(7.36-u,u-23.626,29.147-v,v-39.192),3.621)
    flat(revBase-.046,Math.max(16.412-u,u-21.007,-8.276-v,v+4.55),2.442)
    const [s,t]=revStation(x,z)
    if(t< -1||t>revWalk.end+1.95||Math.abs(s)>6.75)continue
    const landing=Math.min(Math.abs(t-revWalk.side),Math.abs(t-revWalk.south))
    if(landing<6.3)flat(revHeight(t)-.052,Math.max(Math.abs(s)-2.549,landing-2.01),3.693)
    // Open up the creek beneath the deck. The general footbridge
    // terrain pass would otherwise pull a causeway up from the water.
    const span=Math.abs(t-31.342)
    if(span<10.504)flat(-.362,Math.max(span-4.137,Math.abs(s)-4.052)*.85,4.594)
    if(Math.abs(s)<3.231&&t> -1&&t<revWalk.end+1.95)field[k]=Math.min(field[k],revHeight(t)-.066)
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i],[u,v]=revStation(x,z),[a,b]=revLocal(x,z)
    if(Math.abs(u)<2.143&&v> -1.23&&v<revWalk.end||a>9.45&&a<24.162&&b>30&&b<39.074)trees.splice(i,1)
  }
}

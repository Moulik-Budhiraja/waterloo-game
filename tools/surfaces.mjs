import {joinGutters} from './finn-gutters.mjs'
import {westLoop} from '../src/tatham-fork.ts'
import {scienceApproaches} from '../src/science-approaches.ts'
import {connectorBend,connectorWidth,connectorPavement,approachWidth} from '../src/west-connector.ts'
import {cornerRoad,crossingApron,lakeCurb,lakeWalk,southwestRoad,southwestWalk} from '../src/columbia-corner.ts'
import {deckOutline} from '../src/city-deck.ts'
import {inset,pathPoint} from '../src/two-row-path.ts'
import {commonsSurfaces} from './arts-quad.mjs'
import aprons from './survey/aprons.json' with {type:'json'}
import {qWorld} from '../src/quantum-plan.ts'
import {mathWorld} from '../src/math-plan.ts'
import {dcWorld} from '../src/davis-plan.ts'
import {pacPoint,green,unionWorld,gathering} from '../src/union-plan.ts'
import {icefieldEntrance as drop} from '../src/grounds.ts'
// Raster masks let paths, junctions, plazas and lawn edges meet on a single
// height field, with no stacked road polygons or depth fighting.
import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {front,west,east,corner} from '../src/plaza.ts'
import {local,bounds,segments,clamp,CENTER,insideWorld,COVER_HALF} from '../src/geo.ts'
import {parkSurfaces} from './park.mjs'
import {westSurfaces} from './west-map.mjs'
import {wmrcSurfaces} from './city-wmrc.mjs'
// The court and its three paths, traced from the city's spring 2026 10 cm image
// and checked against summer 2025. The mapped strokes leave two corners of the
// court unpaved and run 1 to 1.7 m wide of the lawns. Later entries win.
// See tools/world/findings/fix-model-campus-table-1/README.md.
const westSide=[[119.55,131.25],[117.4,129.5],[115.4,127.4],[113.5,125.2],[111.6,122.9],[109.9,120.5]]
export const southCourt=[
  ['paved',[[121.5,112.85],[125.5,112.5],[125.5,117.6],[124.15,118.1]]],
  ['paved',[[130.75,104.3],[136.02,114.52],[127.75,118.55],[126.5,117.9],[130.3,104.5]]],
  // East lawn, from the wall round to the Two Row Path
  ['grass',[[136.02,114.52],[127.75,118.55],[127.3,118.95],[127.05,119.6],[122,132.8],[123.5,133.1],[125.5,133.45],
    [127.5,133.6],[129.5,133.6],[131.5,133.1],[133.2,132.3],[134,127],[137.08,116.71]]],
  // North lawn, along the Two Row Path and the path to the west door
  ['grass',[[90.2,92],[95,100.2],[101.8,109.8],[106.4,116.3],[107.2,116.65],[109.5,115.6],[112.2,114.3],[114.5,113.2],
    [114.1,112.21],[110,112.5],[105.4,110.2],[96.5,98.2],[91.5,91.8]]],
  // The same lawn continues east behind a line of limestone blocks.
  ['grass',[[133,132.35],[134.35,131.65],[136.55,130.65],[138.7,129.6],[139.95,129.05],[141.15,128.6],[143.3,128.25],[145.3,128.15],
    [146.4,128.2],[148.4,128.75],[150.5,129.6],[151.08,128.57],[152,123.5],[147,122],[138,122],[133,127]]],
  // Paving reaches the face of the blocks at their west end.
  ['paved',[[133,132.35],[134.35,131.65],[136.55,130.65],[138.7,129.6],[139.95,129.05],[140.6,130.4],[136.6,132.6],[133.6,133.5]]],
  // Landing and stone steps at the two south doors of the east wing
  ['concrete',[[136.95,116.44],[137.74,118.06],[139.35,117.27],[138.57,115.65]]],
  ['concrete',[[142.46,113.6],[143.16,115.03],[145.04,114.11],[144.35,112.68]]],
  // Lawn between the paths. People cut its two eastern sides down to soil.
  ['gravel',[[108.9,118.9],[112.3,117.3],[116,115.35],[119.9,113.6],[121.5,112.85],[121.75,113.1],[124.15,118.1],
    [123.95,119],[123.4,121],[122.45,124.2],[121.85,126],...westSide]],
  ['grass',[[108.9,118.9],[112.3,117.3],[116,115.45],[118.9,114.3],[120.9,114],[121.8,115.4],[122.7,117],[122.95,118.5],
    [122.85,119.8],[122.6,121.2],[122.2,122.6],[121.95,124],[121.7,125.3],[121.5,126.8],...westSide]]
]
// The Two Row Path is 6.4 m wide all the way to Ring Road. The mapped outlines
// were up to 1.5 m wider, and a concrete walk ran across its east end. Lawns and
// beds reach a little under the edge, because the ground shader cuts it exactly.
const band=(a,b,t,u)=>{
  const n=Math.ceil((b-a)/1.2),side=t=>Array.from({length:n+1},(_,i)=>pathPoint(a+(b-a)*i/n,t))
  return [...side(t),...side(u).reverse()]
}
const under=3.08
// By the letters the east edge is two courses in. See eastInset in src/two-row-path.ts.
export const lettersEast=under-inset
export const pathEdges=[
  // Square corners where the cross walk meets it
  ['grass',[pathPoint(49,-lettersEast),pathPoint(57.4,-lettersEast),pathPoint(59,-5.2),pathPoint(49,-5.2)]],
  ['grass',[pathPoint(64.9,-under),[72.4,67.9],pathPoint(72,-5.2),pathPoint(72,-under)]],
  ['grass',band(-12,50,-5.2,-lettersEast)],
  ...[[72,82,5.2],[89.6,126.3,5.2],[129.1,146.4,3.5],[150.2,163,3.5]].map(([a,b,w])=>['grass',band(a,b,-w,-under)]),
  ...[[2.5,18.4,3.6],[31,50,3.6],[64.8,90,3.6],[98.3,120.9,4.1],[128.8,147.5,5.6]].map(([a,b,w])=>['grass',band(a,b,under,w)]),
  ...[[19.2,23.2],[152.8,172.6]].map(([a,b])=>['garden',band(a,b,under,3.6)]),
  // A dark scratch in the land map beside the west walk
  ['paved',band(125.6,128,2.4,3.5)],
  // South walk to the garden loop, one width and one material, and the bed beside it
  // Clear the mapped paver stroke under the bed and along the lawn.
  ['grass',[[117,146],[119.5,146],[119.5,150.5],[116.75,150.5]]],
  ['garden',[[119.6,139],[123.4,139.3],[119.6,146.6],[117,146.1]]],
  ['grass',[[116.9,137.2],[114.9,143.4],[111.5,145.1],[111.2,144.3],[114.3,140.6]]],
  // Carry the concrete fork around the rounded planting tip to westLoop.
  // The aerial trace is fitted to the existing loop ends at z=150.5.
  ['concrete',[[109,149.75],[114,147],[116.5,147],[116.5,150.5],[110,150.5]]],
  ['garden',[[109.25,150.57],[113.63,148.45],[114,148.38],[114.35,148.46],
    [114.62,148.68],[114.77,149.02],[114.76,149.38],[114.45,150.5],[113.94,152],[113.28,154],[110,154]]],
  ['concrete',[[116.5,145.85],[117.1,145.85],[117.32,146.5],[117.42,147.3],[117.1,150.5],[116.5,150.5]]],
  // Clear the diagonal map remnant inside the concrete fork, below
  // the sloping paver joint and clear of the lawn.
  ['concrete',[[114.5,145.8],[115.7,145.8],[115.7,146.5],[109.6,150.2],[107.6,150.2],[111,147.8]]],
  ['paved',[[116.9,137.2],[119.9,138.2],[117.1,145.9],[114.2,145]]],
  ['concrete',[[143.5,134.2],[147.3,134.7],[145.4,137.2],[143.6,139.6],[140.7,139.6],[141.9,137.9]]],
  ['paved',[[149.2,129.2],[150.35,129.6],[151.2,128.9],[152.7,130.4],[150.2,136.2],[147.35,135.7],[146.6,134.6]]],
  // Walking and footsteps still need the middle in one piece.
  ['paved',band(147,179.5,-under,under)]
]
southCourt.push(...pathEdges)
const colors={grass:'#000000',wood:'#800080',water:'#00ffff',parking:'#ff0000',paved:'#00ff00',concrete:'#0000ff',pitch:'#ffffff',garden:'#ff00ff',track:'#ffff00',gravel:'#7a007a'}
function surface(k,s){
  if(s==='paving_stones'||s==='sett')return colors.paved
  if(s==='concrete'||s==='concrete:plates'||s==='wood')return colors.concrete
  if(['dirt','unpaved','gravel','sand','compacted','fine_gravel','ground'].includes(s))return '#7a007a'
  if(k==='paved'||k==='steps')return colors.paved
  if(k==='foot'&&!s)return colors.concrete
  if(k==='stream')return colors.water
  if(k==='rail')return '#ad00a2'
  return colors.parking
}
function path(g,p,closed=true){
  g.moveTo(...p[0])
  for(let j=1;j<p.length;j++)g.lineTo(...p[j])
  if(closed)g.closePath()
}
const stroke=(g,p,w,c)=>{
  if(g.record)return g.record(p,[],c,w,true)
  g.beginPath();path(g,p,false);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
const fill=(g,p,holes,c)=>{
  if(g.record)return g.record(p,holes??[],c,0)
  g.beginPath();path(g,p)
  if(holes)for(const h of holes)path(g,h)
  g.fillStyle=c;g.fill('evenodd')
}
// Four-way asphalt flare at Columbia Lake. See world/findings/reach-3.
// Taper the southwest exit into the existing 3.3 m bike stroke. The aerial
// outline on its northwest side includes a strip of worn grass.
export const laurelApron=[
  [-980.17,-745.1],  [-975.27,-743.78],  [-973.27,-743.47],  [-971.67,-743.56],  [-969.87,-744.05],
  [-968.36,-744.84],  [-967.05,-746.03],  [-966.05,-747.53],  [-964.63,-750.42],  [-963.11,-754.02],
  [-960.65,-757.01],  [-959.23,-756.1],  [-961.11,-752.7],  [-962.75,-746.41],  [-963.36,-744.11],
  [-963.47,-742.11],  [-963.08,-740.91],  [-962.28,-740.01],  [-960.99,-739.2],  [-955.7,-737.07],
  [-951.1,-734.84],  [-952.12,-732.55],  [-959.21,-734.99],  [-961.61,-735.7],  [-963.51,-735.81],
  [-965.41,-735.52],  [-966.91,-734.93],  [-968.22,-734.03],  [-969.13,-732.84],  [-971.65,-728.75],
  [-973.66,-725.96],  [-976.78,-723.98],  [-978.12,-725.88],  [-976.15,-728.47],  [-974.56,-729.66],  [-972.57,-733.58],
  [-972.52,-734.56],  [-972.31,-735.96],  [-972.8,-737.56],  [-973.69,-739.17],  [-974.49,-740.07],
  [-976.09,-740.78],  [-981.08,-743.44],
]
// Columbia Lake T, Waterloo spring 2026 layer 44. The west lip extends
// farther than the east, then both taper into the existing north stroke.
const laurelFork=[
  [-1066.75,-644.15],[-1066.69,-645.44],[-1066.36,-646.26],[-1064.62,-647.43],[-1061.84,-648.43],
  [-1059.55,-649.94],[-1057.45,-651.77],[-1056.15,-653.69],[-1053.47,-651.79],
  [-1054.36,-650.57],[-1054.96,-649.54],[-1055.31,-648.58],[-1055.44,-647.43],[-1055.16,-646.33],
  [-1054.61,-645.32],[-1053.45,-644.19],[-1051.25,-642.95],[-1052.1,-642.7],[-1058.34,-643.43],
]
export function lakeCorner(g){
  // Replace the grass wedge between the mapped footpath and the road.
  fill(g,[...lakeCurb,[-1307.5,-76.8],[-1307,-71],[-1292,-70]],null,colors.parking)
  fill(g,lakeWalk,null,colors.concrete)
}
// Ring Road at the Laurel Creek footbridge. Waterloo spring 2026, layer 44.
// The drive mouths stay asphalt under the existing ladder markings.
const needlesLandings=[
  [[-203,-42.96],[-198.72,-44.3],[-197.47,-40.71],[-201.9,-39.28]],
  [[-196.9,-22.65],[-191.74,-24.28],[-190.49,-20.69],[-195.5,-19.03]],
  [[-189.79,-46.97],[-188.32,-48.44],[-185.06,-48.48],[-183.55,-44.66],[-184,-42],[-187.46,-40.3],[-188.66,-43.77]],
  [[-181.61,-23.77],[-182.6,-26.65],[-178.1,-28.03],[-177.44,-26.82],[-177,-22.99],[-180.96,-21.88]],
  [[-187.46,-46.3],[-184.48,-47.05],[-183.39,-41.64],[-178.19,-23.76],[-181.74,-23.07],[-187.83,-40.93]],
  // Flare into the west walk. Keep the grass strip between walk and curb.
  [[-210,-28.7],[-205,-30.1],[-203.65,-30.94],[-201.94,-32.6],[-201.1,-34.5],
   [-197.04,-22.11],[-201.7,-24.2],[-204.8,-25.5],[-207,-25.22],[-210.3,-24.73],[-211.7,-25.23],[-211.92,-26.9]],
  // Taper the old bank outlines into the ends of the two rail bases.
  [[-225.67,-24.17],[-222.85,-24.73],[-222.53,-23.11],[-223.63,-22.18],[-225.67,-22.06]]
]
const needlesDeck=r=>r.bridge&&r.p[0][0]===-222.85&&r.p[0][1]===-24.73

export const scienceReturns=scienceApproaches.map(({x,z,yaw,width,length,flare})=>{
  const point=(u,v)=>local(x,z,yaw,u*width/2,v)
  // Flare the C2 return into the existing off-centre pad at the north walk.
  if(flare)return [point(-1,-.3),point(1,-.3),point(1,length),
    point(-1,length),point(-1.96,9.5),point(-1.96,6.3),point(-1,5.1)]
  return [point(-1,-.3),point(1,-.3),point(1,length),point(-1,length)]
})

// Path 2 East at Engineering 3, spring 2026 city orthophoto. Draw the
// landings first, then flare the service road to contain the full zebra.
export const e3Returns=[
  ['concrete',[[84.2,-261.85],[88.5,-268.3],[89.1,-272.1],[90.2,-273.4],[94.85,-268.1],[88,-264]]],
  ['concrete',[[95,-261],[99.25,-263.5],[103.7,-258.6],[102.8,-257.9],[100.2,-258.7],[98.4,-259.2]]],
  ['parking',[[85,-262.4],[87.9,-264.2],[89.6,-265.9],[92.6,-268.25],[94.7,-268.4],[96,-268],[97,-266],[100,-263.8],[97.6,-261.35],[95,-259.2],[94.2,-259.1],[92.9,-259.35],[91,-259.1]]],
  ['parking',[[99.25,-263.5],[101.8,-264.45],[104.8,-259.45],[103.28,-258.25],[102.82,-257.8],[100.7,-260.15],[100.45,-261.5]]],
  ['parking',[[90.45,-273.08],[91.2,-273.7],[93.3,-271.4],[92.68,-270.55]]],
  // Join the two sides of the T without widening the path along E3.
  ['parking',[[12,-219.4],[21,-224],[23.5,-220.5],[22.8,-219.3],[21.7,-217],[21.6,-215.8],[20.5,-215.2],[15,-213.6]]],
  ['parking',[[6,-216.3],[8,-216.9],[10,-212.25],[7,-213.4],[6,-213.7]]]
]
// Clear the split mapped slab around Tatham's west planting. The bed
// meets the existing lot mulch on its west and the south survey at v=43.
export const westPlanting=[
  ['grass',[[111,154],[113.7,150.5],[117.8,150.5],[116.4,157],[116.65,161],[119.5,166.5],[118.5,169.6],[112.4,166.8],[110.6,161]]],
  ['garden',[[110,154],[114,154],[114,163],[114.5,164.14],[111.7,165.5],[111,162],[110,161]]],
  ['concrete',westLoop]
]
// 392 Albert, south walk and turn along the facade. Metres along Albert
// and toward the building from reach-9. See world/findings/reach-9.
export const albert392=[
  [9.05,.42],[11.65,.42],[11.65,6.05],[7.8,6.05],[7.8,5],
  [-1.2,5],[-1.2,3.48],[6.7,3.48],[8.45,2.04]
].map(([s,t])=>[443.585+.465*s+.885*t,-1179.168+.885*s-.465*t])

export function surfaces(g,campus,inside,landings=aprons) {
  g.lineCap='round';g.lineJoin='round'
  const zones=campus.areas.filter(inside),lines=campus.streets.filter(v=>!v.sky&&inside(v))
  for(const kind of ['wood','parking','paved','pitch','grass','garden','water'])for(const a of zones){
    if(a.type!==kind)continue
    if(kind==='grass'&&a.name&&!/green/i.test(a.name))continue
    let color=kind==='paved'?surface(kind,a.surface):colors[kind]
    if(kind==='pitch'&&a.sport==='tennis')color=colors.track
    if(kind==='pitch'&&a.sport==='baseball')color='#9f007e'
    if(kind==='parking')stroke(g,[...a.p,a.p[0]],.52,colors.concrete)
    fill(g,a.p,a.holes,color)
  }
  // University survey footprints retain the flares and corners at
  // junctions. Later, higher resolution street and precinct layers win.
  for(const a of landings)if(inside(a)){
    // Obsolete offset brick footprints protruded past the south rail.
    const [x,z]=a.p[0]
    if(a.surface==='paving_stones'&&((x===-209.58&&z===-27.53)||(x===-221.81&&z===-22.46)))continue
    // The southeast Two Row connector has a surveyed footprint as well
    // as a centreline. Both layers must agree on the light finish.
    const connector=x===87.69&&z===67.95&&a.surface==='asphalt'
    fill(g,a.p,a.holes,connector?colors.paved:surface('foot',a.surface))
  }
  for(const r of lines)if(r.type==='stream')stroke(g,r.p,r.w,colors.water)
  for(const a of zones)if(a.surveyed&&a.type==='paved')fill(g,a.p,a.holes,surface('foot',a.surface))
  // Private driveways stop at the curb. Draw sidewalks over them so the
  // concrete band continues across the apron. The shorter paths join the
  // front steps to the nearest pavement.
  g.lineCap='butt'
  for(const r of lines)if(r.type==='driveway')stroke(g,r.p,r.w,surface(r.type,r.surface))
  g.lineCap='round'
  for(const r of lines)if(r.type==='approach'){
    // Keep the south house walk connected to the asphalt shoulder.
    const p=r.p[0][0]===-1024.47&&r.p[0][1]===756.61?[...r.p,[-1020.44,751.38]]:r.p
    stroke(g,p,r.w,surface(r.type,r.surface))
  }
  // Carry Albert's east sidewalk to the Cardill crossing under the curb.
  const cardill=[[432.31,-1200.65],[430.52,-1204.23]]
  if(inside({p:cardill}))stroke(g,cardill,2,colors.concrete)
  // Lay the Craigleith entrance beneath the road and its narrow curb.
  // Overlap the trail at the sidewalk, which is painted last.
  const entrance=[[-1040.55,738.84],...connectorPavement.slice(0,2)]
  if(inside({p:entrance}))stroke(g,entrance,approachWidth,colors.parking)
  const veh=lines.filter(r=>['road','service','aisle'].includes(r.type))
  for(const r of veh)if(!r.outline&&r.type!=='aisle')stroke(g,r.p,r.w+.45,colors.concrete)
  for(const r of veh)if(!r.outline)stroke(g,r.p,r.w,surface(r.type,r.surface))
  // Lay the flare below the continuous compacted cross trail.
  if(inside({p:laurelFork}))fill(g,laurelFork,null,colors.parking)
  for(const r of lines){
    if(!['foot','steps','bike','rail'].includes(r.type)||r.cross||needlesDeck(r))continue
    // The mapped grass track south of the T leaves the lawn intact.
    if(r.type==='foot'&&r.surface==='grass'&&r.p.at(-1)[0]===-1060.59&&r.p.at(-1)[1]===-643.46)continue
    // End the round bike stroke inside the flare so its cap cannot
    // project across the gravel and into the grass on the south side.
    if(r.type==='bike'&&r.surface==='asphalt'&&r.p.at(-1)[0]===-1058.34&&r.p.at(-1)[1]===-643.43){
      stroke(g,r.p.slice(0,-1),r.w,colors.parking)
      continue
    }
    // Preserve the road tie and let the Craigleith sidewalk cross the trail.
    if(r.type==='foot'&&r.p[0][0]===-1040.55&&r.p[0][1]===738.84&&r.p[5]?.[0]===-985.32){
      stroke(g,connectorPavement.slice(1),approachWidth,colors.parking)
    }else if(r.type==='foot'&&r.surface==='asphalt'&&r.p.at(-1)[0]===-28.79&&r.p.at(-1)[1]===-50.03){
      // Waterloo spring 2026, layer 44. The existing pale apron follows
      // the fork. Stop before the asphalt cross path at the far end.
      stroke(g,r.p.slice(1),r.w,colors.paved)
    }else if(r.type==='foot'&&r.surface==='asphalt'&&r.p[0][0]===87.35&&r.p[0][1]===63.78&&r.p.at(-1)[0]===82.21){
      stroke(g,r.p,r.w,colors.paved)
    }else if(r.type==='foot'&&r.surface==='metal'&&r.p[0][0]===20.4&&r.p[0][1]===-16.13){
      // Waterloo spring 2026, layer 44. The loop in the Physics plaza
      // has the same pale paving as the rest of the plaza.
      stroke(g,r.p,r.w,colors.paved)
    }else stroke(g,r.p,r.w,surface(r.type,r.surface))
    // Physics south court, Waterloo spring 2026. Restore the mapped edge
    // of the pavers over the round end of the asphalt path to the bench.
    if(r.type==='foot'&&r.p.at(-1)?.[0]===27.99&&r.p.at(-1)[1]===-36.57){
      const court=zones.find(a=>a.type==='paved'&&a.p.some(([x,z])=>x===25.13&&z===-35.62))
      if(court){
        g.save()
        g.beginPath();g.rect(24,-39,6,4);g.clip()
        fill(g,court.p,court.holes,colors.paved)
        g.restore()
      }
    }
  }
  if(inside({p:laurelApron}))fill(g,laurelApron,null,colors.parking)
  if(inside({p:connectorBend})){
    // Ease the wider bend into the measured approaches.
    const first=connectorBend[0],last=connectorBend.at(-1)
    const edge=side=>connectorBend.map(([x,z],i)=>{
      const [a,b]=connectorBend[i-1]||first,[u,v]=connectorBend[i+1]||last
      const t=Math.min(1,Math.hypot(x-first[0],z-first[1])/3,Math.hypot(x-last[0],z-last[1])/3)
      const k=side*(approachWidth+(connectorWidth-approachWidth)*t)/(2*Math.hypot(u-a,v-b))
      return [x-k*(v-b),z+k*(u-a)]
    })
    fill(g,[...edge(1),...edge(-1).reverse()],null,colors.parking)
  }
  // Surveyed carriageways change width as turn pockets open up. Fill the
  // actual curb-to-curb shape over OSM footways that end on a road node.
  for(const r of veh)if(r.outline)fill(g,r.outline,null,surface(r.type,r.surface))
  for(const a of campus.streetPlan?.patches||[])if(inside(a))fill(g,a.p,null,colors[a.surface])
  for(const p of needlesLandings)if(inside({p}))fill(g,p,null,colors.parking)
  for(const r of lines)if(r.bridge){
    g.lineCap=needlesDeck(r)?'butt':'round'
    stroke(g,r.p,r.w,colors.concrete)
  }
  g.lineCap='round'
  if(inside({p:[[-246,-201],[-109,-67]]})){
    const patch=(p,c)=>fill(g,p.map(([u,v])=>qWorld(u,v)),null,c)
    patch([[-49,-15.45],[-19.83,-15.45],[-15.93,-4.42],[-21.87,-4.42],[-21.87,26.63],[-32.105,26.63],[-33.22,-1.76],[-47.71,-5.72]],colors.paved)
    patch([[-48.98,-15.71],[-19.14,-15.71],[-18.927,-5.75],[-34.171,-5.75],[-48.96,-9.808]],colors.concrete)
    patch([[-36.525,-36.111],[-16.042,-36.111],[-16.042,-30.548],[-36.525,-30.548]],colors.concrete)
    patch([[28.977,-30.448],[43.823,-30.448],[47.742,-20.731],[48.718,-11.452],[42.34,-11.452],[28.977,-18.407]],colors.concrete)
    stroke(g,[qWorld(40.461,-35.714),qWorld(40.461,-19.701)],3.081,colors.paved)
    stroke(g,[qWorld(43.951,30.77),qWorld(44.29,39.851)],3.128,colors.paved)
  }
  if(inside({p:[[-227,-289],[-76,-154]]})){
    const patch=(p,c)=>fill(g,p.map(([u,v])=>mathWorld(u,v)),null,c)
    patch([[-32.07,-40.17],[-22.73,-40.13],[-22.73,17.22],[-31.681,17.22]],colors.concrete)
    patch([[22.98,-36.478],[31.652,-36.478],[31.652,26.522],[22.98,26.522]],colors.concrete)
    patch([[-41.49,23.56],[-15.54,23.56],[-15.54,46.98],[-27.37,46.98],[-34.991,39.937],[-39.21,34.875]],colors.concrete)
    stroke(g,[mathWorld(-34.416,29.184),mathWorld(-43.662,23.934),mathWorld(-49.5,18.708)],3.513,colors.paved)
    stroke(g,[mathWorld(-24.515,46.113),mathWorld(27.884,46.996),mathWorld(34.531,43.611),mathWorld(34.039,25.644)],3.324,colors.concrete)
  }
  if(inside({p:[[-178,-391],[61,-239]]})){
    const patch=(p,c)=>fill(g,p.map(([u,v])=>dcWorld(u,v)),null,c)
    patch([[-114,-105],[-19,-105],[-21,-54],[-36,-43.49],[-71.64,-43.7],[-95.17,-60.27],[-95.17,-76.75],[-114,-76.75]],'#7a007a')
    patch([[-22,-73.97],[4,-73],[5,-32.68],[-9.34,-32.68],[-20.25,-32.68],[-26.706,-40.84],[-36.27,-43.34]],colors.paved)
    patch([[41.53,-50.687],[66.455,-54.157],[77.134,-52.31],[77.277,-38.063],[65.43,-38.015],[55.513,-32.407],[40.664,-32.407]],colors.paved)
    patch([[57.36,-38.681],[61.697,-38.751],[65.96,-33.85],[65.981,-16.906],[61.781,-15.571],[61.613,-34.606]],colors.paved)
  }
  // Pavers run from wall to lawn in the court at South Campus Hall.
  for(const [c,p] of westPlanting)if(inside({p}))fill(g,p,null,colors[c])
  for(const [c,p] of southCourt)if(inside({p}))fill(g,p,null,colors[c])
  if(inside({p:[[-406,-362],[-154,-123]]})){
    const piazza=(transform,p,c)=>fill(g,p.map(([u,v])=>transform(u,v)),null,c)
    fill(g,[[-317.636,-282.438],[-312.231,-286.393],[-297.111,-292.744],[-290.112,-274.218],[-291.648,-261.826],[-299.85,-258.63],[-307.15,-272.446]],null,colors.paved)
    piazza(pacPoint,[[-67.692,16.551],[-54.018,16.728],[-54.266,30.942],[-42.016,30.842],[-42.191,37.442],[-40.443,47.061],
      [-61.489,47.615],[-84.181,48.059],[-84.181,37.338],[-67.692,37.338]],colors.paved)
    piazza(pacPoint,[[-54.279,23.781],[-57.177,23.728],[-60.134,26.923],[-60.134,36.778],[-48.477,36.778],[-46.684,34.114],[-46.684,31.059],[-54.279,31.059]],colors.garden)
    piazza(pacPoint,[[-61.061,-32.796],[-54.39,-32.796],[-54.39,-25.97],[-61.061,-25.97]],colors.paved)
    piazza(green,[[-5.094,-61.742],[2.083,-61.742],[2.083,-46.777],[4.061,-46.777],[4.061,69.336],[10.522,74.215],[7.769,78.618],[3.246,76.86],[3.246,105.815],[-7.983,105.815],[-7.983,69.13]],colors.paved)
    piazza(green,[[-34.966,106.134],[-34.769,97.281],[-10.492,77.828],[-8.181,80.317],[-8.181,106.134]],colors.paved)
    piazza(green,[[-1.905,-2.531],[33.985,-2.523],[33.985,4.733],[-1.905,4.733]],colors.paved)
    stroke(g,[green(0,1.247),green(36.58,1.88)],3.87,colors.concrete)
    piazza(unionWorld,[[-29.475,-49.568],[19.31,-48.644],[20.945,-24.966],[8.422,-14.639],[-14.694,-11.838],[-35.066,-16.715],[-35.503,-31.61]],colors.paved)
    piazza(unionWorld,[[-56.058,31.213],[-34,30.423],[-21.741,38.433],[-43.203,58.517],[-61.158,43.902]],colors.paved)
    piazza(unionWorld,[[-96.588,7.57],[-81.055,7.54],[-80.574,20.461],[-97.662,21.73]],colors.concrete)
    stroke(g,[gathering,[gathering[0]+.001,gathering[1]]],16.989,colors.garden)
  }
  if(inside({p:[[-534,-659],[-454,-569]]})){
    // The junction at CIF is paved right out to the circular planter.
    const patch=(p,c)=>fill(g,p.map(([u,v])=>drop.world(u,v)),null,c)
    patch([[18,-18.34],[33.44,-18.85],[33.75,-1.73],[38.77,1.998],[51.975,2.63],[51.92,7.32],[17.718,2.614]],colors.concrete)
    const island=(r,c)=>patch(Array.from({length:64},(_,i)=>[38.054+r*Math.sin(i*Math.PI/32),-10.663+r*Math.cos(i*Math.PI/32)]),c)
    island(12.09,colors.concrete)
    for(const road of veh)if(road.type==='service'&&road.w>7)stroke(g,road.p,road.w,colors.parking)
    island(11.657,colors.parking)
    island(4.364,colors.concrete)
    island(3.997,colors.garden)
    island(2.76,colors.grass)
    // This is a local repaint over the CIF island. A full-map recording
    // must not replay the untrimmed Porter fork on the other side of campus.
    if(g.record)g.repaint=[-534,-659,-454,-569]
    for(const l of lines)if(l.type==='foot')stroke(g,l.p,l.w,surface(l.type,l.surface))
    if(g.record)g.repaint=undefined
  }
  // Solid apron in front of the University Shops row and the covered arcade.
  if(inside({p:[[198,-292],[315,-170]]})){
    fill(g,[[212,-240],[274,-275],[300,-232],[282,-185],[228,-219]],null,colors.parking)
    stroke(g,[[230,-237],[241,-242.9]],2.45,colors.concrete)
    fill(g,[front(-22.6,-1.15),front(21.6,-1.15),front(21.6,3.389),front(-22.6,3.389)],null,colors.concrete)
    fill(g,[front(21.16,3.35),front(26.271,3.35),front(29.13,.715),front(29.13,-15.712),
      front(21.16,-15.712)],null,colors.concrete)
    fill(g,[front(25.413,-.744),front(28.58,-.744),front(28.58,-9.822),front(25.413,-9.822)],null,colors.garden)
    stroke(g,[[228,-224],[287,-178]],3.8,colors.concrete)
  }
  if(inside({p:[[209,-363],[425,-136]]})){
    // Continuous paved shoulders beneath the storefronts and parking aprons.
    for(const [proj,left,right,start,end,curb] of [
      [west,-85.62,2.416,7.16,17.074,2.471],
      [east,-36.381,28.134,-.32,10.586,3.815],
      [corner,-6.987,16.53,-1.82,6.084,1.198],
    ]) {
      fill(g,[proj(left,start),proj(right,start),proj(right,end),proj(left,end)],null,colors.parking)
      fill(g,[proj(left,start),proj(right,start),proj(right,start+curb),proj(left,start+curb)],null,colors.concrete)
    }
    fill(g,[east(-37.292,-.14),east(-28.786,-.14),east(-28.786,10.301),east(-37.148,10.34)],null,colors.concrete)
    fill(g,[east(17.804,2.992),east(29.1,2.992),east(29.1,10.422),east(17.804,10.346)],null,colors.concrete)
    // The narrow cut-through rises from the main customer court to the
    // shops beside University. Carry the two sidewalks round both corners.
    const pad=(a,b,v,t,colour)=>fill(g,[east(a,v),east(b,v),east(b,t),east(a,t)],null,colour)
    pad(14.667,25.381,14.652,53.585,colors.parking)
    pad(23.554,60.912,9.071,18.604,colors.parking)
    pad(23.831,26.401,18.156,55.343,colors.concrete)
    pad(25.285,37.844,17.768,19.245,colors.concrete)
    pad(18.276,26.038,17.482,19.003,colors.concrete)
    pad(27.122,52.576,8.571,10.138,colors.concrete)
    pad(18.582,23.993,52.463,55.354,colors.concrete)
  }
  if(inside({p:[[-55,18],[78,112]]}))commonsSurfaces(g,{fill,stroke,colors})
  if(inside({p:deckOutline}))fill(g,deckOutline,null,colors.parking)
  if(inside({p:lakeWalk}))lakeCorner(g)
  if(inside({p:cornerRoad}))fill(g,cornerRoad,null,colors.parking)
  if(inside({p:crossingApron}))fill(g,crossingApron,null,colors.concrete)
  if(inside({p:southwestRoad}))fill(g,southwestRoad,null,colors.parking)
  if(inside({p:southwestWalk}))fill(g,southwestWalk,null,colors.concrete)
  for(const [material,p] of e3Returns)if(inside({p}))fill(g,p,null,colors[material])
  for(const p of scienceReturns)if(inside({p}))fill(g,p,null,colors.concrete)
  if(inside({p:albert392}))fill(g,albert392,null,colors.concrete)
  parkSurfaces(g,inside,{fill,stroke,colors})
  westSurfaces(g,inside,{fill,stroke,colors})
  if(campus.blocks.some(b=>b.ref==='WMRC'))wmrcSurfaces(g,inside,{fill,colors})
}
export async function rasterize(campus,out){
  const dir=join(out,'land')
  mkdirSync(dir,{recursive:true})
  const shared=new Map()
  const tiles=[]
  const extent=new Map()
  const test=(x,z,w,pad)=>a=>{
    if(!extent.has(a))extent.set(a,bounds(a.p))
    const [a0,b0,a1,b1]=extent.get(a)
    return a1>=x-pad&&a0<x+w+pad&&b1>=z-pad&&b0<z+w+pad
  }
  const px=6,n=256*px, tile=createCanvas(n+4,n+4),g=tile.getContext('2d')
  const holes=createCanvas(n+4,n+4).getContext('2d')
  const limit=COVER_HALF/256
  for(let i=-limit;i<limit;i++)for(let j=-limit;j<limit;j++){
    const x=i*256,z=j*256
    const u=clamp(CENTER[0],x,x+256),v=clamp(CENTER[1],z,z+256)
    if(!insideWorld(u,v,-316)&&!insideWorld(x+128,z+128,-476))continue
    const key=i+'_'+j
    g.setTransform(1,0,0,1,0,0)
    g.fillStyle='#000000';g.fillRect(0,0,n+4,n+4)
    g.setTransform(px,0,0,px,2-x*px,2-z*px)
    const include=test(x,z,256,18)
    surfaces(g,campus,include)
    // Cut the terrain away under walkable floors so adjoining foundations
    // at different elevations cannot push soil up through a public room.
    // Rasterise the voids separately. A destination-out path in a transformed
    // canvas can be composited at the wrong origin by some Skia backends.
    const floors=campus.blocks.filter(b=>b.visit&&include(b))
    if(floors.length){
      holes.setTransform(1,0,0,1,0,0)
      holes.clearRect(0,0,n+4,n+4)
      holes.setTransform(px,0,0,px,2-x*px,2-z*px)
      for(const b of floors)fill(holes,b.p,b.holes,'#fff')
      const cut=holes.getImageData(0,0,n+4,n+4)
      const terrain=g.getImageData(0,0,n+4,n+4)
      for(let k=3;k<terrain.data.length;k+=4)terrain.data[k]=255-cut.data[k]
      g.setTransform(1,0,0,1,0,0)
      g.putImageData(terrain,0,0)
    }
    if((i===-2||i===-1)&&(j===-1||j===0)){
      const copy=createCanvas(n+4,n+4).getContext('2d')
      copy.drawImage(tile,0,0)
      shared.set(key,copy)
    }else writeFileSync(join(dir,key+'.png'),tile.toBuffer('image/png'))
    tiles.push(key)
  }
  joinGutters(shared,n)
  for(const [key,ctx] of shared)writeFileSync(join(dir,key+'.png'),ctx.canvas.toBuffer('image/png'))
  return tiles
}

export function inspect(campus,x,z,w,scale,output) {
  const n=w*scale,c=createCanvas(n,n),g=c.getContext('2d')
  g.setTransform(scale,0,0,scale,n/2-x*scale,n/2-z*scale)
  g.fillStyle='#000';g.fillRect(x-w/2,z-w/2,w,w)
  const inside=a=>{const [u,v,m,l]=bounds(a.p);return u<=x+w*.5&&m>=x-w*.5&&v<=z+w*.5&&l>=z-w*.5}
  surfaces(g,campus,inside)
  const pix=g.getImageData(0,0,n,n)
  const cols=[[118,151,85],[107,103,96],[64,138,151],[66,132,122],[180,134,102],[187,187,177],[202,183,164],[91,157,88]]
  for(let i=0;i<pix.data.length;i+=4){
    const [a,b,c]=pix.data.subarray(i,i+3),id=(a>120?1:0)+(b>120?2:0)+(c>120?4:0)
    pix.data.set(id===4?[114,93,60]:id===2?[206,189,170]:id===6?[80,150,175]:id===5?[75,110,60]:cols[id===1?1:id===7?7:0],i)
  }
  g.save();g.resetTransform();g.putImageData(pix,0,0);g.restore()
  const dot=(a,b,r,c)=>{g.beginPath();g.arc(a,b,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
  for(const b of campus.blocks.filter(inside)){
    fill(g,b.p,b.holes,b.shop?'#663329':b.visit?'#564f49':'#484e54')
    g.strokeStyle='#eec5a2';g.lineWidth=1/scale;g.stroke()
    if(b.ref||b.shop){
      const [a,h,r,k]=bounds(b.p);g.font='bold '+Math.max(10/scale,1.1)+'px Arial';g.textAlign='center'
      g.fillStyle='white';g.fillText(b.ref||b.shop.slice(0,10),(a+r)/2,(h+k)/2)
    }
    for(const q of b.entries||[])dot(...q,Math.max(.3,1.5/scale),'#ffff00')
  }
  for(const [a,b,h] of campus.trees)if(Math.abs(a-x)<w/2&&Math.abs(b-z)<w/2){dot(a,b,h*.27,'#284f2f77');dot(a,b,.36,'#163d1a')}
  for(const [a,b,k] of campus.props)if(Math.abs(a-x)<w/2&&Math.abs(b-z)<w/2)dot(a,b,.5,k==='lamp'?'#ffffee':'#d55c13')
  for(const p of campus.foods)dot(...p.p,1.4,'#e89415')
  dot(47.38,51.58,.65,'#ff2200')
  const step=scale>6?10:scale>2?25:100
  for(let i=Math.ceil((x-w*.5)/step)*step;i<x+w*.5;i+=step) {
    stroke(g,[[i,z-w/2],[i,z+w/2]],1/scale,'#ffffff66')
    g.fillStyle='black';g.font='bold '+14/scale+'px Arial';g.textAlign='center';g.fillText(''+i,i,z-w/2+16/scale)
  }
  for(let i=Math.ceil((z-w*.5)/step)*step;i<z+w*.5;i+=step){
    stroke(g,[[x-w/2,i],[x+w/2,i]],1/scale,'#ffffff66')
    g.fillText(''+i,x-w/2+18/scale,i)
  }
  writeFileSync(output,c.toBuffer('image/png'))
}

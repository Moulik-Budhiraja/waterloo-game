import {label as words} from './things/localized-text-system/city.ts'
import {poolArch} from './city-wmrc-vault.ts'
import {local,segments,type Ring,type Pt} from './geo.ts'
import {STEEL,TILE,PLASTER,WOOD,PAINT,SLATS,STONE,LIGHT} from './mesh.ts'
import type {Room} from './room.ts'
import {waterslide} from './city-wmrc-slide.ts'
import {pi,half,across,along,window,closed,passage,siteWall,bench,ink,teal,white,ivory,alloy,iron,lightGrid,birch} from './city-wmrc-kit.ts'
import {cafeChair} from './west-furnish.ts'
import {lockers} from './icefield.ts'

const tower=0x2687a6,aqua=0x278eb1,tank=0x67bfd5
const lap={x:68.827,z:52.24,w:20.202,d:21.324}

function water(r:Room,p:Ring,depth=.089,open=-1){
  const m=r.m
  m.slab(p,depth,tank,61)
  for(const [i,[a,b,len,yaw]] of Array.from(segments(p,true)).entries()){
    if(i===open)continue
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    m.box(x,depth+.026,z,len+.081,.13,.165,0xddd9cb,TILE,yaw)
    r.barriers.line(r.world(...a),r.world(...b),.123,r.y-.226,r.y+.64,false,r.l)
  }
}
function largePool(r:Room){
  const m=r.m,{x,z,w,d}=lap
  const north=z-d/2,south=z+d/2,left=x-w/2,right=x+w/2
  const lane=d/8
  // Scale the wet tiles and lane marks with the physical two-pool split.
  m.horizontal(x,.081,z,w,d,tank,59,0,[0,0,22.86,2.09*8])
  r.block(x,z,w,d,0,.486,false)
  const end=90.166
  const shallow:Ring=[[right+.702,north],[end,north],[end,south],[right+.702,south]]
  water(r,shallow,.081)
  for(const s of [-1,1]){
    const v=z+s*d/2
    m.box(x,.109,v,w+.924,.115,.173,0xe3e3dd,TILE)
    m.horizontal(x,.047,v+s*.197,w+.238,.202,0x929899,SLATS)
    const u=x+s*w/2
    m.box(u,.094,z,.179,.133,d+.158,white,TILE)
    m.horizontal(u+s*.188,.061,z,d,.128,0xa2a19b,SLATS,half)
  }
  m.box(right+.366,.094,z,.812,.128,d+.126,white,TILE)
  for(let i=0;i<8;i++){
    const v=north+(i+.5)*lane
    for(const u of [left-.224,end+.243]){
      m.box(u,.32,v,.416,.582,.566,ivory,STEEL)
      m.box(u,.647,v,.583,.068,.653,aqua,PAINT)
      r.block(u,v,.589,.666,0,.617,false)
      if(u<left)continue
      r.label(String(i+1),u+.224,.349,v,.369,.26,half,white,ink)
    }
    if(i%2===0)continue
    for(let j=0;j<78;j++){
      const u=left+w*(j+.5)/78
      const col=j<7||j>70?0xeeeeeb:j%6<3?0x2d6b8f:0x719fba
      m.tube([u-.125,.127,v-lane/2],[u+.125,.127,v-lane/2],.046,.046,col,6,PAINT,false)
    }
  }
  for(let i=0;i<4;i++){
    const u=left+2.021+i*8.826
    m.frame(u,0,south,0,()=>{
      for(const j of [-1,1]){
        m.post(j*.299,0,.547,.833,.034,alloy,8,.034,STEEL)
        m.post(j*.299,.117,-.183,.716,.034,alloy,8,.034,STEEL)
        m.tube([j*.299,.834,.542],[j*.299,.834,-.185],.034,.034,alloy,8,STEEL)
      }
    })
    r.block(u,south+.339,.654,.671,0,.859,false)
  }
}

function diving(r:Room){
  const {m}=r
  for(const [i,v] of [44.677,47.264,54.243,56.979].entries()){
    const y=i===1||i===2?3.136:1.087
    m.frame(57.756,0,v,0,()=>{
      m.box(0,y,0,5.179,.109,.605,0x90b6bd,STEEL)
      m.box(-1.539,y-.313,0,2.024,.549,.651,ivory,STONE)
      for(const side of [-1,1]){
        m.post(-.553,.032,.229*side,y-.056,.089,alloy,8,.081,STEEL)
        m.post(-2.56,0,.227*side,y-.094,.091,alloy,8,.084,STEEL)
        m.tube([-2.58,y+.924,.285*side],[-.487,y+.924,.285*side],.036,.036,alloy,7,STEEL)
        m.post(-.537,y,.285*side,.933,.036,alloy,6,.036,STEEL)
        m.post(-2.537,y,.285*side,.933,.036,alloy,6,.036,STEEL)
      }
    })
    r.block(56.501,v,2.89,.696,0,y+.143)
  }
  const x=56.917,z=50.956
  m.box(x,2.498,z,.986,4.994,1.327,0xb3ac9e,STONE)
  m.box(x+.687,4.96,z,6.16,.385,2.323,0xb8b3a5,STONE)
  m.box(x+.704,5.187,z,6.127,.054,2.268,0xa6c6c4,TILE)
  r.block(x,z,1.059,1.384,0,5.106,true)
  for(const side of [-1,1]){
    m.post(x-2.087,0,z+side*.339,5.838,.033,alloy,7,.033,STEEL)
    m.post(x+1.984,5.026,z+side*1.065,1.17,.042,alloy,7,.04,STEEL)
    m.post(x-2.093,5.052,z+side*1.065,1.149,.042,alloy,7,.04,STEEL)
    for(const y of [5.584,6.177])m.tube([x-2.121,y,z+side*1.065],[x+2.113,y,z+side*1.065],.034,.034,alloy,7,STEEL)
  }
  for(let i=0;i<17;i++)m.box(x-2.084,.218+.304*i,z,.071,.045,.712,alloy,STEEL)
  r.block(x-2.084,z,.189,.832,0,5.849,true)
  const swirl:Ring=[]
  for(let i=0;i<=20;i++){
    const a=i*pi/20
    swirl.push([53.031-9.076*Math.sin(a),55.762-4.503*Math.cos(a)])
  }
  water(r,swirl,.513)
  for(const [a,b,w,yaw] of segments(swirl,true)){
    m.box((a[0]+b[0])*.5,.284,(a[1]+b[1])*.5,w+.073,.664,.36,white,TILE,yaw)
    r.wall(a,b,.178,.72,false)
  }
  for(const side of [-1,1])for(let j=0;j<3;j++){
    m.box(52.948,.073+j*.143,55.772+side*(5.273-j*.324),3.138,.16,.33,0xd8ddd2,TILE)
  }
  m.box(49.857,.387,55.772,5.789,.716,.398,0xe3e2d9,TILE)
  r.label('Swirl pool',53.084,1.362,58.029,1.812,.339,half,teal,white)
}

function leisure(r:Room){
  const m=r.m
  // Shallow children's area with a blue mushroom and curved island.
  const p:Ring=[[91.925,54.214],[93.698,55.651],[94.938,57.34],[94.32,59.178],[91.533,62.397],[96.447,66.591],
    [99.743,63.19],[101.251,60.46],[101.739,56.043],[100.461,54.252],[97.326,54.688],[95.647,53.725],[93.647,53.26]]
  water(r,p,.091)
  m.post(98.294,.126,60.127,2.006,.116,alloy,9,.116,STEEL)
  m.post(98.294,2.115,60.127,.212,1.143,aqua,22,1.128,PAINT)
  m.post(98.294,2.324,60.127,.481,1.132,0x319cbe,22,.469,PAINT)
  m.post(98.294,2.795,60.127,.145,.463,0x319cbe,22,.1,PAINT)
  // A short splashdown basin. The final lip opens west onto the deck.
  water(r,[[92.012,35.237],[95.822,35.237],[95.835,42.017],[94.705,43.658],[92.021,42.886],[92.012,38.708]],.071,5)
  m.horizontal(92.473,.087,36.93,.826,2.732,0xdedbc9,TILE)
  m.box(92.188,.125,36.914,.45,.128,2.604,white,TILE)
  m.box(91.921,.062,36.929,.33,.081,2.589,white,TILE)
  waterslide(r)
  // The two pool-deck lifeguard benches remain outside the water.
  for(const [x,z,w] of [[61.351,67.914,6],[67.942,67.914,5],[77.118,65.928,5]])bench(r,x,z,pi,w,true,birch)
}
function steelwork(r:Room){
  const {m}=r
  for(let j=0;j<7;j++){
    const x=55.532+j*7.667
    const start=x<81.83?39.121:36.046
    const last=73.983
    for(let i=0;i<12;i++){
      const v=start+i*(last-start)/12,w=start+(i+1)*(last-start)/12
      const top=(z:number)=>poolArch(x,z)-.579
      const bottom=(z:number)=>top(z)-1.967
      for(const height of [top,bottom])m.tube([x,height(v),v],[x,height(w),w],.129,.129,tower,5,STEEL)
      m.tube([x,i%2?top(v):bottom(v),v],[x,i%2?bottom(w):top(w),w],.069,.069,tower,5,STEEL)
      if(i%2===0)m.tube([x,top(v),v],[x,bottom(v),v],.084,.084,tower,5,STEEL)
      if(i%3===1){
        const mid=(v+w)*.5,y=bottom(mid)-.285
        m.box(x,y,mid,.378,.172,2.238,white,STEEL)
        m.box(x,y-.102,mid,.231,.045,2.162,0xf7faff,LIGHT)
      }
    }
    m.post(x,0,39.188,poolArch(x,39.241)-.472,.162,white,10,.153,STEEL)
    r.barriers.circle(...r.world(x,39.188),.17,r.y,8.038)
  }
  m.box(78.269,10.304,69.812,47.226,.404,.187,tower,STEEL)
  r.label('City of Waterloo',72.993,3.607,38.775,5.49,.583,0,0x84232b,white)
  m.box(72.996,2.827,38.783,4.331,1.014,.117,ink,STEEL)
  for(const [i,v] of ['12','34','29'].entries())r.label(v,71.814+i*1.169,2.81,38.851,1.081,.765,0,ink,0xe9693c)
  for(const x of [59.522,64.112,80.526,86.337]){
    const y=2.411,z=38.791
    r.label('SWIMPLEX',x,y,z,3.533,.526,0,white,teal)
  }
}
export function swimplex(r:Room){
  r.zone('Swimplex',78.392,54.735,66.452,33.188)
  r.zone('Swimplex',92.006,36.025,9.17,7.11)
  largePool(r)
  diving(r)
  leisure(r)
  steelwork(r)
  const m=r.m
  // Change-room passages and pool deck entrance occupy the complete
  // north side of the A to B concourse. Keep the locker aisles clear.
  across(r,44.739,77.481,70.184,white,4.224)
  across(r,82.826,103.304,70.184,white,4.224)
  passage(r,80.151,70.184,5.345,0,'Swimplex',4.226)
  along(r,77.482,70.19,75.081)
  along(r,82.833,70.19,79.778)
  along(r,74.645,75.086,79.752)
  across(r,74.645,77.485,75.085)
  passage(r,78.731,79.735,8.181,0,'Swimplex    ·    Pool deck',4.148)
  across(r,44.729,69.966,79.728)
  across(r,82.823,90.438,79.728)
  across(r,96.733,101.736,79.728)
  lightGrid(r,79.991,74.941,6.609,9.341,4.041,2,3)
  lockers(r,78.022,72.339,11,half)
  lockers(r,82.267,72.656,11,-half)
  for(const [x,z] of [[76.354,77.722],[80.698,77.614]]){
    m.post(x,.014,z,.046,.373,iron,10,.369,STEEL)
    m.post(x,.014,z,.718,.042,iron,7,.042,STEEL)
    m.post(x,.736,z,.065,.548,0xbcb4ac,14,.548,PLASTER)
    r.block(x,z,1.101,1.101,0,.78,false)
    for(const k of [-1,1])cafeChair(r,x,z+k*.832,k<0?0:pi,iron)
  }
  m.box(72.707,.581,79.726,4.241,1.171,.251,white,TILE)
  m.box(72.707,3.291,79.726,4.241,1.947,.251,white,TILE)
  m.box(72.685,1.176,79.764,4.458,.186,.748,teal,STEEL)
  r.block(72.682,79.728,4.443,.72,0,1.276)
  r.label('Concessions',72.746,2.766,79.892,2.648,.371,0,teal,white)
  r.counter(words('city-wmrc-pool.counter.buy-a-snack'),72.696,80.406,'snack')
  r.patron('counter',73.467,79.082,0)
  for(const p of [71.593,73.498]){
    m.box(p,1.791,76.738,1.877,1.822,.163,0xbfc5c3,SLATS)
    m.box(p,.94,76.922,1.896,.087,.31,teal,STEEL)
  }
  for(const [x,name] of [[57.521,'Facilities'],[63.295,'Aquatic staff'],[68.27,'First aid'],[86.064,'Change rooms']] as const)closed(r,x,79.896,0,name)
  // Accessible lockers on the east side, beside the pool showers.
  along(r,104.851,41.114,57.739)
  along(r,104.851,60.234,66.827)
  passage(r,104.851,58.982,2.453,-half,'Change rooms')
  across(r,104.834,117.885,51.62)
  across(r,104.816,117.9,69.992)
  r.zone('Universal change room',111.279,60.756,12.858,18.37)
  lockers(r,110.432,52.021,26)
  lockers(r,116.974,60.462,38,-half)
  lockers(r,110.142,69.51,25,pi)
  for(const x of [108.135,112.583])for(const z of [56.16,63.685]){
    lockers(r,x,z,11)
    lockers(r,x,z-.568,11,pi)
    bench(r,x,z+1.241,0,4,true,birch)
  }
  lightGrid(r,111.214,60.811,12.214,17.06,4.127,3,5)
  m.box(111.239,4.201,55.636,12.92,.196,28.821,white,PLASTER)
  for(const z of [54.74,66.39]){
    r.m.box(105.227,.865,z,.608,.179,1.984,white,TILE)
    r.block(105.227,z,.665,2.033,0,.969)
    r.m.face(105.004,1.633,z,2.213,1.086,0x879697,3,half)
  }
  across(r,101.673,105.029,70.12)
  along(r,101.672,70.204,76.547)
  window(r,[82.846,70.17],[82.846,79.691],4.129,.942,3.479,teal)
}

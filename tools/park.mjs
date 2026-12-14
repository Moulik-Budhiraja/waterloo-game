import {silverMap,silverGrade,silverSurfaces} from './park-lake.mjs'
// Site survey for the portion of Waterloo Park within the walk radius.
// Geometry is in metres consistent with the OSM import, not texture pixels.
import {bubble,tennisHall,curlingHall,clubFootprint,domeSurvey,tennisGate,stadiumHall,stadiumDoors,stadiumSurvey,stadiumWalls} from '../src/park-club-plan.ts'
import {deck,kitchenDoor,kitchenSurvey,kitchenWalls,servery,serveryHall} from '../src/park-club-plan.ts'
import {seagramGrade,seagramRing,seagramYard,turfCorners} from '../src/park-plan.ts'
import {bounds,boxRing,distSq,inRing,midpoint,segments,smooth} from '../src/geo.ts'
import {choice,dogEntry,dogFence,eastCourt,eastSwingYard,harvest,hydroFence,meadowTables,orchard,serviceCenter} from '../src/park-plan.ts'
import {barn,basketball,bridges,diamonds,eastPlay,eastTots,gazebo,hilltop,shelters,skate,soccer,spray,swings,tennis,washroom,westPlay,walkFoot,walkCycle,median,medianLights,medianTrees} from '../src/park-plan.ts'

// The small shed by D3 remains in summer 2025 imagery and the park
// walk, but by spring 2026 only its rectangular dirt patch remains.
const roofs=new Set([143668910,158979450,1244773179,1319581992,981464939,158979444,1581631208,147781149,709513133,1499743146])
const clear=(list,remove)=>{
  for(let i=list.length-1;i>=0;i--)if(remove(list[i]))list.splice(i,1)
}
const locations=[
  ['Splash pad',spray],['West playground',westPlay],['Swings',swings],
  ['Eby Farm Playground',eastPlay],['Eby Farm toddler playground',eastTots],
  ['East swings',eastSwingYard.p],['East half court',eastCourt.p],
  ['Hilltop shelter',hilltop.p],['Gazebo West',gazebo.p],['Eby Farm',barn.p],['Washrooms',washroom.p],
  ['Servery terrace',deck],
  ['Picnic shelter',shelters[0].p],['Bicycle shelter',shelters[1].p],
  ...harvest.map(s=>['Harvest table',s.p]),
  ...orchard.map(s=>['Accessible picnic table',s.p])
]
// The Eby exhibits were removed. Their former paths still read as narrow
// worn tracks north of the barn. The new accessible circuit bends around
// the play island instead of bisecting its lawn.
const circuits=[
  ['Farm loop',1.31,'ground',[[832.67,256.34],[820.73,255.82],[811.46,256.31],[813.65,267.49],[819.26,275.47],[827.34,284.9],[835.86,293.36],[844.02,296.68],[858.3,298.81]]],
  ['Farm approach',1.29,'ground',[[835.86,293.36],[829.4,301.46],[826.12,305.33]]],
  ['Eby Farm link',1.53,'compacted',[[844.02,299.49],[846.36,306.94],[848.46,315.5],[849.88,324.35],[850.96,330.24]]],
  ['Eby lawn loop',2.39,'asphalt',[[877.14,333.57],[877.69,330.41],[880.59,327.14],[884.48,326.21],[888.64,327.06],[892.54,329.74],[893.58,333.62],[892.66,337.06],[890.01,339.72],[886.09,341.01],[881.71,340.57],[878.38,337.94],[877.14,333.57]]],
  ['Eby orchard',2.23,'asphalt',[[917.32,344.63],[920.99,346.39],[923.94,350.64],[923.86,360.73],[925.61,371.11],[921.81,381.7]]],
  ['Granite Club entrance',2.846,'concrete',[[751.88,-16.74],[749.38,-19.72],[746.79,-21.45]]],
  ['Tennis Club entrance',2.359,'concrete',[[903.68,85.55],[905.12,88.17],[903.36,91.74],[901.889,94.087]]],
  ['University Stadium entrance',2.966,'concrete',seagramRing([[-11.182,-93.373],[-8.147,-85.916],[-7.416,-78.093],[-7.416,-75.671],[-4.429,-75.671]])],
  ['Servery entrance',2.236,'paving_stones',[servery.at(-2.281,9.178),servery.at(-2.281,7.139),kitchenDoor]],
  ['West washrooms',2.369,'paving_stones',[servery.at(9.526,8.37),servery.at(8.969,4.323),servery.at(6.737,3.217)]],
  ['Dog park approach',2.203,'compacted',[[286.282,675.713],[290.781,674.902],[295.12,674.213],dogEntry.at(0,1.386)]],
  ['Dog park link',2.574,'compacted',[[292.57,703.78],[290.947,702.22],[289.35,699.638],[289.339,693.42],[290.071,687.14],[293.125,680.51],[295.479,676.825],dogEntry.at(0,1.386)]],
  ['West field approach',2.21,'compacted',[[522.48,475.11],[522.64,466.01],[519.39,459.28],[511.68,451.71],[511.88,445.71],[518.43,445.68],[526.77,445.21]]],
  ['Diamonds link',2.014,'compacted',[[573.82,418.38],[577.23,424.11],[578.09,426.62]]],
  ['Harvest walk',2.623,'concrete',[[645.21,522.57],[652.53,517.9],[661.86,514.07],[673.56,508.39]]]
]
const Wcourt=boxRing(...basketball.at(2.904,0),38.33,19.396,basketball.yaw)
export function parkMap({areas,blocks,streets,props,trees}){
  const park=areas.find(a=>a.name==='Waterloo Park')?.p
  if(!park)return
  const inside=([x,z])=>inRing(x,z,park)
  clear(blocks,b=>roofs.has(b.id))
  for(const b of blocks){
    if(b.id===724631730)Object.assign(b,{levels:1,h:3.604})
    if(b.id===143668912)Object.assign(b,{levels:1,h:5.984,base:-1.31})
    if(b.id===158979434||b.id===158979437)b.name=b.id===158979434?'Cookhouse A':'Cookhouse B'
  }
  const club=blocks.find(b=>b.id===tennisHall)
  if(club){
    // The entrance to the dome is through the connected clubhouse.
    clear(blocks,b=>b.id===158979442)
    Object.assign(club,{p:clubFootprint,survey:domeSurvey,h:10.992,levels:1,visit:true,entries:[tennisGate]})
  }
  const granite=blocks.find(b=>b.id===curlingHall)
  if(granite)Object.assign(granite,{h:8.483,levels:1,visit:true})
  const kitchen=blocks.find(b=>b.id===serveryHall)
  if(kitchen)Object.assign(kitchen,{p:kitchenWalls,survey:kitchenSurvey,h:4.789,base:5.68,levels:1,visit:true,entries:[kitchenDoor]})
  const stadium=blocks.find(b=>b.id===stadiumHall)
  if(stadium){
    Object.assign(stadium,{name:'University Stadium',p:stadiumWalls,survey:stadiumSurvey,entries:stadiumDoors,h:9.422,base:4.092,levels:1,visit:true})
    clear(areas,a=>a.type==='pitch'&&(a.name==='Knight-Newbrough Field'||a.sport==='running'&&inRing(...midpoint(a.p),seagramYard)))
    areas.push({type:'pitch',sport:'canadian_football',name:'Knight-Newbrough Field',p:seagramRing(turfCorners)})
    clear(props,([x,z])=>inRing(x,z,seagramYard))
  }
  for(const u of medianTrees){
    const [x,z]=median(u)
    if(!trees.some(([a,b])=>Math.hypot(a-x,b-z)<2.1))
      trees.push([+x.toFixed(2),+z.toFixed(2),6.68,0])
  }
  clear(areas,a=>inside(midpoint(a.p))&&(
    a.type==='pitch'&&['baseball','soccer','basketball','tennis','skateboard'].includes(a.sport)
    ||locations.some(([n])=>a.name===n)))
  // A single playable footprint also keeps lidar canopy detection from
  // confusing pole tops and pavilion roofs for trees.
  const field=(name,p,sport)=>areas.push({type:'pitch',sport,p,name})
  diamonds.forEach((q,i)=>field('Baseball Diamond '+(i+1),[...q.back,...q.line],'baseball'))
  soccer.forEach((s,i)=>field('Soccer Field '+(i||3),s.p,'soccer'))
  field('Tennis courts',tennis.p,'tennis')
  field('Basketball',Wcourt,'basketball')
  field('W Skatepark',skate,'skateboard')
  areas.at(-1).holes=[boxRing(703.02,509.37,3.21,3.21,0)]
  if(!trees.some(([x,z])=>Math.hypot(x-703,z-509)<1.57))trees.push([703.02,509.37,9.04,0])
  for(const [n,p] of locations)field(n,p,'recreation')
  clear(areas,a=>a.name==='Leash-free dog park')
  areas.push({type:'grass',p:dogFence,name:'Leash-free dog park'})
  clear(props,([x,z,t])=>t==='bench'&&choice.some(c=>Math.hypot(x-c.x,z-c.z)<1.332))
  clear(props,([x,z,t])=>inside([x,z])&&(
    t==='lamp'&&x>576&&x<681&&z>320&&z<492||
    x>667&&x<718&&z>439&&z<491&&['rack','bench','bin'].includes(t)||
    x>865&&x<912&&z>311&&z<351||
    x>646&&x<684&&z>485&&z<540&&t==='table'))
  clear(streets,s=>circuits.some(([name])=>s.name===name))
  clear(streets,s=>{
    const [x,z]=midpoint(s.p)
    return s.type==='fence'&&Math.hypot(x-959,z-91)<2
      ||s.type==='fence'&&Math.hypot(s.p[0][0]-hydroFence[0][0],s.p[0][1]-hydroFence[0][1])<.68
      ||s.type==='foot'&&s.surface==='grass'&&x>631&&x<680&&z>390&&z<445
  })
  for(const s of streets){
    if(!['foot','bike'].includes(s.type)||s.cross||!inside(midpoint(s.p)))continue
    const [x,z]=s.p[0],near=(u,v)=>Math.hypot(x-u,z-v)<.62
    if(s.bridge){
      const bridge=bridges.find(([p])=>near(...p))
      if(bridge)s.w=bridge[2]
      continue
    }
    if(near(842.49,339.5))s.p=[[842.49,339.5],[847.7,335.27],[850.96,330.24],[861.8,330.24],[868.96,331.24],[874.86,335.74],[878.33,343.22],[881.48,353.12],[886.31,358.09],[896.18,362.06],[904.62,365.39],[910.27,368.93],[916.67,375.29],[923.08,384.79],[927.89,396.66]]
    if(near(858.3,298.81)&&s.p.length>12)s.p=[[858.3,298.81],[862.53,303.33],[867.11,305.73],[870.17,307.45],[876.72,311.39],[880.17,316.79],[881.22,325.36],[884.48,326.21],[888.64,327.06],[892.54,329.74],[893.58,333.62],[892.66,337.06],[890.01,339.72],[895.26,343.51],[902.31,345.15],[909.72,343.8],[916.22,343.94],[921.66,346.05],[928.01,348.76],[936.93,349.52],[952.73,347.21]]
    if(near(891.13,339.57))s.p=[[890.01,339.72],[885.65,342.61],[881.48,353.12]]
    if(near(858.3,298.81)&&s.p.length===3)s.p=[[858.3,298.81],[864.94,299.03],[872.09,291.02]]
    if(near(867.51,307.2))s.w=1.24
    if(near(509.9,345.57))s.p=[[509.9,345.57],[502.23,343.77],[494.22,344.68],[487.52,346.97],[481.03,352.92],[478.1,357.32],[473.14,360.14]]
    if(near(480.12,356.99))s.p.splice(0,1,[473.14,360.14])
    if(near(540.94,388.76)&&s.p.at(-1)[0]<485)s.p.splice(-2,2,[482.06,364.16],[473.14,360.14])
    if(near(509.9,345.57)||near(480.12,356.99)||near(381.78,388.06)||near(540.94,388.76)||near(552.59,412.18))s.w=3.636
    if(near(335.76,583.82)&&s.surface==='compacted')s.w=3.69
    if(x<286&&z>539&&!s.surface){s.w=1.193;s.surface='ground'}
    if(s.type==='bike'&&x>555&&x<908)s.w=3.86
    if(s.type==='bike'&&near(572.03,108.45)){
      s.p.splice(4,1,[585.316,118.646],[598.336,128.667],[613.721,140.649],[626.261,150.472],[636.535,158.322])
    }
    if(s.type==='bike'&&near(705.08,176.08)&&s.p.length>=10){
      s.p=walkCycle;s.w=3.892
    }
    if(s.name==='Central Promenade Trail'){s.p=walkFoot;s.w=3.757;s.surface='asphalt'}
    if(near(764.53,199.19)){
      // Realigned public walk below D3, outside the new dugouts.
      s.p=[[764.53,199.19],[757.21,197.69],[747.09,193.12],[724.76,176.44],[714.07,169.61],[704.19,160.13],[697.95,152.23],[690.01,143.7]]
      s.w=2.41;s.surface='compacted'
    } else if(near(818.21,190.96)&&s.surface==='compacted'){
      s.p=[[818.21,190.96],[810.19,193.48],[792.85,195.13],[782.56,201.07],[777.7,203.89],[772.89,203.38],[767.71,200.54],[764.53,199.19]]
    } else if(near(897.06,139.07)&&s.surface==='asphalt')s.w=3.79
    if(near(696.35,447.65)||near(671.68,201.2))s.w=4.15
    if(near(692.98,449.68)||near(605.76,494.18)||near(561.13,425))s.w=4.48
    if(!s.surface&&x<540&&z>281&&z<392){s.surface='ground';s.w=1.49}
    if(near(379.14,599.81))s.p[0]=[380.61,599.76]
    if(near(452.21,536.35))s.p[3]=[487.18,515.12]
    if(near(563.87,467.92))s.p[1]=[566.38,488.38]
    if(near(581.51,465.07))s.p[2]=[579.69,489.57]
    if(near(705.94,486.54)&&s.p.length>=4)s.p.splice(2,s.p.length-2,[680.125,474.752],[673.847,479.197],[668.857,485.846])
    if(near(690.47,492.33)&&s.p.length===2)s.p[1]=[673.229,480.036]
    if(s.surface==='grass'){s.surface='ground';s.w=1.3}
  }
  silverMap({areas,blocks,streets,props,trees})
  for(const [name,w,surface,p] of circuits)streets.push({p,name,w,surface,type:'foot'})
}

// Preserve local drainage gradients across fields. Blend into the existing
// terrain outside the surveyed boundaries so adjoining slopes stay intact.
export function parkGrade(field,ix,trees=[],areas=[]){
  // The DSM predates the oval's removal. Its upper stand structure and
  // field lighting can otherwise return as tree trunks after parkMap.
  clear(trees,([x,z])=>inRing(x,z,seagramYard))
  // Two central promenade lamp heads were also classified as saplings.
  const lamps=medianLights.map(median)
  clear(trees,([x,z])=>x>699&&x<950&&z>168&&z<460&&lamps.some(([u,v])=>Math.hypot(x-u,z-v)<1.11))
  clear(trees,([x,z])=>choice.some(c=>Math.hypot(x-c.x,z-c.z)<1.74))
  clear(trees,([x,z])=>x>=400&&x<960&&z>151&&z<477&&meadowTables.some(([u,v])=>Math.hypot(x-u,z-v)<1.681))
  grade(dogEntry.p,[dogEntry.x,dogEntry.z,-.08],.918,1.82)
  grade(deck,[servery.x,servery.z,5.64],1.627,3.94)
  // The lower service ramp terminates at the retaining wall, about three
  // metres beneath the terrace. Follow its 2026 centreline and DTM profile.
  grade([[13.66,-4.442],[30.613,-4.442],[30.613,1.624],[13.66,1.624]].map(p=>servery.at(...p)),
    [...servery.at(16.18,-1.406),2.46,-.046*Math.cos(servery.yaw),.046*Math.sin(servery.yaw)],.593,3.177)
  grade(serviceCenter.p,[serviceCenter.x,serviceCenter.z,-1.389],1.625,5.47)
  grade(eastSwingYard.p,[943.11,262.018,6.3],.843,3.753)
  grade(eastCourt.p,[959.997,316.779,2.917],.482,2.179)
  grade(hydroFence,[840.35,411.33,-4.744],.181,1.642)
  function grade(p,[cx,cz,h,dx=0,dz=0],apron=1.8,fade=5.5){
    const [l,t,r,b]=bounds(p),pad=apron+fade,edges=[...segments(p,true)]
    for(let i=Math.floor((l-pad)*.5);i<=(r+pad)*.5;i++)for(let j=Math.floor((t-pad)*.5);j<=(b+pad)*.5;j++){
      const x=2*i,z=2*j
      let d=0
      if(!inRing(x,z,p)){
        d=pad
        for(const [a,b] of edges)d=Math.min(d,Math.sqrt(distSq(x,z,a,b)))
      }
      if(d>=pad)continue
      const k=ix(i,j),level=h+dx*(x-cx)+dz*(z-cz)
      field[k]+=(level-field[k])*smooth(pad,apron,d)
    }
  }
  diamonds.forEach((a,i)=>grade([...a.back,...a.line],i<2?[627,410,-3.18,-.0094,.0033]:[788,120,.272,.0053,-.0006],2.73,6))
  grade(soccer[0].p,[588,172,-2.13,-.006,-.0132],2.1,7.3)
  // Feather both Laurel Trail approaches into the level rail crossings.
  // The creek bed immediately beside the railway makes a poor datum for
  // the raised junction of the two paths.
  grade([[558,122],[565.4,115.3],[574.1,111.1],[577.3,114.9],[559.8,124.8]],
    [565.4,115.3,.063,.004,-.003],1.093,4.681)
  grade([[646.59,143.6],[655.52,138.934],[662.3,139.211],[661.72,143.51],[651.2,151.29]],
    [656.12,142.15,-1.864,-.059,.058],1.342,7.217)
  for(const c of soccer.slice(1))grade(c.p,[250,501,-1.91,.0058,.0104],2.1,5.5)
  grade(tennis.p,[940,101,3.863],2.2,5.98)
  grade(clubFootprint,[868.11,30.035,3.76],1.4,4.27)
  grade(stadiumWalls,[945,-86,4.013],2.86,4.14)
  grade(seagramRing([[-77.1,-56.727],[76.631,-56.727],[76.631,50.01],[-77.1,50.01]]),[957,-9,seagramGrade],1.19,3.24)
  grade(Wcourt,[727,445,-4.876],2.27,6.5)
  grade(skate,[704,511,-4.29],1.88,4.21)
  grade([[663,481],[666,474],[693,459],[708,461],[704,486],[677,488]], [685,478,-4.117,-.006,.003],.77,5.1)
  grade(shelters[1].p,[704,457,-4.736],1.16,3.67)
  grade(shelters[0].p,[679,471,-4.1],1.55,3.23)
  grade(spray,[685,478,-4.117],1.92,3.15)
  grade(washroom.p,[669,478,-3.994],1.21,3)
  grade(hilltop.p,[444,537,5.657],1.88,5.43)
  grade(gazebo.p,[377,602,4.27],1.8,4.4)
  grade(barn.p,[837,308,-2.262],1.7,4.31)
  grade(eastPlay,[887,316,-.469,-.007,-.029],1.9,4.1)
  grade(eastTots,[907,339,-1.42,0,-.007],1.6,4.63)
  for(const [i,s] of [...harvest,...orchard].entries()){
    grade(s.p,[s.x,s.z,[-3.41,-3.92,-1.99,-1.27,-1.659,-1.605][i]],.94,1.71)
  }
  silverGrade(field,ix,trees,areas)
}

export function parkSurfaces(g,inside,{fill,stroke,colors}){
  const paint=(p,c)=>{if(inside({p}))fill(g,p,null,c)}
  const edge=(p,w,c)=>{if(inside({p}))stroke(g,p,w,c)}
  const apron=(c,w,d,col)=>paint(boxRing(c.x,c.z,w,d,c.yaw),col)
  const {concrete,track,pitch}=colors
  // Infields are packed fine stone. Only a narrow warning track surrounds
  // the grass outfield. Park pathways use a similar lighter aggregate.
  // Buff concrete curbs of the promenade. The narrow median has
  // separate planting beds and broad flush crossings.
  for(const p of [walkFoot,walkCycle])edge(p,4.031,concrete)
  for(const p of [walkFoot,walkCycle])edge(p,3.791,colors.parking)
  for(const u of [-90,-.1,36.6,162.4])edge([median(u),median(u+.001)],5.138,colors.parking)
  // Recently restored turf and bare soil at the former bandshell clearing.
  edge([[358.6,421.23],[361.2,418.73]],15.5,'#240044')
  const clay='#5600c2',aggregate='#530095'
  paint(dogEntry.p,aggregate)
  paint(eastSwingYard.p,aggregate)
  paint(eastCourt.p,concrete)
  paint(hydroFence,aggregate)
  paint([[-17.918,7.172],[22.82,7.172],[27.379,10.184],[29.569,23.526],
    [12.827,28.85],[-11.728,28.16],[-15.028,19.789]].map(p=>serviceCenter.at(...p)),aggregate)
  edge([serviceCenter.at(8.617,-20.66),serviceCenter.at(6.361,-3.557)],3.263,aggregate)
  edge([serviceCenter.at(-6.546,-7.138),serviceCenter.at(-5.226,-23.102)],2.734,concrete)
  paint(boxRing(746.042,204.152,6.54,4.164,.72),'#33006a')
  paint(deck,concrete)
  edge([servery.at(-2.281,9.222),kitchenDoor],2.587,concrete)
  edge([servery.at(9.793,8.45),servery.at(7.719,2.26)],3.674,aggregate)
  edge([dogEntry.at(0,1.499),dogEntry.at(0,-2.097)],2.809,aggregate)
  for(const d of diamonds){
    const p=[...d.back,...d.line]
    if(!inside({p}))continue
    fill(g,p,null,pitch)
    stroke(g,[...p,p[0]],2.97,clay)
    fill(g,d.skin,null,clay)
    for(const [x,z,a] of d.stands)paint(boxRing(x,z,5.4,3.27,a),concrete)
    for(const [x,z,a] of d.dugouts)paint(boxRing(x,z,10.15,2.48,a),concrete)
  }
  for(const s of soccer)paint(s.p,pitch)
  paint(tennis.p,track)
  paint(seagramYard,colors.parking)
  paint(seagramRing([[-75.297,-43.182],[76.738,-43.182],[76.738,39.206],[-75.297,39.206]]),concrete)
  paint(seagramRing(turfCorners),pitch)
  for(const q of circuits)if(q[0]==='University Stadium entrance')edge(q[3],q[1],concrete)
  paint([[892.624,86.462],[899.354,82.421],[904.237,92.699],[895.33,96.887]],colors.parking)
  paint([[60.72,-4.731],[65.796,-4.731],[65.796,-7.113],[68.731,-7.113],
    [68.731,-26.34],[75.952,-26.34],[75.71,-2.22],[69.155,-1.945]].map(p=>bubble.at(...p)),concrete)
  paint([[741.829,-12.987],[754.075,-23.326],[757.542,-18.362],[744.83,-9.318]],concrete)
  edge([[761.362,-26.384],[780.932,-42.813],[792.572,-49.556]],2.475,concrete)
  paint(Wcourt,concrete)
  paint([[-23.479,-9.335],[-15.53,-9.335],[-15.53,9.69],[-23.479,9.69]].map(p=>basketball.at(...p)),concrete)
  paint(skate,concrete)
  paint(spray,concrete)
  paint(westPlay,aggregate);paint(swings,aggregate)
  paint(eastPlay,'#840071');paint(eastTots,'#3900cb')
  edge([[623.25,524.16],[646.27,523.76]],5.84,concrete)
  edge([[645.34,524.31],[685.42,496.79]],3.01,concrete)
  edge([[900.34,344.15],[884.8,342.63],[880.61,340.27],[878.02,337.89],[877.48,331.82],[880.94,326.66],[885.93,325.78],[890.67,326.91],[893.08,329.46],[894.84,334.98],[893.78,338.58],[891.2,341.39]],2.75,'#a20059')
  edge([[876.23,330.73],[870.53,330.45],[863.76,330.29],[852.43,330.17],[842.38,339.05]],2.27,'#a20059')
  for(const s of [...shelters,hilltop,gazebo,barn,washroom])apron(s,s.length+.93,s.width+.93,concrete)
  for(const s of [...harvest,...orchard])paint(s.p,concrete)
  paint([[669.37,484.34],[673.79,478.57],[688.23,489.88],[687.31,492.04],[682.49,490.64]],concrete)
  paint([[690.12,450.49],[707.83,440.31],[717.82,456.63],[699.79,467.47]],concrete)
  paint([[734.54,430.89],[741.01,426.28],[750.17,441.87],[744.33,445.26]],concrete)
  silverSurfaces(g,inside,{fill,stroke,colors})
}

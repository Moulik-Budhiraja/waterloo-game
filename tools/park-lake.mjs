// Orthophoto registration of the rebuilt north shore and its access trails.
// The open data at this site spans three vintages, before and after the
// fountain and the shoreline works. Keep the trail graph attached to the
// same landings the physical treads and spans use.
import {along,boxRing,clamp,distSq,inRing,lerp,local,nearLine,segments,smooth} from '../src/geo.ts'
import {millId,millUV,millWalls,visitor,visitorDoor,visitorId,visitorSurvey,visitorUV,visitorWalls,visitorY} from '../src/park-lake-plan.ts'
import {crest,cutStone,outletApproach,spillDistance,spillPath,spillPool,tailLevel,weirName} from '../src/park-weir-plan.ts'
import {blueRack,gazebo,gazeboRing,gazeboY,pavilion,trailRing,trailY} from '../src/park-pavilion-plan.ts'
import {arborPass,arborSouth,garden,gardenUV} from '../src/park-flora-plan.ts'
import {netLength,netW,practiceNet,practiceYaw} from '../src/park-cricket-plan.ts'
import {innFrame,innGrade,innId,innUV,innY,innWalls,innMaples,patio,patioYaw,patioUV} from '../src/park-inn-plan.ts'
import {islandEdge,islandY} from '../src/park-island-plan.ts'
import {beach,coveAt,coves,deckY,eastLakeside,fountain,lakeCrossings,lookout,loop,lot,lowerPath,millDeck,millPier,millWalk,pier,plaza,
  plazaRing,plazaUV,plazaYaw,quay,sandRamps,sandStairs,silverDeck,silverLevel,stairY,terrace,upperPath,westLakeside} from '../src/park-lake-plan.ts'

const landings=[
  boxRing(1095.26,473.99,8.46,2.924,.12),
  boxRing(1148.37,463.14,8.32,2.33,.084),
  boxRing(1229.18,484.82,8.436,2.62,-.386),
  // The trail kiosk stands on a concrete spur shared with the three
  // bike hoops. Leave the asphalt centre of the Laurel Trail continuous.
  [[1012.24,510.11],[1014.31,505.36],[1017.53,505.62],[1023.233,507.43],
    [1023.038,510.837],[1022.018,512.053],[1024.723,513.246],[1023.882,515.257],
    [1017.216,512.451]],
  boxRing(1028.546,508.461,2.36,.912,1.911)
]
const openRoofs=[709513118,1290108441]
const opaque=new Map([[innId,['Park Inn Concession',innY,4.279]],[millId,['Grist Mill',millDeck,7.562]],[1165595595,['Waterloo Park service vault',-.718,2.194]],
  [1165595607,['Silver Lake fountain vault',quay,2.59]]])
const circle=(u,v,r,n=36)=>Array.from({length:n},(_,i)=>fountain(u+r*Math.cos(i*2*Math.PI/n),v+r*Math.sin(i*2*Math.PI/n)))
const keepClear=[[954.98,292.02],[984.89,323.55],[951.42,286.82],[979.76,307.44]]
const inset=(s,d)=>{
  const [[a,,length,angle]]=segments(s.p)
  s.p[0]=local(...a,angle,Math.min(length-.052,d),0)
}
const same=(a,b)=>Math.abs(a[0]-b[0])<.03&&Math.abs(a[1]-b[1])<.03
function exclude(list,where){
  for(let i=list.length-1;i>=0;i--)if(where(list[i]))list.splice(i,1)
}

function fitBeachEdges(ring){
  // Older water polygons cross the new western wheelchair landing.
  // Anchor the current waterline to the ends of the armour stones.
  for(const cove of coves){
    const begin=cove[0][0],end=cove.at(-1)[0]
    const indices=[]
    for(const [i,p] of ring.entries()){
      const [u,v]=plazaUV(...p)
      if(u>=begin&&u<=end&&v<41)indices.push(i)
    }
    if(!indices.length||indices.at(-1)-indices[0]+1!==indices.length)continue
    const line=cove.map(([u,,v])=>fountain(u,v+.467))
    if(plazaUV(...ring[indices[0]])[0]>plazaUV(...ring[indices.at(-1)])[0])line.reverse()
    ring.splice(indices[0],indices.length,...line)
  }
}
export function silverMap({areas,blocks,streets,props}){
  // Two overlapping outlines of the same east cricket oval are in
  // the sports feed and OSM. Keep the current, named survey once.
  const cricket=areas.find(q=>q.sport==='cricket'&&q.name&&q.p.some(([x,z])=>Math.hypot(x-1084,z-149)<76))
  if(cricket){
    cricket.name='Waterloo Park cricket pitch'
    exclude(areas,q=>q!==cricket&&q.sport==='cricket'&&q.p.some(([x,z])=>Math.hypot(x-1084,z-149)<76))
  }
  const nets=areas.find(q=>q.sport==='batting_cage'&&q.p.some(([x,z])=>Math.hypot(x-1020,z-159)<16))
  if(nets)Object.assign(nets,{name:'Cricket practice nets',p:boxRing(...practiceNet(0,0),netW,netLength,practiceYaw)})
  const lake=areas.find(a=>a.name==='Silver Lake')
  if(lake){
    fitBeachEdges(lake.p)
    const i=lake.p.findIndex(p=>same(p,[1257.67,483.95])),j=lake.p.findIndex(p=>same(p,[1285.96,481.74]))
    if(i>=0&&j>i){
      lake.p.splice(i+1,j-i-1,[1262.708,488.776],[1265.848,490.165],[1269.518,491.963],...crest)
      areas.push({name:weirName,type:'water',p:spillPool})
    }
  }
  for(const b of blocks){
    if(openRoofs.includes(b.id)){
      const gazebo=b.id===709513118
      areas.push({p:gazebo?gazeboRing:trailRing,name:gazebo?'East Gazebo':'Trans Canada Trail Pavilion',type:'paved',surface:'concrete'})
    }
    const asset=opaque.get(b.id)
    if(asset)Object.assign(b,{name:asset[0],base:asset[1],h:asset[2],levels:1})
    if(b.id===millId)b.p=millWalls
    if(b.id===innId)b.p=innWalls
    if(b.id===visitorId)Object.assign(b,{name:'Visitor Information Centre',p:visitorWalls,survey:visitorSurvey,
      h:6.567,base:visitorY,levels:1,visit:true,entries:[visitorDoor]})
  }
  exclude(blocks,b=>openRoofs.includes(b.id))
  exclude(props,([x,z,t])=>{
    if(t==='table'){
      const [u,v]=innUV(x,z)
      if(u> -17&&u<6&&v>4&&v<15)return true
    }
    if(t==='rack'&&same([x,z],blueRack))return true
    if(x<1020||x>1132||z<307||z>404)return false
    const [u,v]=plazaUV(x,z)
    return (t==='bench'||t==='table')&&Math.abs(u)<47.9&&v> -27.124&&v<45
  })
  for(const s of streets){
    const [x,z]=s.p[0]
    if(x<877||x>1311||z<254||z>600||s.sky||!['foot','bike','steps'].includes(s.type))continue
    const at=(a,b)=>same([x,z],[a,b])
    if(at(1259.51,501.74)&&same(s.p.at(-1),spillPath.at(-1)))Object.assign(s,{p:spillPath,surface:'gravel'})
    if(s.type==='foot'&&s.p.some(p=>Math.hypot(...gardenUV(...p))<21.28)){
      if(s.p.every(p=>Math.hypot(...gardenUV(...p))<21.28)){
        // The former west walk on the south pair cuts into the clipped
        // hedge. Tie all adjoining path ends to the gravel centre line.
        s.p=s.p.map(p=>same(p,[1119.4,292.06])?garden(-3.257,4.907):
          same(p,[1120.46,298.55])?garden(-3.238,12.165):
          same(p,[1126.53,297.57])?garden(3.544,12.192):
          same(p,[1122.93,298.15])?arborSouth[0]:p)
        s.surface='fine_gravel'
        s.w=s.p.length>18?1.806:1.467
        if(at(1118.93,274.75)||at(1121.89,291.65))s.w=1.316
      }
    }
    if(at(989.61,361.01)){s.p[0]=innFrame(-2.75,-4.756);continue}
    if(keepClear.some(a=>same([x,z],a))){inset(s,.582);continue}
    if(at(1132.09,584.86))s.p.splice(2,3,visitor(-28.47,-6.39),visitor(-9.81,-6.354),visitor(8.57,-6.118),visitor(13.42,-5.729))
    if(s.bridge){
      const q=lakeCrossings.find(q=>same(q.p[0],[x,z])||
        q===lakeCrossings[2]&&at(948.34,463.18)||q===lakeCrossings[3]&&at(952.38,458.58)||q===lakeCrossings[4]&&at(905.32,451.67))
      if(q)Object.assign(s,{p:q.p,w:q.w})
      continue
    }
    if(at(921.88,436.54)&&s.p.at(-1)[0]===905.32)s.p.push(lakeCrossings[4].p[0])
    if(at(1012.72,512.44))s.w=3.613
    if(at(1123.91,307.02))s.w=3.415
    if(at(1127.43,327.61))s.w=1.623
    if(at(1032.93,520.93))s.w=3.612
    if(at(1026.84,501.06))s.w=3.336
    if(at(972.47,485.92)||at(976.33,480.75))s.w=3.652
    if(at(925.78,433.53))Object.assign(s,{p:westLakeside,w:4.812})
    if(at(1088.57,377.02)){
      if(s.p.at(-1)[0]>1123)Object.assign(s,{p:eastLakeside,w:4.812})
      else Object.assign(s,{p:loop,w:3.443})
    }
    if(at(1162.86,346.36))Object.assign(s,{p:millWalk.slice(0,-2),w:3.336})
    if(at(1063.94,360.11))Object.assign(s,{p:[...upperPath].reverse().concat(s.p.slice(6)),w:3.368})
    if(at(1070.86,356)){
      if(s.p.length>15)s.p=circle(.19,.33,3.92,32).concat([fountain(4.11,.33)])
      else Object.assign(s,{p:[...lowerPath,...s.p.slice(4)],w:3.337})
    }
    if(at(1077.55,383.3))s.p=plazaRing([[-6.85,27.4],[-4.213,27.4],[4.532,27.4],[7.02,27.4]])
    if(at(1080.67,382.37)){
      if(s.type==='steps')s.p=plazaRing([[-4.213,27.4],[-4.213,4.25],[-2.81,2.875]])
      else s.p=plazaRing(pier.slice(1))
    }
    if(at(1085.83,379.34)&&s.type==='steps')s.p=plazaRing([[4.532,27.4],[4.532,4.26],[3.14,2.85]])
    if(at(1065.01,355.3)||s.type==='steps'&&Math.hypot(x-1065,z-355.3)<.2){
      s.p=plazaRing([[.17,-3.59],[.17,-21.89]])
      s.w=4.934
    }
    if(at(1052.07,335.76)){
      s.p=plazaRing([[.17,-27.52],[.17,s.type==='steps'?-37.91:-21.89]])
      s.w=4.934
    }
    if(at(1036.63,346.02)||at(1022.59,355.47)){
      const u=x>1030?-19.08:-35.92
      s.p=plazaRing([[u,-27.52],[u,-37.913]])
      s.w=2.17
    }
    if(at(1094.01,378.7)||at(1077.18,390.05)||at(1123.73,353.14)||at(1031.09,393.73)||at(1105.63,361.37)){
      const u=x>1120?sandStairs[2]:x>1100?sandRamps[1]:x>1090?sandStairs[1]:x>1070?sandStairs[0]:sandRamps[0]
      const {wall,edge}=coveAt(u)
      s.p=plazaRing([[u,wall-2.647],[u,Math.min(edge-.578,wall+3.2)]])
      s.w=2.358
      s.type=sandRamps.includes(u)?'foot':'steps'
    }
  }
  areas.push({p:islandEdge,name:'North shore play island',type:'pitch',sport:'recreation'})
  streets.push({p:arborPass,type:'foot',surface:'fine_gravel',w:1.473,name:'Victorian Gardens arbor'})
  streets.push({p:arborSouth,type:'foot',surface:'fine_gravel',w:1.418,name:'Victorian Gardens south walk'})
}

function cutoff(profile,pad,taper){
  const edges=profile.flatMap(p=>[...segments(p)])
  return (x,z)=>{
    let d=(pad+taper)**2
    for(const [a,b] of edges)d=Math.min(d,distSq(x,z,a,b))
    return smooth(pad+taper,pad,Math.sqrt(d))
  }
}
const mainWalk=cutoff([westLakeside,eastLakeside,millWalk],2.75,6.82)
// At the end of the reconstructed plaza the old waterfront path rises
// to the gazebo, dips within half a metre of the lake, and climbs again
// to the mill. Use the cross sections of the unchanged path there.
const pathControls=[
  ...eastLakeside.slice(9),...millWalk.slice(1)
]
const pathLevels=[-4.95,-4.36,-4.25,-4.23,-4.35,-4.85,-5.03,-5.14,-5.68,-5.78,-5.76,-5.69,-5.75,-5.75,-5.76,-5.76,-5.76,-5.68,-5.51,-5.09,-4.84,-4.75,millDeck]
const millApproach=[...segments(pathControls)]
function millGrade(x,z){
  let low=Infinity,y=quay
  for(const [i,[a,b]] of millApproach.entries()){
    const d=distSq(x,z,a,b)
    if(d>=low)continue
    low=d
    y=lerp(pathLevels[i],pathLevels[i+1],along(x,z,a,b))
  }
  return lerp(quay,y,smooth(1123,1132,x))
}
const cliff=cutoff([[[1262.6,505.25],[1273.89,506.08],[1282.15,508.81],[1296.67,515.79],[1301.19,514.18],[1304.18,509.39]]],2.486,1.091)
const millGate=cutoff([[[1281.93,451.98],[1286,453.13],[1290.71,453.07],[1300.17,451.18]]],1.688,2.842)
const plate=cutoff([upperPath,lowerPath],2.09,5.817)
const parking=cutoff([plazaRing([[-36.18,-36.96],[20,-36.96]])],3.16,5.7)
const bridgeHeads=lakeCrossings.flatMap(a=>[[...a.p[0],a.y],[...a.p.at(-1),a.end]])
const ovalY=(u,v)=>{
  const w=Math.abs(u-.17)
  // The upper and lower terraces are joined by the gently sloping oval.
  const centre=clamp((v+.3-.062*u)/(v<0?18.86:19.312),-1,1)
  let y=plaza-1.8*centre
  y=lerp(y,plaza,plate(...fountain(u,v)))
  if(w<12.33&&v> -20.97&&v<23.46){
    const stair=stairY(v)
    const width=v< -4.62?2.68:5.653
    const gap=.21*smooth(1.732,0,Math.abs(v+12.5)%4.76)
    const underside=v< -5.58||v>5.82&&v<19.36?stair-.23-gap:stair
    y=lerp(y,underside,smooth(width+5.93,width-.08,w))
  }
  if(v> -34.25&&v< -22.12){
    y=lerp(y,terrace,smooth(-34,-28.1,v))
    for(const [cx,width] of [[.17,2.48],[-19.08,1.09],[-35.92,1.09]]){
      const d=Math.abs(cx-u)
      y=lerp(y,stairY(v)-.23*smooth(-34,-32.29,v)*smooth(-28,-29.76,v),smooth(width+2.72,width,d))
    }
  }
  return y
}

export function silverGrade(field,ix,trees,areas){
  const water=areas.find(a=>a.name==='Silver Lake')?.p
  if(!water)return
  const rim=[...segments(water,true)]
  const creek=areas.find(a=>a.name===weirName)?.p
  const creekRim=creek?[...segments(creek,true)]:[]
  const [gx,gz]=gazebo(0,0),[tx,tz]=pavilion(0,0)
  for(let i=596;i<=619;i++)for(let j=299;j<=314;j++){
    const x=2*i,z=2*j,k=ix(i,j),[u,v]=visitorUV(x,z)
    const main=Math.max(Math.abs(u)-10.209,Math.abs(v)-4.423)
    const deck=Math.max(Math.abs(u+14.693)-6.64,Math.abs(v+2.442)-1.88)
    const lawn=smooth(-1.564,1.32,v)
    const edge=visitorY-lawn*(.381+.021*Math.max(0,v-2)+.137*smooth(-9.6,-6.71,u))
    field[k]=lerp(field[k],edge,smooth(4.07,.151,Math.min(main,deck)))
  }
  for(let i=435;i<=657;i++)for(let j=138;j<=258;j++){
    const x=i*2,z=j*2,k=ix(i,j)
    let h=field[k]
    if(x>987&&x<1165&&z<419){
      const [u,v]=plazaUV(x,z),d=Math.abs(u-.17)
      const f=smooth(53.41,39.85,d)*smooth(-35.18,-29.718,v)*smooth(30.817,22.126,v)
      if(f)h=lerp(h,ovalY(u,v),f*smooth(38.195,9.586,u))
      if(v< -31)h=lerp(h,lot,parking(x,z))
      if(v> -34.2&&v< -28){
        for(const [centre,breadth] of [[.17,2.48],[-19.08,1.09],[-35.92,1.09]]){
          if(Math.abs(u-centre)<breadth+.93)h=Math.min(h,lot-.115-.714*smooth(-32.885,-29.88,v))
        }
      }
      if(x>1094&&z<346&&z>300)h=lerp(h,islandY,
        smooth(19.23,12.74,Math.abs(x-1113.31))*smooth(20.541,11.41,Math.abs(z-325.47)))
      if(d<9&&v< -17.84&&v> -30.06)h=lerp(h,terrace,smooth(-17.84,-20.15,v)*smooth(-30.06,-27.842,v))
    }
    if(z>333&&z<462&&x>913&&x<1290){
      const y=x<949?lerp(-4.52,quay,smooth(927,949,x)):x>1123?millGrade(x,z):quay
      h=lerp(h,y,mainWalk(x,z))
      if(x<1135&&x>1018){
        const [u,v]=plazaUV(x,z),sand=coveAt(u)
        if(sand&&v>=sand.wall-1.271&&v<=sand.edge+1.323)h=beach-.154
        if(Math.abs(u-.16)<7.316&&v>23.6&&v<37.76||Math.hypot(u-.16,v-37.75)<7.465)h=quay-.046
      }
    }
    if(x>1125&&x<1173&&z<350)h=lerp(h,gazeboY,smooth(10.821,5.231,Math.hypot(x-gx,z-gz)))
    if(x>1124&&x<1140&&z>346&&z<362)h=lerp(h,-5.336,smooth(6.475,3.716,Math.hypot(x-1131.77,z-353.37)))
    if(x>1275&&z>448&&z<489){
      h=lerp(h,millDeck,smooth(18,10.89,Math.hypot(x-1285,z-466)))
      const [u,v]=millUV(x,z)
      // Recess the wheel pit beneath the viewing deck.
      h=lerp(h,millDeck-2.332,smooth(8.78,4.295,Math.abs(u+1.989))*smooth(3.653,1.023,Math.abs(v+5.183)))
      if(z<459&&x>1281)h=lerp(h,lerp(-4.433,-2.79,clamp((x-1281.93)/18.24,0,1)),millGate(x,z))
    }
    if(x>1019&&x<1039&&z>379&&z<396)h=lerp(h,quay,smooth(9.348,5.771,Math.hypot(x-1028.055,z-387.85)))
    if(x>1054&&x<1074&&z>286&&z<310)h=lerp(h,-.718,smooth(8.921,4.234,Math.hypot(x-1063.8,z-297.28)))
    if(x>963&&x<1009&&z>472&&z<504){
      h=lerp(h,silverDeck,smooth(17.22,9.18,Math.hypot(x-987,z-489)))
      if(inRing(x,z,lookout))h=Math.min(h,silverDeck-.138)
    }
    if(z>450)for(const [a,b,y] of bridgeHeads)if(Math.abs(a-x)<10){
      h=lerp(h,y-(a<919?.234:.028),smooth(8.129,3.82,Math.hypot(x-a,z-b)))
    }
    if(x>1280&&x<1307&&z>466&&z<490){
      const access=lakeCrossings[6],[a,b]=access.p
      const t=along(x,z,a,b)
      if(distSq(x,z,a,b)<5.041)h=Math.min(h,deckY(access,t)-.115*smooth(0,.21,t)-.029)
    }
    if(x>1000&&x<1045&&z>493&&z<517)h=lerp(h,trailY,smooth(9.47,3.719,Math.hypot(x-tx,z-tz)))
    if(z>345&&x>952&&x<1302){
      if(inRing(x,z,water))h=silverLevel-.261
      else{
        let width=4.48
        for(const [a,b] of rim)width=Math.min(width,distSq(x,z,a,b))
        if(width<4.48)h=lerp(silverLevel-.167,h,smooth(.366,2.075,Math.sqrt(width)))
      }
    }
    if(creek&&x>1254&&z>481&&z<519){
      const apron=outletApproach(x,z)
      if(apron)h=lerp(h,apron.y,apron.mix)
      if(inRing(x,z,creek))h=tailLevel-.419
      else if(!inRing(x,z,water)){
        let depth=16
        for(const [a,b] of creekRim)depth=Math.min(depth,distSq(x,z,a,b))
        if(depth<16){
          const target=tailLevel-.23-.133*smooth(504,509,z)
          h=lerp(target,h,smooth(.749,3.126,Math.sqrt(depth)))
        }
      }
      if(spillDistance(x,z)<1.617)h=Math.min(h,silverLevel-.425)
      if(z>501)h=lerp(h,-4.222,cliff(x,z))
    }
    if(x>959&&x<1028&&z>317&&z<385)h=innGrade(...patioUV(x,z),h)
    field[k]=h
  }
  exclude(trees,tree=>{
    const [x,z]=tree
    if(x>959&&x<1028&&z>317&&z<385){
      const [u,v]=patioUV(x,z)
      if(u> -27&&u<2.4&&v> -15&&v<1)return true
    }
    if(x>1097&&x<1148&&z>263&&z<311){
      const [u,v]=gardenUV(x,z)
      if(Math.hypot(u,v)<5.813)return true
      if(u> -3.21&&u< -2.38&&v>26.3&&v<26.84)tree[2]=Math.min(tree[2],2.69)
    }
    if(x>1123&&x<1134&&z>311&&z<336){
      // The new street trees on this walk still have staked trunks.
      if(Math.hypot(x-1125.23,z-326.53)<.84)return true
      tree[2]=Math.min(tree[2],2.69)
    }
    if(x>1006&&x<1031&&z>501&&z<519){
      if(z>514.34)return true
      if(x>1024)tree[2]=Math.min(tree[2],3.863)
    }
    if(x<875||z<291||z>515)return false
    if(inRing(x,z,water)||inRing(x,z,lookout)||inRing(x,z,millPier))return true
    if(creek&&x>1267&&z>481&&(inRing(x,z,creek)||spillDistance(x,z)<1.83||nearLine(x,z,cutStone,1.01)))return true
    if(lakeCrossings.some(q=>nearLine(x,z,q.p,q.w*.5+1.243)))return true
    for(const [a,b,r] of [[gx,gz,6.154],[tx,tz,3.688],[1028.06,387.86,5.125],[1063.8,297.3,4.37]])if(Math.hypot(x-a,z-b)<r)return true
    const [u,v]=plazaUV(x,z)
    // Older crowns projected into the new open lawns. Retain the new
    // perimeter saplings, clear both lawns in the four quadrants.
    if((u/32.59)**2+((v-1.15)/18.32)**2<.844)return true
    if(Math.abs(u)<38&&Math.abs(v)<23.2)tree[2]=Math.min(tree[2],3.846)
    return Math.abs(u)<8.87&&v> -28&&v<46||Math.abs(u)<50&&v>7&&v<39&&v>=(coveAt(u)?.wall??44)-1.891
  })
  // Narrow nursery stock in the new wells. The default broad crown
  // hides the serving counter and both upper sidewalk routes.
  for(const [i,[u,v]] of innMaples.entries())trees.push([...patio(u,v),4.13+.097*(i%3),0,.089,.113,patioYaw])
}

export function silverSurfaces(g,inside,{fill,stroke,colors}){
  if(!inside({p:[[911,294],[1304,628]]}))return
  const paint=p=>fill(g,p,null,colors.concrete)
  paint([visitor(-21.48,-6.44),visitor(10.721,-6.44),visitor(10.412,-.119),visitor(-9.97,.412),visitor(-21.48,.251)])
  fill(g,Array.from({length:24},(_,i)=>garden(2.201*Math.cos(i*Math.PI/12),2.201*Math.sin(i*Math.PI/12))),null,colors.gravel)
  paint([patio(-26.32,3.487),patio(3.751,3.487),patio(3.751,-12.849),patio(-16.734,-12.849),patio(-24.276,-7.166),patio(-26.32,-3.022)])
  for(const p of landings)paint(p)
  for(const [u,v,w,d] of [[.16,15.32,11.021,20.42],[.16,30.52,13.878,14.597],[.17,-23.437,11.294,7.53],[.17,-13.48,4.973,18.682]]){
    paint(boxRing(...fountain(u,v),w,d,plazaYaw))
  }
  for(const p of [circle(.19,.33,5.473),circle(.16,37.75,6.886)])paint(p)
  for(const c of coves)fill(g,plazaRing([...c.map(([u,v])=>[u,v]),...[...c].reverse().map(([u,,v])=>[u,v])]),null,colors.gravel)
  fill(g,islandEdge,null,colors.gravel)
  paint([[1121.369,327.649],[1127.273,326.773],[1127.55,328.423],[1121.582,329.312]])
  stroke(g,plazaRing([[-40.62,-25.82],[26.86,-25.82]]),1.589,colors.garden)
  for(const p of [[1003.85,397.89,3.67],[978.66,404.33,3.36],[1131.77,353.37,3.858]])paint(circle(...plazaUV(p[0],p[1]),p[2]))
}

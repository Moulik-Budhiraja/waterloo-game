import {graduateGrade,graduateFloor} from './graduate-steps.ts'
import {separatorFloor} from './albert-separator.ts'
import {needlesWalk} from './needles-walk.ts'
import {atScienceApproach,scienceGrades,cimLane} from './science-approaches.ts'
import {isCage,cage} from './bike-cage.ts'
import {stepWalk} from './arts-steps.ts'
import {merchantGrade} from './merchant-grade.ts'
import {craftsId,craftOpening} from './west-crafts-plan.ts'
import {clinicEntries} from './eye-clinic-plan.ts'
import {ecThreeEntries} from './ec-three-plan.ts'
import {boardingFloor} from './terminal-plan.ts'
import {gateRise,lifeDeck} from './life-rises.ts'
import {lifeExit,ringDatum,ringDoor,ringFloor,ringWidth} from './life-gates.ts'
import {lifeDoors,lifeRoof} from './life-centre-plan.ts'
import {planWmrc} from './city-wmrc-plan.ts'
import {planGallery,galleryPublic,galleryFloor} from './city-gallery-plan.ts'
import {silverFloor} from './park-lake-plan.ts'
import {chemistryRise} from './science-plan.ts'
import {joinScience} from './science-joins.ts'
import {joinEast} from './eng-east-joins.ts'
import {terraceApproach} from './terrace.ts'
import {creekGrades} from './park-plan.ts'
import {campusGrades} from './rack-pads.ts'
import {couttsTread} from './coutts-steps.ts'
import {m3Origin,m3Yaw,m3Entries,m3Apron,m3Place} from './m3-plan.ts'
import {pasEntries,pasOrigin,pasYaw} from './psychology-plan.ts'
import {optometry,optEntries,optOrigin,optYaw} from './optometry-plan.ts'
import {facultyEntries} from './faculty-plan.ts'
import {planWest,westLanding} from './west-plan.ts'
import {planRev,revPublic,revFloor} from './city-rev-plan.ts'
import {planInstitute,piGround} from './perimeter-plan.ts'
import {mkvCentre,mkvFloor,planMkv} from './city-mkv-plan.ts'
import {planEngineering} from './eng-plan.ts'
import {sixEntries} from './eng-six-plan.ts'
import {environment,envEntries,envOrigin,envYaw,joinEnvironment,envGround} from './environment-plan.ts'
import {mlEntries,mlGround,mlOrigin,mlYaw} from './languages-plan.ts'
import {porterOrigin,porterYaw,porterDoors,porterFloor,libraryLevel} from './porter-plan.ts'
import {couttsOrigin,couttsYaw,couttsDoors} from './coutts-plan.ts'
import {alOrigin,alYaw,alDoors,alLanding,west,alHeights} from './arts-plan.ts'
import {healthPlace,planHealth,joinHealth,healthFloor,healthCourt} from './health-plan.ts'
import {vestibule} from './eng-two-plan.ts'
import {threeHeight} from './eng-three-plan.ts'
import {poetsRise,pollockCourt} from './eng-south-plan.ts'
import {eastEntries,eastSection,earthLocal,domtarFloor} from './eng-east-plan.ts'
import {qOrigin,qYaw,qDoors,qHeights} from './quantum-plan.ts'
import {mathEntries,mcHeights,stepHeight,mcOrigin,mcYaw} from './math-plan.ts'
import {dcPlace,dcOrigin,dcYaw,dais,davisOrigin,davisEntry,davisLocal} from './davis-plan.ts'
import {gridAngle,unionOrigin,unionLocal,redFloor,pacOrigin,annexSoffit} from './union-plan.ts'
import {stadiumFloor} from './grounds.ts'
import {plazaFloor} from './rail-line.ts'
import {stationAt} from './rail-line.ts'
import {linkBuildings,type Passage,type Portal} from './links.ts'
import {exteriorFloor} from './approach.ts'
import {onRow,cornerShop,westBay,eastBay,frontage} from './plaza.ts'
import {retailEntries} from './shops-plan.ts'
import {Grid, along, bounds, clamp, distSq, insideWorld, inRing, local, midpoint, segments, wrap, type Pt, type Rect, type Ring, winding} from './geo.ts'
import type {Block,Campus,Line} from './data.ts'
import type {Ground} from './height.ts'

export type Entrance={x:number,z:number,yaw:number,w:number,t:number,edge:number,official:boolean,rise?:number,height?:number}
export type Edge={a:Pt,b:Pt,length:number,yaw:number,x:number,z:number,door?:Entrance,party?:boolean,common?:Pt,link?:Portal,upperLink?:Portal}
export type Layout={b:Block,edges:Edge[],doors:Entrance[],outlets?:Portal[],origin:Pt,yaw:number,size:Pt,adjoins?:Layout,sharedFloor?:number,
  footprintBox?:{ring:Ring,rect:Rect},joints?:import('./joints.ts').Joint[],shellLimits?:(edge:Edge,index:number)=>Pt}
// Surveyed buildings can share one local origin hundreds of metres
// from the door. Measure draw distance to their actual extents instead.
const extents=new WeakMap<Layout,ReturnType<typeof bounds>>()
export function exteriorRange(l:Layout,x:number,z:number){
  let edges=extents.get(l)
  if(!edges){
    const {p,survey}=l.b
    edges=bounds(survey?p.concat(survey):p)
    extents.set(l,edges)
  }
  const [west,north,east,south]=edges
  return Math.hypot(Math.max(0,west-x,x-east),Math.max(0,north-z,z-south))
}
export function footprint(b:Block,x:number,z:number) {
  if(!inRing(x,z,b.p)||b.holes?.some(p=>inRing(x,z,p)))return false
  const floor=b.city?.stores??b.city?.ground
  return !floor||floor.rings.some(p=>inRing(x,z,p))
}
export function insideDistance(x:number,z:number,p:Ring){
  let d=Infinity
  for(let i=0,j=p.length-1;i<p.length;j=i++)d=Math.min(d,distSq(x,z,p[j],p[i]))
  return Math.sqrt(d)
}
export function edgeFrame(p:Ring):Edge[]{
  return Array.from(segments(p,true),([a,b,length,yaw])=>({a,b,length,yaw,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2}))
}
function shopOrientation(id:number){
  if(id>=39606054&&id<=39606059)return .5
  if(id>=39606060&&id<=39606069||id===626283190||id===626283191)return 2.46
  if(id===39606053||id===2039606053)return 1.23
  if(id===2039606069)return 2.46
  if(id>=39606011&&id<=39606014)return 2.04
  if(id>=39606003&&id<=39606050||id===1285259162||id===1285259163)return .48
  return undefined
}
export function orientedBounds(p:Ring,yaw:number){
  const [a,b,c,d]=bounds(p.map(([x,z])=>local(0,0,-yaw,x,z)))
  return {origin:local(0,0,yaw,(a+c)/2,(b+d)/2),size:[c-a,d-b] as Pt}
}

export class Plan {
  blocks=new Grid<Layout>(25)
  // The survey also serves distant map and landing queries. Scenes search
  // only the entries published by the current area transaction.
  sceneBlocks?:Grid<Layout>
  roads=new Grid<Line>(24)
  entries=new Grid<Entrance>(14)
  paths:Passage[]=[]
  terrace?:Passage
  layouts:Layout[]=[]
  engineering?:Layout
  terrain:Ground
  data:Campus
  private gallery=false
  private mkv=false
  private pollock=false
  private rev=false
  constructor(data:Campus,terrain:Ground) {
    this.terrain=terrain
    this.data=data
    const grades={graduate:[graduateGrade],'campus-props':campusGrades(terrain,data.props),merchant:[merchantGrade],science:scienceGrades,
      'cim-lane':[cimLane],needles:[needlesWalk],creek:creekGrades(terrain)}
    terrain.grade(Object.values(grades).flat(),grades)
    for(const street of data.streets){
      if(street.name==='Barrel Yards Bouldevard')street.name='Barrel Yards Boulevard'
    }
    for(const b of data.blocks){
      const layout=this.layout(b)
      if(!layout)continue
      const rect=bounds(b.p)
      layout.footprintBox={ring:b.p,rect}
      this.blocks.addBox(layout,rect,1)
      this.layouts.push(layout)
    }
    for(const line of data.streets)if(['foot','bike','service','road','aisle','steps'].includes(line.type)&&!line.sky){
      this.roads.addBox(line,bounds(line.p),10)
    }
    for(const l of this.layouts)if(l.b.visit)this.planEntries(l)
    joinHealth(this)
    joinEast(this)
    joinScience(this)
    joinEnvironment(this)
    const e7=this.engineering=this.layouts.find(l=>l.b.ref==='PSE'),e5=this.layouts.find(l=>l.b.ref==='E5')
    if(e7?.b.visit&&e5?.b.visit)this.join(e7,e5)
    const ice=this.layouts.find(l=>l.b.ref==='CIF'),hall=this.layouts.find(l=>l.b.ref==='FH')
    if(ice&&hall){
      const a=ice.edges[4],b=hall.edges[4]
      if(Math.hypot(b.b[0]-a.a[0],b.b[1]-a.a[1])<.26){
        a.common=[.705,4.883];b.common=[b.length-4.883,b.length-.705]
        hall.adjoins=ice;ice.adjoins=hall
        ice.b.base=hall.b.base
      }
    }
    const cim=this.layouts.find(l=>l.b.ref==='CIM'),e3=this.layouts.find(l=>l.b.ref==='E3')
    if(cim&&e3&&!eastSection(e3.b)){
      const a=cim.edges[5],b=e3.edges[28]
      if(Math.hypot(a.a[0]-b.b[0],a.a[1]-b.b[1])<.05){
        a.common=[.137,a.length-.137];b.common=[.137,b.length-.137]
        cim.adjoins=e3;e3.adjoins=cim
        cim.sharedFloor=e3.sharedFloor=1
      }
    }
    const student=this.layouts.find(l=>l.b.ref==='SLC'),pac=this.layouts.find(l=>l.b.ref==='PAC')
    if(student&&pac){
      const s=student.edges[30],p=pac.edges[4]
      if(Math.hypot(s.a[0]-p.b[0],s.a[1]-p.b[1])<.05){
        // The run from the PAC turnstiles enters beside the corner stair.
        p.common=[3.908,9.346];s.common=[s.length-9.346,s.length-3.908]
        student.adjoins=pac;pac.adjoins=student
      }
    }
    linkBuildings(this,'WMRC Promenade','WPAV',2,'WMRC',2,4.014)
    linkBuildings(this,'SLC to MC','SLC',2,'MC',3,3.954)
    linkBuildings(this,'PAC to SLC','PAC',2,'SLC',2,2.497)
    linkBuildings(this,'MC to QNC Walkway','MC',3,'QNC',2,2.713)
    linkBuildings(this,'QNC to Biology 2','QNC',2,'B2',2,2.527)
    linkBuildings(this,'DC to CIM','DC',2,'CIM',2,2.753)
    linkBuildings(this,'DC to CIM upper','DC',3,'CIM',3,2.753)
    linkBuildings(this,'DC to Chemistry 2','DC',2,'C2',3,2.992)
    const museum=this.layouts.find(l=>l.b.ref==='EIT')
    linkBuildings(this,'CIM to EIT','CIM',2,'EIT',museum&&eastSection(museum.b)?3:2,2.953)
    linkBuildings(this,'PAS to Environment 2','PAS',2,'EV2',2,5.511)
    this.terrace=this.paths.find(p=>p.line.name==='PAS to Environment 2')
    linkBuildings(this,'E5 Bridge','E5',3,'E3',e3&&eastSection(e3.b)?4:3,3.935)
    linkBuildings(this,'E6 Bridge','E6',3,'PSE',3,4.607)
  }
  layout(b:Block):Layout|undefined{
    if(galleryPublic(b))this.gallery=true
    if(revPublic(b))this.rev=true
    if(b.id===mkvCentre&&b.visit)this.mkv=true
    if(b.ref==='CPH'&&eastSection(b))this.pollock=true
    if(winding(b.p)>0)b.p.reverse()
    const edges=edgeFrame(b.p)
    if(!edges.length)return
    const yaw=(b.survey?edgeFrame(b.survey):edges).reduce((a,b)=>a.length>b.length?a:b).yaw
    const layout={b,edges,yaw,doors:[],...orientedBounds(b.survey||b.p,yaw)}
    // The street footprint belongs to the entrance floor. At these
    // sites both the basement and the overhang carry their own surveyed
    // perimeter. A full-height collision wall would bisect real aisles.
    const rise=b.ref==='LIB'?libraryLevel[3]:b.ref==='AL'?alHeights[2]:b.ref==='QNC'?qHeights[2]:0
    if(rise)Object.assign(layout,{shellLimits:()=>[b.base+(b.ref==='AL'?west:0)-.322,b.base+rise-.136]})
    if(isCage(b))Object.assign(layout,{shellLimits:()=>[b.base-1,b.base+cage.height]})
    if(b.ref==='MC')Object.assign(layout,{yaw:mcYaw,origin:mcOrigin,shellLimits:(_:Edge,i:number)=>[b.base-15,b.base+mcHeights[i<=3||i>=39?3:5]-.156]})
    if(b.ref==='LIB'){layout.origin=porterOrigin;layout.yaw=porterYaw}
    if(b.ref==='RCH'){layout.origin=couttsOrigin;layout.yaw=couttsYaw}
    if(optometry(b)){layout.origin=optOrigin;layout.yaw=optYaw}
    if(environment(b)){layout.origin=envOrigin(b.ref);layout.yaw=envYaw}
    if(m3Place(b)){layout.origin=m3Origin;layout.yaw=m3Yaw}
    if(b.ref==='PAS'){layout.origin=pasOrigin;layout.yaw=pasYaw}
    if(b.ref==='ML'){layout.origin=mlOrigin;layout.yaw=mlYaw}
    if(b.ref==='AL'){layout.origin=alOrigin;layout.yaw=alYaw}
    if(b.ref==='QNC'){layout.origin=qOrigin;layout.yaw=qYaw}
    if(dcPlace(b.ref)){
      layout.yaw=dcYaw;layout.origin=b.ref==='DC'?davisOrigin:dcOrigin
    }
    if(b.ref==='PAC'){
      layout.origin=pacOrigin
      layout.yaw=gridAngle
      Object.assign(layout,{shellLimits:(_:Edge,i:number)=>[i===3?annexSoffit:b.base-15,b.base+b.h+1.7]})
    }
    if(b.ref==='SLC'){
      Object.assign(layout,{shellLimits:(_:Edge,i:number)=>[i===31?annexSoffit:b.base-12,b.base+(i>=18&&i<=20?lifeRoof:i>=21&&i<=26?7.966:b.h)]})
      layout.origin=unionOrigin
      layout.yaw=gridAngle
    }
    return layout
  }
  private join(a:Layout,b:Layout) {
    for(const e of a.edges)for(const other of b.edges){
      if(!e.party||!other.party||Math.cos(e.yaw-other.yaw)>-.9999)continue
      if(distSq(e.x,e.z,other.a,other.b)>.003)continue
      const common=(s:Edge,t:Edge):Pt=>[along(...t.b,s.a,s.b)*s.length,along(...t.a,s.a,s.b)*s.length]
      const overlap=common(e,other)
      if(overlap[1]-overlap[0]<8)continue
      e.common=overlap
      other.common=common(other,e)
      a.adjoins=b;b.adjoins=a
    }
  }
  at(x:number,z:number){
    const row=this.blocks.at(x,z)
    if(row)for(let i=0;i<row.length;i++){
      // Each wheel queries the floor several times a frame. The 25 m
      // grid can include a whole block of shops next to the road.
      const l=row[i],box=l.footprintBox
      if(box&&box.ring===l.b.p){
        const r=box.rect
        if(x<r[0]||z<r[1]||x>r[2]||z>r[3])continue
      }
      if(!l.b.lifted&&footprint(l.b,x,z))return l
    }
  }
  private planEntries(l:Layout){
    if(clinicEntries(l,this)||ecThreeEntries(l,this)||optEntries(l,this)||envEntries(l,this))return
    if(l.b.ref==='MC'&&l.b.base<1)return mathEntries(l,this)
    if(m3Place(l.b))return m3Entries(l,this)
    if(l.b.ref==='PAS')return pasEntries(l,this)
    if(l.b.ref==='ML')return mlEntries(l,this)
    if(eastEntries(l,this))return
    if(sixEntries(l,this))return
    if(planEngineering(l,this))return
    if(planInstitute(l,this)||planGallery(l,this)||planWmrc(l,this)||planRev(l,this)||planMkv(l,this)||planWest(l,this))return
    if(healthPlace(l.b.ref))return planHealth(l,this)
    const {b,edges}=l
    if(b.shop&&retailEntries(l,this)){
      l.yaw=l.doors[0].yaw
      Object.assign(l,orientedBounds(b.p,l.yaw))
      return
    }
    if(b.ref==='LIB'||b.ref==='RCH'||dcPlace(b.ref)||b.ref==='SLC'||b.ref==='PAC'||b.ref==='QNC'||b.ref==='AL'){
      const set=b.ref==='LIB'?porterDoors:b.ref==='RCH'?couttsDoors:b.ref==='AL'?alDoors:b.ref==='QNC'?qDoors:b.ref==='DC'?
        [...[3,31].map(i=>[i,Math.abs(davisLocal(...edges[i].a)[1]-davisEntry.z),davisEntry.w]),...[7,27].map(i=>[i,edges[i].length/2,dais.width]),[14,59.622,2.528]]:b.ref==='CIM'?[[1,22.247,2.638]]:b.ref==='SLC'?
        [[61,ringDoor-unionLocal(...edges[61].a)[1],ringWidth],[46,9.771,2.365],...lifeDoors,[38,1.781,2.555],
         [33,2.048,2.828]]:
        [[8,1.593,2.641]]
      for(const [i,u,width] of set){
        const e=edges[i],w=Math.min(width,e.length-.392),t=b.ref==='QNC'?u:clamp(u,.194+w/2,e.length-.194-w/2)
        const [x,z]=local(...e.a,e.yaw,t,0)
        const d={x,z,yaw:e.yaw,w,t,edge:i,height:b.ref==='SLC'&&i===61?2.177:b.ref==='DC'&&([3,31,7,27].includes(i))?davisEntry.h:undefined,rise:b.ref==='AL'&&i===11?west:b.ref==='SLC'?i===61?ringDatum:gateRise(i):undefined,official:!!b.entries?.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.6)}
        e.door=d;l.doors.push(d);this.entries.add(d,x,z,7)
      }
      if(b.ref==='SLC')lifeExit(l,this)
      return
    }
    const deckEdge=facultyEntries(l,this)
    const options:(Entrance&{score:number})[]=[]
    const orientation=shopOrientation(b.id)
    const entries=b.entries||[]
    for(let index=0;index<edges.length;index++){
      const {a,c}= {a:edges[index].a,c:edges[index].b}
      const {length:len,yaw}=edges[index]
      if(len<1.45||index===deckEdge||edges[index].link)continue
      const w=Math.min(onRow(b.id)?.width??westBay(b.id)?.width??eastBay(b.id)?.width??(cornerShop(b.id)?1.245:b.shop?1.98:2.85),len-.32)
      const poi=[.5,.27,.73]
      const landmarks=entries.filter(([x,z])=>distSq(x,z,a,c)<3)
      if(b.ref==='LIB')landmarks.unshift([-10.50,53.16])
      for(const [x,z] of landmarks)poi.unshift(along(x,z,a,c))
      const across=local(edges[index].x,edges[index].z,yaw,0,.48)
      edges[index].party=this.blocks.at(...across)?.some(other=>other!==l&&footprint(other.b,...across))
      let best
      for(const f of poi){
        const t=clamp(f*len,w*.5+.12,len-w*.5-.12)
        const [x,z]=local(...a,yaw,t,0)
        if(!insideWorld(x,z,3)||!footprint(b,...local(x,z,yaw,0,-1.1)))continue
        if([-.75,-1.5,-2.2].some(offset=>insideDistance(...local(x,z,yaw,0,offset),b.p)<.48))continue
        let penalty=0
        for(const v of [-3,-1,.6,1.9,3,5]){
          const pt=local(x,z,yaw,0,v)
          if(v<0&&!footprint(b,...pt))penalty+=120
          if(v>0&&this.at(...pt))penalty+=v<3?250:38
        }
        let walk=8
        for(const road of this.roads.at(x,z)||[]){
          for(let j=1;j<road.p.length;j++)walk=Math.min(walk,Math.sqrt(distSq(x,z,road.p[j-1],road.p[j]))-.5*road.w)
        }
        const official=entries.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.4)
        const target=b.ref==='LIB'?[-10.5,53.16]:entries[0]
        let score=(official?50:0)+(target?Math.max(0,20-Math.hypot(target[0]-x,target[1]-z)*3):0)
        if(frontage(b.id)&&target)score+=Math.max(0,110-Math.hypot(x-target[0],z-target[1])*44)
        if(b.ref==='LIB')score+=Math.max(0,70-Math.hypot(-10.5-x,53.16-z)*18)
        if(orientation!=null)score+=Math.cos(yaw-orientation)*52
        score+=Math.min(10,len)-Math.abs(t-len/2)*1.42-penalty-walk*1.4-Math.abs(this.terrain.at(x,z)-b.base)*2.3
        if(!best||best.score<score)best={x,z,yaw,w,t,edge:index,official,score}
      }
      if(best)options.push(best)
    }
    options.sort((a,b)=>b.score-a.score)
    const max=b.shop||b.ref==='LIB'?1:b.ref==='DC'?9:5
    for(const door of options){
      if(l.doors.length>=max)break
      if(l.outlets?.some(e=>Math.hypot(e.x-door.x,e.z-door.z)<6.25))continue
      if(l.doors.length&&(!door.official||door.score<14||l.doors.some(e=>Math.hypot(e.x-door.x,e.z-door.z)<9)))continue
      l.doors.push(door);edges[door.edge].door=door;this.entries.add(door,door.x,door.z,7)
    }
    if(!l.doors.length){b.visit=false;return}
    if(b.id===craftsId)l.doors[0].height=craftOpening
    if(b.shop||b.ref==='LIB'){
      l.yaw=l.doors[0].yaw
      Object.assign(l,orientedBounds(b.p,l.yaw))
    }
  }
  nearEntrance(x:number,z:number,pad=0) {
    return this.entries.at(x,z)?.some(d=>{
      const [u,v]=local(0,0,-d.yaw,x-d.x,z-d.z)
      return Math.abs(u)<d.w*.5+.6+pad && Math.abs(v)<4.2+pad
    })
  }
  // Entrance aprons ease a walker up to a sill and are not drawn. Without
  // them this is the ground a door swings over.
  floor(x:number,z:number,aprons=true){
    const island=separatorFloor(this.terrain,x,z)
    if(island!==undefined)return island
    if(x>878&&z>301){
      const y=this.terrain.surfaces?.deck(x,z)?.y??silverFloor(x,z)
      if(y!==undefined)return y
    }
    if(this.gallery){
      const y=galleryFloor(x,z)
      if(y!==undefined)return y
    }
    if(this.rev){
      const y=revFloor(x,z)
      if(y!==undefined)return y
    }
    if(this.mkv){
      const king=mkvFloor(x,z)
      if(king!==undefined)return king
    }
    if(x>1064&&x<1200&&z>486&&z<551){
      const pool=piGround(x,z)
      if(pool!==undefined)return pool
    }
    if(x>-17&&x<1.5&&z>96&&z<116.5){
      const step=stepWalk(x,z)
      if(step!==undefined)return step
    }
    const landing=x<0?westLanding(x,z):couttsTread(x,z)
    if(landing!==undefined)return landing
    const site=this.at(x,z)
    if(site?.b.ref==='CPH'&&eastSection(site.b))return site.b.base+poetsRise(...earthLocal(x,z))
    if(site?.b.ref==='E2'&&eastSection(site.b))return site.b.base+vestibule(...earthLocal(x,z))
    if(site?.b.ref==='E3'&&eastSection(site.b))return threeHeight(...earthLocal(x,z))
    if(site?.b.ref==='EIT'&&eastSection(site.b))return site.b.base+domtarFloor(...earthLocal(x,z))
    if(site?.b.ref==='C2'&&eastSection(site.b))return site.b.base+chemistryRise(...earthLocal(x,z))
    if(site?.b.ref==='SLC')return site.b.base+(ringFloor(...unionLocal(x,z))??lifeDeck(...unionLocal(x,z)))
    if(site?.b.ref==='AL')return site.b.base+alLanding(x,z)
    if(site?.b.visit)return healthPlace(site.b.ref)?healthFloor(site,x,z):site.b.base
    if(x> -72&&x< -54&&z>215&&z<233){
      const entry=terraceApproach(this.terrace,x,z,(a,b)=>this.terrain.at(a,b))
      if(entry!==undefined)return entry
    }
    // Every axle checks the floor. Group these central campus approaches
    // by their combined survey area and keep their original priority.
    if(x>=-400&&x<=125&&z>=-310&&z<=300){
      const campus=graduateFloor(x,z)??envGround(x,z)??mlGround(x,z)??
        porterFloor(x,z)??stepHeight(x,z)??redFloor(x,z,this.terrain)
      if(campus!==undefined)return campus
    }
    if(x<0){
      const field=stadiumFloor(x,z)
      if(field!==undefined)return field
    }else{
      const plaza=plazaFloor(x,z,this.terrain)
      if(plaza!==undefined)return boardingFloor(x,z)??plaza
      const platform=stationAt(x,z)
      if(platform)return platform.station.deck(platform.u)
    }
    if(this.engineering&&x>86&&x<202&&z> -408&&z< -224){
      const y=exteriorFloor(this.engineering,x,z)
      if(y!==undefined)return y
    }
    let y=this.terrain.finished(x,z)
    const entries=aprons?this.entries.at(x,z):undefined
    if(entries)for(let i=0;i<entries.length;i++){
      const e=entries[i]
      const [u,v]=local(0,0,-e.yaw,x-e.x,z-e.z)
      if(Math.abs(u)>e.w*.5+1.25||v>2.5||v<-.2)continue
      // These walks already climb to the sill in the terrain mesh.
      if(atScienceApproach(e.x,e.z))continue
      const room=this.at(...local(e.x,e.z,e.yaw,0,-.55))
      // Each graded Physics apron already grades up to the finished floor.
      if(room?.b.ref==='PHY'&&(e.w>3.15||e.x<0))continue
      if(room)y+=(room.b.base+(e.rise||0)-y)*clamp(1-v/2.5,0,1)*clamp(1+e.w*.5-Math.abs(u),0,1)
    }
    if(this.pollock&&x>188&&x<256&&z> -98&&z< -33)return pollockCourt(...earthLocal(x,z),y)
    if(x>=0||z>=0)return y
    return m3Apron(x,z,y)??healthCourt(x,z,y)
  }
}
export function strips(e:Edge):[number,number][] {
  if(e.common)return [[0,e.common[0]],[e.common[1],e.length]].filter(([a,b])=>b-a>.02) as Pt[]
  return e.door?[[0,e.door.t-e.door.w*.5],[e.door.t+e.door.w*.5,e.length]]:[[0,e.length]]
}

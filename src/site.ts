import {optometryDropoff} from './optometry-site.ts'
import {wmrcSite} from './city-wmrc-shell.ts'
import {gallerySite} from './city-gallery-plaza.ts'
import {instituteSite} from './perimeter-site.ts'
import {waterlooPark,inParkBridge} from './park.ts'
import {Activity} from './actions.ts'
import {nanoCourt} from './quantum-skin.ts'
import {mathEntrance} from './math-skin.ts'
import {mathLocal} from './math-plan.ts'
import {buildingSite} from './construction.ts'
import {davisPosts} from './davis-skin.ts'
import {dcLocal,dcPlace} from './davis-plan.ts'
import {davisCourt} from './davis-front.ts'
import {healthSite} from './health-site.ts'
import {pollockSite} from './eng-south-site.ts'
import {languagesSite} from './languages-skin.ts'
import {porterPoint,porterYaw} from './porter-plan.ts'
import {quadTennis} from './eng-ping.ts'
import {quadSign,quadWalls,artsPatio,prideCourt} from './arts-quad.ts'
import {porterSite} from './porter-skin.ts'
import {westSite} from './west-campus.ts'
import {lifeWalk} from './life-centre-plan.ts'
import {unionSite} from "./gathering.ts"
import {field} from './field.ts'
import {warrior} from './grounds.ts'
import {buses} from './buses.ts'
import {busTerminal} from './terminal.ts'
import {busway} from './rail-line.ts'
import {rails} from './rail-bed.ts'
import {station} from './stations.ts'
import {platforms,stationAt,Track} from './rail-line.ts'
import {skyway} from './skyway.ts'
import {lotABridge} from './city-bridge.ts'
import {revSite} from './city-rev-site.ts'
import {mkvSite} from './city-mkv-site.ts'
import {lotAWork} from './city-lot-a.ts'
import {iconCourt} from './city-icon.ts'
import {forecourts} from './city-fuel.ts'
import {westApproach} from './eng-path.ts'
import {entryCourt} from './eng-court.ts'
import * as T from 'three'
import {pizzaPatio} from './plaza-east-front.ts'
import {west,westYaw} from './plaza.ts'
import {arcadeProps} from './arcade.ts'
import {patio} from './vietnam.ts'
import {populate,type Car} from './stalls.ts'
import {furnish} from './streets.ts'
import {Batch, BARK, LIGHT, PAINT, ROOF, STEEL, STONE, WOOD, clearGroup, tint,type V} from './mesh.ts'
import {local,clamp,random,segments,midpoint,type Pt,Grid,nearLine,inRing,distSq} from './geo.ts'
import type {Graphics} from './graphics.ts'
import type {Physics} from './physics.ts'
import type {Plan} from './layout.ts'
import type {Prop,Line} from './data.ts'
const steel=0x252a2c,silver=0xa6abad,black=0x171b1d,wood=0xa7643b,gold=0xf9bd24,stone=0xe6e1d6
const pi=Math.PI,tau=2*pi
function lamp(b:Batch,h=4.2,twin=false){
  b.post(0,-.17,0,.49,.226,0xccc7bb,12,.212,STONE)
  b.post(0,.27,0,.136,.119,steel,12,.111)
  b.post(0,.405,0,h-.899,.064,steel,10,.047)
  if(twin){
    b.box(0,h-.591,0,1.41,.077,.071,steel,STEEL)
    b.post(0,h-.557,0,.084,.069,black,8)
  }
  for(const v of twin?[-.681,.681]:[0])b.frame(v,0,0,0,()=>{
    b.post(0,h-.612,0,.317,.087,black,12,.12)
    for(let i=0;i<4;i++){
      const a=i*pi*.5
      b.tube([0,h-.498,0],[.341*Math.cos(a),h-.036,.341*Math.sin(a)],.017,.021,steel,5)
    }
    b.post(0,h-.181,0,.171,.078,0xf9f7e9,16,.283,8)
    b.post(0,h-.068,0,.076,.421,black,20,.424)
    b.post(0,h+.008,0,.061,.419,steel,20,.226)
    b.post(0,h+.060,0,.032,.216,0x3b4141,20,.076)
  })
}
export function bench(b:Batch,back=true,width=1.93){
  for(const side of [-1,1]){
    b.box(side*width*.3715,.226,0,.067,.42,.39,steel)
    b.box(side*width*.3715,.062,0,.108,.086,.558,steel)
    if(back){
      b.tube([side*width*.3715,.36,-.18],[side*width*.3715,.91,-.269],.032,.031,steel)
      b.tube([side*width*.3715,.655,-.2],[side*width*.3715,.655,.178],.018,.018,steel)
      b.tube([side*width*.3715,.655,.178],[side*width*.3715,.409,.178],.018,.018,steel)
    }
  }
  for(let i=0;i<6;i++)b.box(0,.454,-.221+i*.09,width-.015,.054,.078,tint(wood,.97+(i%3)*.11),WOOD)
  if(back)for(let j=0;j<4;j++)b.box(0,.602+j*.092,-.192-j*.014,width-.036,.078,.034,wood,WOOD)
}
function cafeSet(m:Batch){
  m.post(0,-.10,0,.174,.235,steel,14,.119,STEEL)
  m.post(0,.035,0,.681,.059,steel,10,.075,STEEL)
  m.post(0,.696,0,.06,.339,steel,24,.339,STEEL)
  m.post(0,.753,0,.017,.325,0xb5aca2,24,.325,STONE)
  for(const s of [-1,1]){
    m.box(s*.378,.117,0,.542,.075,.109,steel,STEEL)
    m.post(s*.58,.097,0,.325,.043,steel,9,.049,STEEL)
    m.post(s*.58,.407,0,.046,.204,steel,16,.204,STEEL)
    m.post(s*.58,.451,0,.018,.194,0x865940,16,.19,WOOD)
  }
}
function picnic(m:Batch,umb:boolean,yellow=false){
  for(const side of [-1,1]){
    const x=side*.731
    for(const s of [-1,1])m.tube([x,.011,s*.678],[x,.772,-s*.26],.049,.049,steel,7)
    m.box(x,.359,0,.11,.096,1.69,steel)
  }
  const col=yellow?gold:0xb07749
  for(let k=-3;k<=3;k++)m.box(0,.774,k*.108,1.952,.071,.1,col,yellow?PAINT:WOOD)
  for(let j of [-1,1])for(let k=0;k<3;k++)m.box(0,.449,j*(.564+k*.104),1.958,.073,.096,col,yellow?PAINT:WOOD)
  if(!umb)return
  m.post(0,0,0,2.88,.034,steel,8)
  const cap:V=[0,2.88,0]
  for(let i=0;i<8;i++){
    const a=i*pi/4,r=1.79
    const u:V=[Math.cos(a)*r,2.37,Math.sin(a)*r],v:V=[Math.cos(a+pi/4)*r,2.37,Math.sin(a+pi/4)*r]
    const co=tint(0xffc227,.97+.05*(i%2))
    m.tri(u,cap,v,co);m.tri(v,cap,u,0xd7990d)
    m.quad(u,v,[v[0],v[1]-.09,v[2]],[u[0],u[1]-.09,u[2]],0xefaf0b)
    m.tube([0,2.83,0],u,.014,.011,0x775422,4)
    m.tube([0,2.09,0],[u[0]*.41,2.61,u[2]*.41],.012,.012,0x61533b,4)
  }
  m.post(0,2.858,0,.095,.045,0xf8cb3f)
}
function trash(m:Batch){
  m.post(0,0,0,.082,.32,steel,12)
  m.post(0,.06,0,.88,.274,0x33383a,16,.302)
  for(let j=0;j<12;j++){
    const a=j*tau/12
    m.post(.286*Math.cos(a),.038,.286*Math.sin(a),.77,.016,0x585854,4)
  }
  m.post(0,.81,0,.088,.324,steel,20)
  m.post(0,.91,0,.134,.317,black,16,.161)
  m.post(0,1.044,0,.011,.158,0x0c1213,16)
}
function rack(m:Batch,seed:number){
  const rnd=random(seed)
  for(let i=-2;i<=2;i++){
    m.frame(i*.74,0,0,0,()=>{
      for(let j of [-1,1])m.post(0,0,.28*j,.7,.024,silver,8,.024,STEEL)
      m.tube([0,.7,-.28],[0,.7,.28],.024,.024,silver,8,STEEL)
      if(rnd()<.37)return
      for(const z of [-.533,.533]){
        const hub:V=[.129,.353,z]
        for(let k=0;k<16;k++){
          const a=tau*k/16,s:V=[.129,.353+.331*Math.cos(a),z+.331*Math.sin(a)]
          m.tube(s,[.129,.353+.331*Math.cos(a+pi/8),z+.331*Math.sin(a+pi/8)],.018,.018,black,5)
          if(k%2===0)m.tube(s,hub,.003,.003,silver,3)
        }
      }
      const co=[0xe67d31,0x283b43,0x286998,0x712721,0xbac1b6][Math.floor(rnd()*5)]
      const a:V=[.129,.35,-.53],b:V=[.129,.81,-.171],c:V=[.129,.36,0],d:V=[.129,.81,.36],e:V=[.129,.35,.53]
      for(const [u,v] of [[a,b],[a,c],[c,b],[b,d],[c,d],[d,e]])m.tube(u,v,.019,.019,co,5)
      m.tube(b,[.129,.984,-.21],.017,.017,silver);m.box(.129,.991,-.217,.119,.052,.215,black)
      m.tube(d,[.129,1.034,.331],.013,.013,silver);m.tube([-.141,1.031,.331],[.399,1.031,.331],.014,.014,steel)
    })
  }
}
function stop(m:Batch,gfx:Graphics,type:string){
  m.post(0,-.04,0,2.84,.046,0x838886,8)
  if(type==='stop'){
    m.tube([0,2.44,-.018],[0,2.44,.037],.404,.404,stone,8)
    m.tube([0,2.44,.037],[0,2.44,.044],.37,.37,0xb4201e,8)
    gfx.poster.sign(m,'STOP',0,2.44,.05,.6,.204,0,0xb4201e,0xfefefe)
  }else if(type==='bus'){
    m.box(0,2.45,0,.567,.8,.088,0x236487)
    gfx.poster.sign(m,'GRT',0,2.62,.057,.51,.222,0,0x236487)
    gfx.poster.sign(m,'Bus stop',0,2.27,.057,.51,.119,0,0xf8f7f1,0x234167)
  }else{
    m.box(0,2.34,0,.462,1.222,.418,0xeab232)
    for(let i=0;i<3;i++)m.tube([0,1.969+i*.373,.195],[0,1.969+i*.373,.263],.157,.146,[0x31884a,0x533b0b,0xa42818][i],10)
  }
}
export function wordmark(m:Batch,phy:Physics,sign:T.Group,parent:T.Group,site?:Activity) {
  quadSign(m,phy,sign,parent)
  quadWalls(m,phy,site)
  artsPatio(m,phy,site)
}
type Cell={x:number,z:number,work:((m:Batch)=>void)[],obj?:T.Mesh}
export class CampusProps extends Activity {
  group=new T.Group()
  cars:Car[]
  tracks:Track[]
  cells=new Map<number,Cell>()
  physics:Physics
  plan:Plan
  gfx:Graphics
  constructor(phy:Physics,gfx:Graphics,sign:T.Group){
    super()
    this.gfx=gfx
    this.physics=phy;this.plan=phy.plan
    const mark=new Batch(),glass=new Batch()
    wordmark(mark,phy,sign,this.group,this)
    for(const [u,v] of [[53.754,65.514],[37.187,59.173],[7.118,51.624]]){
      const [x,z]=porterPoint(u,v)
      const h=phy.plan.terrain.at(x,z)
      this.add(x,z,m=>m.frame(x,h,z,porterYaw-.46,()=>lamp(m,5.193,true)))
      phy.outdoor.circle(x,z,.129,h-.09,5.32)
      gfx.air?.add(x,h+5.097,z,12.1,1.177,true)
    }
    prideCourt(this)
    quadTennis(this)
    lotABridge(this,mark,glass)
    revSite(this,mark,glass)
    this.group.add(mark.mesh(gfx.walls))
    entryCourt(phy,gfx,rack,undefined,glass)
    field(this)
    unionSite(this)
    westSite(this)
    mkvSite(this)
    gallerySite(this)
    wmrcSite(this)
    optometryDropoff(this)
    porterSite(this)
    languagesSite(this)
    healthSite(this,rack)
    pollockSite(this)
    buildingSite(this)
    lotAWork(this)
    iconCourt(this)
    forecourts(this)
    const arts=this.plan.layouts.find(l=>l.b.ref==='AL')
    if(arts){
      const {origin,yaw,b}=arts
      const [x,z]=local(...origin,yaw,3.998,20.728),h=b.base-.813
      phy.outdoor.box(x,z,2.887,.567,yaw,h-.103,.569)
      for(const u of [-1,-.331,.331,1]){
        const [a,c]=local(x,z,yaw,u,0)
        this.seat(a,h,c,yaw)
      }
    }
    nanoCourt(phy)
    mathEntrance(phy)
    for(const l of this.plan.layouts)if(dcPlace(l.b.ref))davisPosts(phy,l)
    davisCourt(this)
    busTerminal(this,glass)
    buses(this,glass)
    for(const s of platforms){
      station(phy,gfx,s,undefined,glass)
      this.add(s.cx,s.cz,m=>station(phy,gfx,s,m))
    }
    for(const path of this.plan.paths){
      const structure=new Batch()
      skyway(phy,path)
      skyway(phy,path,structure,glass)
      this.group.add(structure.mesh(gfx.walls))
    }
    furnish(this,glass)
    this.group.add(glass.mesh(new T.MeshPhongMaterial({color:0xa0bdc0,transparent:true,opacity:.399,specular:0xf4efe5,shininess:100,side:T.DoubleSide,depthWrite:false}),false))
    westApproach(phy)
    this.add(141,-293,m=>westApproach(phy,m,rack))
    this.add(161,-367,m=>entryCourt(phy,gfx,rack,m))
    patio(phy,undefined,this)
    for(const l of this.plan.layouts)arcadeProps(phy,l,this)
    this.add(230,-232,m=>patio(phy,m))
    pizzaPatio(this)
    // Hydrant island at the north end of the 170 University walkway.
    const [hx,hz]=west(-2.104,12.29),hy=this.plan.terrain.at(hx,hz)
    const posts=[[-1.066,.294],[.06,-.779],[1.045,.191]]
    this.add(hx,hz,m=>m.frame(hx,hy,hz,westYaw,()=>{
      const yellow=0xffc819
      m.post(0,-.194,-.05,.281,1.816,0xc3bcae,36,1.773,STONE)
      m.post(0,.058,0,.106,.199,yellow,14)
      m.post(0,.12,0,.641,.132,yellow,14)
      m.post(0,.611,0,.111,.176,yellow,14)
      m.post(0,.721,0,.082,.144,yellow,14,.042)
      m.post(0,.779,0,.084,.051,yellow,5)
      m.tube([-.246,.487,0],[.245,.487,0],.077,.077,yellow,12)
      for(const s of [-1,1])m.tube([s*.228,.487,0],[s*.271,.487,0],.084,.084,0x373332,12)
      for(const [x,z] of posts){
        m.post(x,.058,z,1.076,.1,yellow,14)
        m.post(x,1.134,z,.047,.101,yellow,14,.064)
      }
    }))
    for(const [x,z] of posts)phy.outdoor.circle(...local(hx,hz,westYaw,x,z),.11,hy,1.23)
    phy.outdoor.circle(hx,hz,.221,hy,.91)
    this.tracks=[true,false].map(s=>new Track(this.plan.data,this.plan.terrain,s))
    waterlooPark(this)
    instituteSite(this)
    for(const track of this.tracks)rails(this,track)
    this.scatter()
    this.transport()
    this.cars=populate(this)
  }
  add(x:number,z:number,draw:(m:Batch)=>void){
    const ix=Math.floor(x/56),iz=Math.floor(z/56),id=ix*256+iz
    let cell=this.cells.get(id)
    if(!cell)this.cells.set(id,cell={x:(ix+.5)*56,z:(iz+.5)*56,work:[]})
    cell.work.push(draw)
  }
  update(x:number,z:number){
    for(const cell of this.cells.values()) {
      const d=Math.hypot(x-cell.x,z-cell.z)
      if(cell.obj&&d>211){
        cell.obj.removeFromParent();cell.obj.geometry.dispose();cell.obj=undefined
      }else if(!cell.obj&&d<182){
        const mesh=new Batch()
        for(const run of cell.work)run(mesh)
        cell.obj=mesh.mesh(this.gfx.walls);this.group.add(cell.obj)
      }
    }
  }
  scatter(){
    const {plan,physics:phy}=this
    const park=plan.data.areas.find(a=>a.name==='Waterloo Park')?.p
    const items=plan.data.props.map(p=>p[0]===52.39&&p[1]===56.17?[51.63,58.54,p[2],p[3]] as Prop:p),placed=new Grid<Prop>(15)
    for(const p of items)placed.add(p,p[0],p[1],12)
    const rnd=random(5462)
    // Fill gaps in the surveyed lamp inventory along the main walks.
    for(const r of plan.data.streets)if(!r.sky&&!r.bridge&&!r.cross&&!r.outline&&['foot','bike','road'].includes(r.type)&&r.w>=3){
      for(const [a,b,len,yaw] of segments(r.p))for(let d=9;d<len-3;d+=27){
        const [x,z]=local(...a,yaw,d,(r.w/2+.96)*(rnd()>.52?1:-1))
        // There is a clear grass verge on the pond side of Ring Road.
        // The tree gap here is the view of Health Services from the path.
        if(Math.hypot(x+319.38,z+130.47)<6.1)continue
        if(lifeWalk(x,z)||r.type!=='road'&&park&&inRing(x,z,park))continue
        if((placed.at(x,z)||[]).some(e=>e[2]==='lamp'&&Math.hypot(x-e[0],z-e[1])<19))continue
        if(plan.roads.at(x,z)?.some(line=>nearLine(x,z,line.p,line.w/2+.28))||plan.at(x,z)||phy.wet(x,z)||Math.hypot(x-48,z-51)<30)continue
        const prop:Prop=[x,z,'lamp',yaw]
        items.push(prop);placed.add(prop,x,z,20)
      }
    }
    for(const [x,z,type,ang] of items){
      if(plan.data.streetPlan&&['stop','signal','bus'].includes(type))continue
      if(stationAt(x,z,3.05))continue
      if(x< -130&&x> -210&&z< -155&&z> -207){
        const [u,v]=mathLocal(x,z)
        if(u< -23&&u> -38.11&&v>29.65&&v<41.103)continue
      }
      if(z< -254&&z> -359){
        const [u,v]=dcLocal(x,z)
        if((u>43.17&&u<73||u>-26&&u<.62)&&v< -32.816&&v> -52.73&&['lamp','rack','bin'].includes(type))continue
      }
      if(type==='lamp'&&x< -513&&z< -341){
        const [u,v]=warrior.uv(x,z)
        if(Math.abs(u)<77&&v>=-58.6&&v<=47.351)continue
      }
      if(z< -380){
        const [u,v]=busway.uv(x,z)
        if(type==='bin'&&Math.hypot(u+1.55,v-16.95)<.26)continue // surveyed at the platform 4 kerb
        if(u>-25&&u<199&&v> -5&&v<25&&type!=='bin')continue
      }
      if(plan.engineering){
        const [u,v]=local(0,0,-plan.engineering.yaw,x-plan.engineering.origin[0],z-plan.engineering.origin[1])
        if(u>=-70&&u<-38.66&&v>-4&&v<=37.67||u> -8&&u<2&&v>67&&v<113)continue
      }
      if(plan.at(x,z)||plan.nearEntrance(x,z,.54)||phy.wet(x,z))continue
      const h=plan.terrain.at(x,z)
      const r=type==='lamp'?.131:type==='bin'?.297:.07
      if(type==='table-cafe'){
        phy.outdoor.box(x,z,1.487,.601,ang,h-.059,.864,false)
        for(const s of [-1,1]){
          const [u,v]=local(x,z,ang,s*.58,0)
          this.seat(u,h,v,ang-s*pi*.5)
        }
        this.add(x,z,m=>m.frame(x,h,z,ang,()=>cafeSet(m)))
        continue
      }
      if(type==='bench-compact'){
        phy.outdoor.box(x,z,.884,.506,ang,h-.063,.986)
        this.seat(x,h,z,ang)
        this.add(x,z,m=>m.frame(x,h,z,ang,()=>bench(m,true,.887)))
        continue
      }
      if(type==='bench')phy.outdoor.box(x,z,1.93,.53,ang,h-.1,.96)
      else if(type==='table')phy.outdoor.box(x,z,1.926,1.59,ang,h-.03,.85)
      else if(type==='rack')phy.outdoor.box(x,z,3.14,1.35,ang,h-.06,1.09)
      else if(type!=='shrub')phy.outdoor.circle(x,z,r,h-.35,type==='lamp'?4.25:type==='bin'?1.43:2.96)
      if(type==='bench')this.seat(x,h,z,ang)
      if(type==='lamp')this.gfx.air?.add(x,h+4.147,z,10.6,.91,true)
      if(type==='table')this.picnic(x,h,z,ang)
      const umbrella=rnd()>.6
      this.add(x,z,m=>m.frame(x,h,z,ang,()=>{
        if(type==='lamp')lamp(m)
        if(type==='bench')bench(m,Math.hypot(x-47,z-51)>22)
        if(type==='table')picnic(m,umbrella)
        if(type==='rack')rack(m,Math.floor(x*z))
        if(type==='bin')trash(m)
        if(['stop','signal','bus'].includes(type))stop(m,this.gfx,type)
        if(type==='shrub')m.post(0,-.12,0,.87,.5,0x477237,12,.74)
      }))
    }
  }
  transport(){
    const {plan,physics}=this,level=(x:number,z:number)=>plan.terrain.at(x,z)
    for(const line of plan.data.streets){
      if(line.bridge&&inParkBridge(...line.p[0]))continue
      if(line.sky&&line.name==='CPH to Lot A')continue
      if(line.bridge&&line.name==='Bistro deck')continue
      if(line.bridge&&line.name==='REV'&&line.w>2.9)continue
      if(line.type==='rail'||plan.paths.some(p=>p.line===line))continue
      if(plan.data.streetPlan&&!line.bridge&&(line.type==='road'||line.cross))continue
      if(!['road','rail','hedge','fence','retaining_wall'].includes(line.type)&&!line.cross&&!line.bridge)continue
      for(const [a,b,d,yaw] of segments(line.p)){
        if(d<.24)continue
        const retaining=line.type==='retaining_wall'
        const n=Math.ceil(d/(retaining?1.362:9))
        for(let j=0;j<n;j++){
          const len=d/n,[x,z]=local(...a,yaw,len*(j+.5),0)
          const p=(dx:number,dz:number,dy:number):V=>{
            const [u,v]=local(x,z,yaw,dx,dz)
            return [u,level(u,v)+dy,v]
          }
          const strip=(m:Batch,dz:number,w:number,dy:number,col:number,start=-len/2,end=len/2)=>{
            const count=Math.ceil((end-start)/1.15)
            for(let k=0;k<count;k++){
              const u=start+(end-start)*k/count,v=start+(end-start)*(k+1)/count
              m.quad(p(u,dz+w*.5,dy),p(v,dz+w*.5,dy),p(v,dz-w*.5,dy),p(u,dz-w*.5,dy),col)
            }
          }
          if(line.sky){
            this.add(x,z,m=>{
              const H=level(x,z)+6.74
              m.frame(x,H,z,yaw,()=>{
                for(const y of [0,3.59])m.box(0,y,0,len+.08,.39,3.82,0x747e82,STEEL)
                m.box(0,1.75,0,len+.09,3.5,3.4,0x527b8c,3)
                for(let j=0;j<Math.ceil(len/2.25);j++)for(const side of [-1,1])m.box(-len/2+j*2.25,1.74,side*1.75,.127,3.63,.21,0xa0a8a8)
              })
            })
          }else if(line.bridge){
            for(const side of [-1,1]){
              const v=side*(line.w*.5-.08)
              const s=local(x,z,yaw,-len/2,v),t=local(x,z,yaw,len/2,v)
              physics.outdoor.line(s,t,.06,level(x,z)-.22,level(x,z)+1.18)
              this.add(x,z,m=>{
                strip(m,v,.19,.117,stone)
                for(const y of [.28,.62,1.134])m.tube(p(-len/2,v,y),p(len/2,v,y),.042,.042,steel)
                for(let i=0;i<Math.ceil(len/1.54);i++)m.tube(p(-len/2+i*1.54,v,.01),p(-len/2+i*1.54,v,1.15),.051,.051,steel)
              })
            }
          }else if(line.type==='road'){
            this.add(x,z,m=>{
              if(line.w>=6.3&&len>1.5)strip(m,0,.119,.027,0xe1b445)
              for(const s of [-1,1]){
                if(line.w>10)strip(m,s*3.33,.094,.024,stone,-len/2,-len/2+len*.39)
                strip(m,s*(line.w*.5-.42),.095,.024,0xc9c6b9)
              }
            })
          }else if(line.cross){
            this.add(x,z,m=>{for(let i=0;i<len-.22;i+=.91)strip(m,0,line.w+.33,.045,0xe7e5d8,-len/2+i,-len/2+i+.38)})
          }else{
            if(plan.nearEntrance(x,z,2))continue
            const h=clamp(line.w,.52,2.24),hedge=line.type==='hedge'
            const [u,v]=local(x,z,yaw,-len/2,0),[r,s]=local(x,z,yaw,len/2,0)
            const crosses=(plan.roads.at(x,z)||[]).some(a=>nearLine(x,z,a.p,a.w*.5+1))
            if(crosses)continue
            if(retaining){
              // The survey records a barrier centreline. Sample both banks,
              // so the cap follows the high side along a changing slope.
              const left=level(...local(x,z,yaw,0,-1.153))
              const right=level(...local(x,z,yaw,0,1.153))
              const base=Math.min(left,right,level(x,z))-.303
              const top=Math.max(left,right,level(x,z))+.273
              const high=top-level(x,z)
              physics.outdoor.line([u,v],[r,s],.176,base,top+.067,high>.891)
              this.add(x,z,m=>{
                m.box(x,(base+top)*.5,z,len+.012,top-base,.327,0xb3ab9e,STONE,yaw)
                m.box(x,top+.042,z,len-.011,.084,.449,0xd3cabb,STONE,yaw)
                m.box(x,top-.024,z,len,.047,.337,0x867e72,STONE,yaw)
              })
              if(j%2===1&&high<.56&&high>.265)this.seat(x,top+.084-.446,z,yaw+(left<right?pi:0))
              continue
            }
            physics.outdoor.line([u,v],[r,s],hedge?.27:.047,level(x,z)-.8,level(x,z)+h)
            this.add(x,z,m=>{
              if(hedge){
                m.box(x,level(x,z)+h*.34,z,len+.13,h*1.33,.669,0x4f7031,BARK,yaw)
              }else{
                for(const y of [.22,h-.04])m.tube(p(-len/2,0,y),p(len/2,0,y),.034,.034,0x454d4b,5)
                for(let i=-len/2;i<len/2;i+=.28)m.tube(p(i,0,-.07),p(i,0,h),.019,.019,0x414948,4)
              }
            })
          }
        }
      }
    }
  }
}

import {approach} from './approach.ts'
import type {CampusProps} from './site.ts'
import {Batch,STEEL,STONE,type V} from './mesh.ts'
import {Track,railCrossings,wireSupports,stationAt,platforms} from './rail-line.ts'
import {insideWorld,local,clamp,lerp,nearLine,smooth,type Pt,type Ring} from './geo.ts'
import {Netting} from './park-fence.ts'

const rail=0x886650,galvanized=0xc2c9ca,iron=0x42474a,steel=0x858e91
// Keep the lower wire at pantograph height. The upper crossarm is
// higher between stations. Interpolate its height between actual masts,
// including when a span runs from an island out onto open ballast.
const contact=5.218,messenger=7.176
const armHeight=(p:Anchor)=>stationAt(p.x,p.z)?6.867:messenger
type Anchor={x:number,z:number,d:number,track:Track}
export function anchors(track:Track):Anchor[]{
  return wireSupports.map(([x,z])=>({x,z,d:track.nearest(x,z),track}))
}
function support(site:CampusProps,p:Anchor,other:Track){
  const {x,z,d,track}=p,q=track.sample(d),r=other.sample(other.nearest(x,z))
  const station=stationAt(x,z)
  const arm=armHeight(p),brace=station?5.114:5.454,cap=station?7.898:8.122
  const foot=station?station.station.deck(station.u):site.plan.terrain.at(x,z)
  const base=(q.y+r.y)*.5-.11
  const a=Math.atan2(r.x-q.x,r.z-q.z)+Math.PI
  site.physics.outdoor.circle(x,z,station?.184:.162,foot-.222,cap+.239)
  site.add(x,z,m=>m.frame(x,base,z,a,()=>{
    const y=foot-base
    // A steel I-section or a round column at the platforms, with two
    // independent cantilevers from the same support.
    if(station){
      m.post(0,y-.062,0,cap-y+.06,.18,0x919ba1,16,.141,STEEL)
      m.post(0,y-.01,0,.034,.19,galvanized,16,.189,STEEL)
      m.post(0,cap-.017,0,.026,.165,steel,16,.165,STEEL)
    }else{
      m.post(0,y-.18,0,.363,.378,0xb9b5a8,12,.369,STONE)
      m.box(0,y+.205,0,.457,.058,.479,iron,STEEL)
      const mid=(cap+y+.21)*.5
      m.box(0,mid,0,.033,cap-y-.21,.307,0x68747c,STEEL)
      for(const k of [-1,1])m.box(0,mid,k*.149,.285,cap-y-.21,.027,steel,STEEL)
      m.box(0,cap,0,.293,.038,.343,steel,STEEL)
    }
    for(const h of [brace,arm])m.box(0,h,0,.318,.098,.356,0x99a2a5,STEEL)
    for(const k of [-1,1]){
      const which=k>0?q:r,v=k*Math.hypot(which.x-x,which.z-z),dy=which.y-.11-base
      const point=(h:number,t:number):V=>[0,h+dy,t]
      const end=v+k*.175
      m.tube(point(arm,.17*k),point(arm,end),.039,.034,steel,7,STEEL)
      m.tube(point(brace,.17*k),point(arm,v-k*.18),.043,.034,steel,7,STEEL)
      m.tube(point(contact+.113,v*.447),point(contact,end),.026,.019,iron,6)
      m.tube(point(contact+.109,v*.447),point(arm,v*.841),.015,.014,iron,5)
      m.tube(point(contact,v),point(arm,v),.009,.009,iron,4)
      m.post(0,arm-.063+dy,v,.143,.049,iron,6)
      for(let j=0;j<6;j++){
        const t=k*(.462+j*.054)
        m.tube(point(arm,t),point(arm,t+.029*k),.071,.073,iron,6)
      }
      if(!station)for(const s of [-1,1])m.post(s*.17,y+.216,k*.18,.077,.025,galvanized,6)
    }
  }),'rail')
}
type Owns=(x:number,z:number)=>boolean
// The street-running part of the route has its own side supports after
// the tracks separate. A mast can be on the other side of a page edge.
const southPoles:Ring=[[1346.84,641.22],[1358.44,642.41],[1369.37,652.64],[1387.78,684.19],
  [1402.3,708.64],[1418.35,736.1],[1432.64,760.21],[1445.71,782.38]]
const northPoles:Ring=[[1334.77,614.93],[1359.89,619.28],[1383.47,631.41],[1419.24,643.31],[1448.4,651.41],[1479.88,651.75]]
function wires(site:CampusProps,track:Track,other:Track,owns:Owns){
  const poles=anchors(track)
  if(track.south)for(const pole of poles)if(owns(pole.x,pole.z))support(site,pole,other)
  for(const [x,z] of track.south?southPoles:northPoles){
    const d=track.nearest(x,z)
    poles.push({x,z,d,track})
    if(!owns(x,z))continue
    const q=track.sample(d),y=site.plan.terrain.at(x,z),axis=Math.atan2(q.x-x,q.z-z)
    const arm=Math.hypot(x-q.x,z-q.z)
    site.physics.outdoor.circle(x,z,.142,y-.218,7.463)
    site.add(x,z,m=>m.frame(x,q.y-.11,z,axis,()=>{
      const lo=y-q.y+.11
      m.post(0,lo-.158,0,7.518-lo,.151,steel,10,.107,STEEL)
      m.post(0,lo-.246,0,.477,.258,0xb0aba1,10,.245,STONE)
      m.tube([0,7.15,0],[0,messenger,arm],.031,.031,iron,6)
      m.tube([0,messenger,0],[0,messenger,arm+.17],.044,.031,steel,6)
      m.tube([0,4.925,0],[0,messenger,arm*.893],.039,.03,steel,6)
      m.tube([0,contact+.236,.146],[0,contact,arm],.017,.015,iron,6)
      m.post(0,contact,arm,messenger-contact,.014,iron,5)
    }),'rail')
  }
  for(let i=1;i<poles.length;i++){
    const a=poles[i-1].d,b=poles[i].d,len=b-a
    const count=Math.max(4,Math.ceil(len/6.9)),left=armHeight(poles[i-1]),right=armHeight(poles[i])
    // The lower contact wire sits on the pantograph. Only the suspended
    // upper wire sags between supports; each dropper meets both wires.
    const sample=(j:number)=>{
      const f=j/count,q=track.sample(lerp(a,b,f))
      const h=q.y-.11,sag=4*f*(1-f)*.691*(len/64)**2
      return {below:[q.x,h+contact,q.z] as V,above:[q.x,h+lerp(left,right,f)-sag,q.z] as V}
    }
    for(let j=0;j<count;j++){
      const u=sample(j),v=sample(j+1)
      if(!owns(u.below[0],u.below[2]))continue
      site.add(u.below[0],u.below[2],m=>{
        m.tube(u.below,v.below,.017,.017,0x332d29,5,0,false)
        m.tube(u.above,v.above,.014,.014,iron,5,0,false)
        if(j)m.tube(u.below,u.above,.008,.008,iron,4,0,false)
      },'rail')
    }
  }
}
function railFence(site:CampusProps,track:Track,owns:Owns){
  const cuts=railCrossings(track),net=new Netting()
  let path:Ring=[]
  const flush=()=>{
    if(path.length>1&&owns(...path[0]))net.run(site,path,1.289,0x28302d,3.274)
    path=[]
  }
  const [start,end]=[wireSupports[0],wireSupports.at(-1)!].map(p=>track.nearest(...p))
  const edge=track.south?1:-1
  for(let d=start;d<=end;d+=3.06){
    const q=track.sample(d)
    const dist=cuts.find(c=>Math.abs(c.d-d)<c.width*.5+1.9)
    if(dist){flush();continue}
    const island=platformTrack(q.x,q.z)
    const walk=island?.s===platforms[0]&&!track.south?smooth(island.s.half+7,island.s.half-4,Math.abs(island.u)):0
    const v=track.south?3.501:lerp(3.609,2.638,walk)
    const p=local(q.x,q.z,q.a,0,v*edge)
    const conflict=site.plan.roads.at(...p)?.some(l=>l.type!=='rail'&&!l.sky&&nearLine(...p,l.p,l.w*.5+.299))
    if(conflict||site.plan.at(...p)){flush();continue}
    path.push(p)
    if(path.length===9){flush();path.push(p)}
  }
  flush()
  net.finish(site)
}
function platformTrack(x:number,z:number){
  for(const s of platforms){
    if(Math.hypot(x-s.cx,z-s.cz)>62)continue
    const [u,v]=s.uv(x,z)
    if(Math.abs(v)<9)return {s,u,v}
  }
}
export function rails(site:CampusProps,track:Track,page?:Pt){
  const owns:Owns=page?(x,z)=>x>=page[0]&&x<page[0]+256&&z>=page[1]&&z<page[1]+256:()=>true
  // Wires start on the centreline and fence paths start at most 3.609 m
  // away. Avoid scanning the entire route for each distant streaming page.
  const section=page?track.section(page[0]-4,page[1]-4,256+8):track
  const other=site.tracks.find(t=>t!==track)!
  if(!section){
    const onPage=([x,z]:Pt)=>owns(x,z)
    if((track.south&&wireSupports.some(onPage))||(track.south?southPoles:northPoles).some(onPage))
      wires(site,track,other,owns)
    return
  }
  // The gates reserve more space than the cast walkway. Intersect its
  // two edges with the actual track chords without moving signal limits.
  const eng=site.plan.engineering
  const cuts=railCrossings(track).map(c=>{
    const slab=c.stairs&&eng?{...eng,center:approach.center,half:approach.half}:
      c.name==='Engineer Crossing'?{origin:[c.x,c.z],yaw:-.90,center:0,half:c.width/2}:undefined
    if(!slab)return {...c,lo:c.d-c.width/2,hi:c.d+c.width/2}
    const edge=(sign:number)=>{
      const target=slab.center+sign*slab.half
      let d=c.d+sign*c.width/2
      for(let i=0;i<3;i++){
        const q=track.sample(d)
        const u=local(0,0,-slab.yaw,q.x-slab.origin[0],q.z-slab.origin[1])[0]
        d+=(target-u)/Math.cos(q.a-slab.yaw)
      }
      return d
    }
    return {...c,lo:edge(-1),hi:edge(1)}
  })
  const plaza=cuts.find(c=>c.name==='Transit Plaza')!
  const walk=cuts.find(c=>c.stairs)
  const nextWalk=cuts.find(c=>c.name==='Engineer Crossing')
  const outward=track.south?1:-1
  wires(site,track,other,owns)
  railFence(site,track,owns)
  // Clip individual ties, the concrete panels and both sets of flangeways at
  // the *edges* of crossings, including pedestrian-only crossings.
  function* sleepers(d:number,len:number,start:boolean,end:boolean,skew:number){
    const pitch=.661
    if(!start&&!end){
      for(let u=Math.ceil(d/pitch)*pitch-d;u<len;u+=pitch)yield u
      return
    }
    // Fit the final bay to the oblique joint. Allow for the far corner
    // of a 222 mm by 2547 mm tie plus 50 mm of exposed stone.
    const inset=.111+1.2735*Math.abs(skew)+.05
    const first=start?inset:Math.ceil(d/pitch)*pitch-d-pitch
    const last=end?len-inset:Math.ceil((d+len)/pitch)*pitch-d
    const n=Math.max(1,Math.round((last-first)/pitch))
    for(let i=start?0:1;i<=(end?n:n-1);i++)yield lerp(first,last,i/n)
  }
  const breaks=[...section.metres]
  const low=breaks[0],high=breaks[breaks.length-1]
  for(const c of cuts)for(const d of [c.lo,c.hi])if(!page||d>=low&&d<=high)breaks.push(d)
  breaks.sort((a,b)=>a-b)
  for(let i=1;i<breaks.length;i++){
    const d=breaks[i-1],len=breaks[i]-d
    if(len<.007)continue
    const {x,z,a}=section.sample(d+len/2)
    if(!owns(x,z))continue
    if(!insideWorld(x,z,-171))continue
    const start=section.sample(d),end=section.sample(d+len)
    const crossing=cuts.find(c=>d+len/2>c.lo&&d+len/2<c.hi)
    const island=platformTrack(x,z)
    const platform=island&&Math.abs(island.u)<island.s.half+1
    // Measure each shared section once at the joint, not at the middle
    // of either adjoining chord. The centre path ends before the island.
    const centre=(q:typeof start)=>{
      const r=other.sample(other.nearest(q.x,q.z))
      return Math.hypot(q.x-r.x,q.z-r.z)/2
    }
    const corridor=walk&&nextWalk&&d>track.stations[0]&&d<nextWalk.hi+30&&!platform
    const inner=(q:typeof start,offset:number)=>{
      // Gravel meets at the centre on the north side. On the south
      // the shoulders frame the 3.6 m paved approach to the island.
      if(offset>0&&offset<31)return -outward*(Math.min(centre(q),2.973+.75*smooth(31,24,offset))+.037)
      if(offset<0&&offset> -20&&!platform)return -outward*1.83
      return -outward*(platform?1.6:(corridor?centre(q):Math.min(2.973,centre(q)))+.037)
    }
    const mid0=inner(start,plaza.d-d),mid1=inner(end,plaza.d-breaks[i])
    const flush=(at:number)=>smooth(17,10,Math.abs(at-plaza.d))
    const nearNext=nextWalk&&Math.abs(d+len/2-nextWalk.d)<12
    const skew=nearNext?Math.tan(a+.90):eng&&walk?Math.tan(a-eng.yaw):0
    const joint=(u:number)=>[walk,nextWalk].some(c=>c&&(u===c.lo||u===c.hi))
    const atStart=joint(d),atEnd=joint(breaks[i])
    // Bisect every bend. Keep the joint height fixed across the profile.
    const from=atStart?skew:Math.tan((a-start.a)/2)
    const to=atEnd?skew:Math.tan((a-track.sample(breaks[i]+.001).a)/2)
    const service=platform&&island.s===platforms[0]&&!track.south
    const side=outward*(service?2.75:2.82),mid=mid0
    const paved=crossing||track.south&&x>1362
    site.add(x,z,m=>{
      const vertex=(u:number,v:number,h:number):V=>{
        if(u<=0||u>=len){
          const q=u<=0?start:end
          const [cx,cz]=local(q.x,q.z,a,-(u<=0?from:to)*v,v)
          return [cx,q.y+h-.11,cz]
        }
        const [cx,cz]=local(start.x,start.z,a,u,v)
        return [cx,lerp(start.y,end.y,u/len)+h-.11,cz]
      }
      const strip=(v:number,w:number,h:number,col:number,kind=0)=>{
        m.quad(vertex(-.01,v+w*.5,h),vertex(len+.01,v+w*.5,h),vertex(len+.01,v-w*.5,h),vertex(-.01,v-w*.5,h),col,kind)
      }
      if(!paved){
        // Gravel shoulder across the whole right of way, not a separate lawn
        // between the sleepers of the two tracks.
        const left=Math.min(side,mid),right=Math.max(side,mid)
        // At the flush crossing the bed is within centimetres of
        // grade. Sample inside each chord so turf cannot pierce a tie bay.
        const fine=Math.abs(d+len/2-plaza.d)<21
        const shoulder=(u:number,v:number):V=>{
          const t=clamp(u/len,0,1),inner=v*mid>0
          const p=vertex(u,inner?lerp(mid0,mid1,t)*v/mid:v,.026)
          p[1]=Math.max(p[1],site.plan.terrain.at(p[0],p[2])+.019-.010*flush(d+t*len))
          if(v===mid&&!platform)p[1]+=.004*outward
          return p
        }
        const rows=fine?Math.ceil(len/.45):1,cols=fine?8:1
        for(const [u,v] of [[left,0],[0,right]])for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
          const a=j?len*j/rows:-.018,b=j+1===rows?len+.018:len*(j+1)/rows
          const l=lerp(u,v,k/cols),r=lerp(u,v,(k+1)/cols)
          m.quad(shoulder(a,r),shoulder(b,r),shoulder(b,l),shoulder(a,l),0x777977,46)
        }
        if(corridor&&track.south&&d<nextWalk.lo&&d>track.stations[0]+65){
          // Pale aggregate is inferred from the aerial. Follow the middle
          // of the reservation and stop at each skew concrete joint.
          const edge=(u:number,k:number):V=>{
            const v=(u===0?mid0:mid1)+.037+k*.75
            const p=vertex(u,v,.051)
            p[1]=Math.max(p[1],site.plan.terrain.at(p[0],p[2])+.042)
            return p
          }
          m.quad(edge(0,1),edge(len,1),edge(len,-1),edge(0,-1),0xbeb7a4,46,[d,0,d+len,1.5])
        }
        if(platform){
          // Raised rubber boarding panels cover the gauge and the side
          // beside the island. Leave the outer ballast and slots at the
          // running rails visible. Carry texture phase through each chord.
          const pad=(v:number,w:number,col:number)=>{
            const a=v+w*.5,b=v-w*.5
            m.quad(vertex(-.003,a,.104),vertex(len+.003,a,.104),
              vertex(len+.003,b,.104),vertex(-.003,b,.104),col,45,[d,a,d+len,b])
          }
          pad(0,1.328,0x343435)
          pad(-outward*1.164,.641,0x3e4143)
          strip(0,.019,.109,0x1a1b1b)
          for(let u=Math.ceil(d/1.215)*1.215-d;u<len;u+=1.215){
            const [cx,y,cz]=vertex(u,-outward*.386,.11)
            m.box(cx,y,cz,.018,.005,2.206,0x1f2020,0,a)
          }
          if(service){
            // On the east side of the Waterloo platform the maintenance
            // walk is a separate metal grate. It stops at the crossings.
            strip(-2.043,.993,.137,0x737d82,45)
            for(const v of [-1.556,-2.513])strip(v,.043,.145,0x939c9e,STEEL)
            for(let u=Math.ceil(d/.972)*.972-d;u<len;u+=.972){
              const [cx,y,cz]=vertex(u,-2.05,.069)
              m.box(cx,y,cz,.04,.154,1.023,iron,STEEL,a)
            }
          }
        }else for(const u of sleepers(d,len,!!atStart,!!atEnd,skew)){
          // At a flush crossing the ballast rises with the roadbed.
          // Expose the tie tops without burying the rail heads.
          const [cx,y,cz]=vertex(u,0,0)
          const lift=Math.max(0,Math.min(.041,site.plan.terrain.at(cx,cz)-y-.043))
          m.box(cx,y+.03+lift+.01*flush(d+u),cz,.222,.085,2.547,0xb9afa0,STONE,a)
          for(const s of [-1,1]){
            const [px,,pz]=vertex(u,s*.739,0)
            m.box(px,y+.077+lift,pz,.206,.033,.318,iron,0,a)
          }
        }
      }else if(crossing?.stairs){
        // Channels follow both bends and terminate flush with the slab.
        for(const s of [-1,1])strip(s*.751,.262,.126,0x393734)
      }else{
        const slab=crossing?.road||!crossing?0x82817a:0xb3b0a5
        // Leave the surveyed painted arrows and pedestrian stripes of
        // Caroline and Erb visible between the embedded running rails.
        if(crossing?.name==='Transit Plaza'){
          // Spring 2026 aerial: the red finish stops short of the slab edges.
          const red=3.1,edge=(3.74-red)/2
          strip(0,red,.106,0xc36a5c,171)
          for(const s of [-1,1])strip(s*(red+edge)/2,edge,.106,slab,171)
        }else if(crossing&&!crossing.signals){
          // Close the exposed concrete edge down to the lower ballast.
          if(crossing===nextWalk){
            for(const [u,v] of [[0,mid0],[len,mid1]]){
              if(!joint(u===0?d:breaks[i]))continue
              const a=u===0?Math.max(side,v):Math.min(side,v)
              const b=u===0?Math.min(side,v):Math.max(side,v)
              m.quad(vertex(u,a,.106),vertex(u,b,.106),vertex(u,b,-.06),vertex(u,a,-.06),0x918d83,43)
            }
          }
          m.quad(vertex(0,Math.max(side,mid0),.106),vertex(len,Math.max(side,mid1),.106),
            vertex(len,Math.min(side,mid1),.106),vertex(0,Math.min(side,mid0),.106),slab,43)
        }
        for(const s of [-1,1])strip(s*.748,.212,.119,0x322f2c)
      }
      const bar=(v:number,shift0=0,shift1=0)=>{
        const part=(w:number,h:number)=>m.quad(
          vertex(0,v+shift0+w*.5,h),vertex(len,v+shift1+w*.5,h),
          vertex(len,v+shift1-w*.5,h),vertex(0,v+shift0-w*.5,h),h>.1?galvanized:rail,h>.1?STEEL:0)
        if(!paved&&!platform){
          part(.149,.085)
          for(const k of [-1,1]){
            const t=v+k*.032
            const p=(right:boolean,h:number)=>vertex(right?len:0,t+(right?shift1:shift0),h)
            m.quad(p(k<0,.062),p(k>0,.062),p(k>0,.134),p(k<0,.134),rail)
          }
        }
        if(platform){
          const a=v+shift0,b=v+shift1
          m.quad(vertex(0,a+.086,.113),vertex(len,b+.086,.113),
            vertex(len,b-.086,.113),vertex(0,a-.086,.113),0x272424)
          m.quad(vertex(0,a+.034,.136),vertex(len,b+.034,.136),
            vertex(len,b-.034,.136),vertex(0,a-.034,.136),0x939291,STEEL)
        }else part(.073,.136)
      }
      // The offset freight alignment has two rails. Both converge on the
      // southbound track beyond the ends of the island.
      for(const sign of [-1,1]){
        const v=sign*.751
        bar(v)
        if(island&&track.south){
          const shift=(u:number)=>.386*smooth(island.s.half+11,island.s.half-1,Math.abs(u))
          const a=shift(island.u-len/2),b=shift(island.u+len/2)
          if(a>.025||b>.025)bar(v,Math.max(.052,a),Math.max(.052,b))
        }
      }
    },'rail')
  }
}

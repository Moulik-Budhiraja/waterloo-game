import type {CampusProps} from './site.ts'
import {Batch,STEEL,STONE,ROOF,type V} from './mesh.ts'
import {Track,railCrossings,wireSupports,stationAt,platforms} from './rail-line.ts'
import {insideWorld,local,clamp,lerp,nearLine,smooth,type Pt,type Ring} from './geo.ts'
import {Netting} from './park-fence.ts'

const rail=0x886650,galvanized=0xc2c9ca,iron=0x42474a,steel=0x858e91
const contact=5.218,messenger=6.442
type Anchor={x:number,z:number,d:number,track:Track}
export function anchors(track:Track):Anchor[]{
  return wireSupports.map(([x,z])=>({x,z,d:track.nearest(x,z),track}))
}
function support(site:CampusProps,p:Anchor,other:Track){
  const {x,z,d,track}=p,q=track.sample(d),r=other.sample(other.nearest(x,z))
  const station=stationAt(x,z)
  const foot=station?station.station.deck(station.u):site.plan.terrain.at(x,z)
  const base=(q.y+r.y)*.5-.11
  const a=Math.atan2(r.x-q.x,r.z-q.z)+Math.PI
  site.physics.outdoor.circle(x,z,.162,foot-.222,7.48)
  site.add(x,z,m=>m.frame(x,base,z,a,()=>{
    const y=foot-base
    m.post(0,y-.18,0,.363,.378,0xb9b5a8,12,.369,STONE)
    m.box(0,y+.205,0,.457,.058,.479,iron,STEEL)
    // A steel I-section or a round column at the platforms, with two
    // independent cantilevers from the same support.
    if(station)m.post(0,y+.225,0,7.13-y,.159,0x919ba1,12,.144,STEEL)
    else{
      m.box(0,3.773+y*.5,0,.033,7.126-y,.307,0x68747c,STEEL)
      for(const k of [-1,1])m.box(0,3.773+y*.5,k*.149,.285,7.126-y,.027,steel,STEEL)
    }
    m.box(0,7.33,0,.293,.038,.343,steel,STEEL)
    for(const h of [y+.71,4.754,6.47])m.box(0,h,0,.354,.128,.392,0x99a2a5,STEEL)
    for(const k of [-1,1]){
      const which=k>0?q:r,v=k*Math.hypot(which.x-x,which.z-z),dy=which.y-.11-base
      const point=(h:number,t:number):V=>[0,h+dy,t]
      const end=v+k*.175
      m.tube(point(messenger,.17*k),point(messenger,end),.039,.034,steel,7,STEEL)
      m.tube(point(4.765,.17*k),point(messenger,v-k*.18),.043,.034,steel,7,STEEL)
      m.tube(point(contact+.113,v*.447),point(contact,end),.026,.019,iron,6)
      m.tube(point(contact+.109,v*.447),point(messenger,v*.841),.015,.014,iron,5)
      m.tube(point(contact,v),point(messenger,v),.009,.009,iron,4)
      m.post(0,messenger-.063+dy,v,.143,.049,iron,6)
      for(let j=0;j<6;j++){
        const t=k*(.462+j*.054)
        m.tube(point(messenger,t),point(messenger,t+.029*k),.071,.073,iron,6)
      }
      for(const s of [-1,1])m.post(s*.17,y+.216,k*.18,.077,.025,galvanized,6)
    }
  }))
}
function wires(site:CampusProps,track:Track,other:Track){
  const poles=anchors(track)
  if(track.south)for(const pole of poles)support(site,pole,other)
  // The final part of the route is integrated into the street. Side
  // supports follow the two swept curves after the tracks separate.
  for(const [x,z] of track.south?[[1346.84,641.22],[1358.44,642.41],[1369.37,652.64],[1387.78,684.19],
    [1402.3,708.64],[1418.35,736.1],[1432.64,760.21],[1445.71,782.38]]:
    [[1334.77,614.93],[1359.89,619.28],[1383.47,631.41],[1419.24,643.31],[1448.4,651.41],[1479.88,651.75]]){
    const d=track.nearest(x,z),q=track.sample(d),y=site.plan.terrain.at(x,z),axis=Math.atan2(q.x-x,q.z-z)
    const arm=Math.hypot(x-q.x,z-q.z)
    poles.push({x,z,d,track})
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
    }))
  }
  for(let i=1;i<poles.length;i++){
    const a=poles[i-1].d,b=poles[i].d,len=b-a
    const count=Math.max(4,Math.ceil(len/6.9))
    // The lower contact wire sits on the pantograph. Only the suspended
    // upper wire sags between supports; each dropper meets both wires.
    const sample=(j:number)=>{
      const f=j/count,q=track.sample(lerp(a,b,f))
      const h=q.y-.11,sag=4*f*(1-f)*.691*(len/64)**2
      return {below:[q.x,h+contact,q.z] as V,above:[q.x,h+messenger-sag,q.z] as V}
    }
    for(let j=0;j<count;j++){
      const u=sample(j),v=sample(j+1)
      site.add(u.below[0],u.below[2],m=>{
        m.tube(u.below,v.below,.017,.017,0x332d29,5,0,false)
        m.tube(u.above,v.above,.014,.014,iron,5,0,false)
        if(j)m.tube(u.below,u.above,.008,.008,iron,4,0,false)
      })
    }
  }
}
function railFence(site:CampusProps,track:Track){
  const cuts=railCrossings(track),net=new Netting()
  let path:Ring=[]
  const flush=()=>{
    if(path.length>1)net.run(site,path,1.289,0x28302d,3.274)
    path=[]
  }
  const [start,end]=[wireSupports[0],wireSupports.at(-1)!].map(p=>track.nearest(...p))
  const edge=track.south?1:-1
  for(let d=start;d<=end;d+=3.06){
    const q=track.sample(d)
    const dist=cuts.find(c=>Math.abs(c.d-d)<c.width*.5+1.9)
    if(dist){flush();continue}
    const v=track.south?3.501:3.609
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
export function rails(site:CampusProps,track:Track){
  const other=site.tracks.find(t=>t!==track)!
  const cuts=railCrossings(track)
  const outward=track.south?1:-1
  wires(site,track,other)
  railFence(site,track)
  // Clip individual ties, the concrete panels and both sets of flangeways at
  // the *edges* of crossings, including pedestrian-only crossings.
  const breaks=[...track.metres]
  for(const c of cuts)for(const s of [-1,1])breaks.push(c.d+c.width*.5*s)
  breaks.sort((a,b)=>a-b)
  for(let i=1;i<breaks.length;i++){
    const d=breaks[i-1],len=breaks[i]-d
    if(len<.007)continue
    const {x,z,a}=track.sample(d+len/2)
    if(!insideWorld(x,z,-171))continue
    const start=track.sample(d),end=track.sample(d+len)
    const crossing=cuts.find(c=>Math.abs(c.d-d-len/2)<c.width*.5)
    const island=platformTrack(x,z)
    const platform=island&&Math.abs(island.u)<island.s.half+1
    const peer=other.sample(other.nearest(x,z))
    const gap=Math.min(2.973,Math.hypot(peer.x-x,peer.z-z)*.5)
    const side=outward*(platform?1.91:2.82),mid=-outward*(platform?1.6:gap+.037)
    const paved=crossing||track.south&&x>1362
    site.add(x,z,m=>{
      const vertex=(u:number,v:number,h:number):V=>{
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
        const shoulder=(u:number,v:number):V=>{
          const p=vertex(u,v,.026)
          p[1]=Math.max(p[1],site.plan.terrain.at(p[0],p[2])+.019)
          if(v===mid&&!platform)p[1]+=.004*outward
          return p
        }
        for(const [u,v] of [[left,0],[0,right]])
          m.quad(shoulder(-.018,v),shoulder(len+.018,v),shoulder(len+.018,u),shoulder(-.018,u),0x777977,46)
        if(platform)strip(0,2.785,.096,0x34373a,ROOF)
        else for(let u=Math.ceil(d/.661)*.661-d;u<len;u+=.661){
          const [cx,y,cz]=vertex(u,0,0)
          m.box(cx,y+.03,cz,.222,.085,2.547,0xb9afa0,STONE,a)
          for(const s of [-1,1]){
            const [px,,pz]=vertex(u,s*.739,0)
            m.box(px,y+.077,pz,.206,.033,.318,iron,0,a)
          }
        }
      }else if(!crossing?.stairs){
        const slab=crossing?.name==='Transit Plaza'?0xc36a5c:crossing?.road||!crossing?0x82817a:0xb3b0a5
        // Leave the surveyed painted arrows and pedestrian stripes of
        // Caroline and Erb visible between the embedded running rails.
        if(crossing&&!crossing.signals)strip((side+mid)*.5,Math.abs(side-mid),.106,slab,43)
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
        part(.073,.136)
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
    })
  }
}

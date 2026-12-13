import {mkvCentre,mkvEast as e,mkvNorth as n,mkvWorld,mkvOrigin,mkvYaw,landing} from './city-mkv-plan.ts'
import {local} from './geo.ts'
import {BRICK,STEEL,STONE,type Batch} from './mesh.ts'
import type {CampusProps} from './site.ts'

const slab=0xbdb5a9,aluminum=0x999d9f,rust=0x985238,ink=0x22252b,gold=0xf1bc2a

// In the stair frame x increases uphill. The landing between flights
// connects to a separate pedestrian path at the east door.
function flight(m:Batch,s:typeof e|typeof n,left:number,right:number,end:number,counts:number[]){
  const width=right-left,center=(right+left)*.5
  for(const [a,b,count] of [[s.first,s.pause,counts[0]],[s.pause,s.resume,1],[s.resume,s.end,counts[1]],[s.end,end,1]]){
    const d=(b-a)/count
    for(let i=0;i<count;i++){
      const x=a+d*(i+.5),y=landing(x,s)
      m.box(x,y-.329,center,d+.006,.658,width,slab,STONE)
      if(count>1)m.box(x-d*.415,y+.006,center,.042,.013,width-.052,0x858481,STEEL)
    }
  }
}
function handrail(m:Batch,s:typeof e|typeof n,z:number,from:number,to:number){
  for(const [u,v] of [[from,s.first],[s.first,s.pause],[s.pause,s.resume],[s.resume,s.end],[s.end,to]]){
    const a=Math.max(u,from),b=Math.min(v,to)
    if(b-a<.013)continue
    const n=Math.ceil((b-a)/1.524)
    for(let i=0;i<=n;i++){
      if(i===0&&a!==from)continue
      const x=a+(b-a)*i/n,y=landing(x,s)
      m.post(x,y-.174,z,1.166,.025,aluminum,8,.025,STEEL)
      m.post(x,y+.048,z,.093,.048,0x787f83,8,.045,STEEL)
    }
    for(const y of [.391,.992])m.tube([a,landing(a,s)+y,z],[b,landing(b,s)+y,z],.028,.028,aluminum,8,STEEL)
  }
}

function furniture(m:Batch,site:CampusProps){
  // The wayfinding blade sits at the brick parapet, facing arriving
  // pedestrians on the raised pavement.
  m.frame(71.23,e.top,4.289,Math.PI*.5,()=>{
    m.box(0,1.071,0,.619,2.207,.154,ink,STEEL)
    for(let j=0;j<3;j++)for(let i=0;i<8;i++)m.box((i-3.5)*.067,2.022+j*.056,.081,.059,.047,.016,gold)
    site.gfx.poster.sign(m,'MKV',0,1.778,.081,.536,.179,0,ink,gold)
    for(const [i,line] of ['William','Lyon','Mackenzie','King','Village'].entries())
      site.gfx.poster.sign(m,line,0,1.429-i*.137,.081,.527,.121,0,ink,0xebebe4)
  })
  for(let i=0;i<8;i++){
    const x=53.36+i*.971,z=-1.396
    for(const k of [-1,1]){
      m.post(x,e.low,z+k*.283,.709,.027,aluminum,8,.027,STEEL)
      m.tube([x,e.low+.709,z+k*.283],[x,e.low+.844,z+k*.17],.027,.027,aluminum,8,STEEL)
    }
    m.tube([x,e.low+.844,z-.17],[x,e.low+.844,z+.17],.027,.027,aluminum,8,STEEL)
  }
  for(let j=0;j<3;j++){
    const z=1.961+j*.61
    m.box(52.011,e.low+.43,z,.629,.861,.562,0x333d42,STEEL)
    m.box(52.011,e.low+.865,z,.688,.126,.606,ink)
    m.face(52.334,e.low+.438,z,.416,.419,[0x405672,0x407461,0x858380][j],0,Math.PI*.5)
  }
}

export function mkvSite(site:CampusProps){
  const room=site.plan.layouts.find(l=>l.b.id===mkvCentre&&l.b.visit)
  if(!room)return
  const grid=site.physics.outdoor
  const rail=(x:number,z:number,u:number,v:number,r=.074)=>grid.line(mkvWorld(x,z),mkvWorld(u,v),r,4.326,9.637)
  for(const d of room.doors){
    if(d.edge===50)continue
    const size=d.edge===43?4.854:d.w+.713
    for(const k of [-1,1]){
      const p=local(d.x,d.z,d.yaw,k*(size/2-.358),d.edge===43?1.964:1.686)
      grid.circle(...p,.111,4.644,4.156)
    }
  }
  for(const [x,z,u,v,r] of [[49.479,e.left,65.031,e.left,.153],[67.922,e.left,71.231,e.left,.139],
    [48.283,-5.502,67.795,-5.502,.17],[61.563,e.centre,71.323,e.centre,.058],
    [62.128,e.right,72.149,e.right,.23],[67.556,-5.537,67.556,e.left,.18],
    [53.351,-1.39,60.154,-1.39,.235],[52.012,1.723,52.012,3.416,.361]])rail(x,z,u,v,r)
  grid.circle(...mkvWorld(71.23,4.289),.283,7.281,2.716)
  site.add(...mkvWorld(61.23,.91),m=>m.frame(mkvOrigin[0],0,mkvOrigin[1],mkvYaw,()=>{
    flight(m,e,e.left,e.right,72.154,[8,8])
    m.box((49+e.first)*.5,e.low-.333,(e.right+e.left)*.5,e.first-48.99,.666,e.right-e.left,slab,STONE)
    m.box(58.044,e.mid-.721,(-5.501+e.left)*.5,19.461,1.442,e.left+5.501,slab,STONE)
    m.box(58.048,6.59,-5.548,19.711,3.679,.328,0x96938a,STONE)
    m.box(58.048,8.427,-5.548,19.761,.083,.446,slab,STONE)
    m.box(67.598,6.433,-3.697,.338,3.375,3.787,0x99948b,STONE)
    for(const [x,w,h] of [[57.36,15.266,6.552],[69.632,3.394,8.48]]){
      m.box(x,(h+4.96)*.5,e.left,w,h-4.96,.282,slab,STONE)
      m.box(x,h,e.left,w+.025,.133,.379,0xd4c6af,STONE)
    }
    for(const [x,w,h] of [[63.611,3.047,7.434],[68.676,7.082,8.701]]){
      m.box(x,(h+4.792)*.5,e.right,w,h-4.792,.362,rust,BRICK)
      m.box(x,h,e.right,w+.05,.134,.427,0xd1bea8,STONE)
    }
    handrail(m,e,e.centre,61.563,71.323)
    handrail(m,e,e.left+.152,61.689,65.031)
    handrail(m,e,e.left+.152,67.922,71.231)
    handrail(m,e,e.right-.227,61.689,71.231)
    furniture(m,site)
  }))
  for(const k of [-1,1])rail(n.x+k*n.half,-2.947,n.x+k*n.half,-11.021,.159)
  const [northX,northZ]=mkvWorld(n.x,0)
  site.add(...mkvWorld(n.x,-7),m=>m.frame(northX,0,northZ,mkvYaw+Math.PI*.5,()=>{
    flight(m,n,-n.half,n.half,12.036,[8,10])
    m.box(3.917,n.low-.22,0,2.215,.44,n.half*2,slab,STONE)
    for(const k of [-1,1]){
      const z=k*n.half
      m.box(6.739,6.603,z,.4+7.448,4.146,.282,0x918d81,STONE)
      m.box(6.739,8.703,z,7.913,.117,.362,slab,STONE)
      handrail(m,n,z-.178*k,4.569,11.039)
    }
  }))
}

import type {Room} from './room.ts'
import {local,distSq,type Pt} from './geo.ts'
import {half,ink,ivory,pi,book} from './furniture.ts'
import {CARPET,WOOD,STEEL} from './mesh.ts'

// Fit a modest work area within a numbered suite. Recheck every candidate
// against the final room, since a core or vestibule can occupy a part of
// the rectangle from the plans. Keep every possible line between doors.
export function workAreas(r:Room,skip:(id:string,x:number,z:number)=>boolean=()=>false){
  const code=r.l.b.ref,items=r.plan.data.assembly?.[code+'-'+r.level]
  if(!items?.[7])return
  const doors=items[1]
  for(const [name,x0,z0,x1,z1,...markers] of items[7]){
    const x=(x0+x1)/200,z=(z0+z1)/200,w=(x1-x0)/100,d=(z1-z0)/100
    // A number on a plan can identify a stair enclosure. An otherwise
    // valid desk on its landing would lay carpet across the floor opening.
    if(skip(name,x,z)||w*d>60||w*d<5.41||!r.fits(x,z,w,d,0,-.057,false))continue
    if(r.stairs.some(s=>{
      const a=r.toRoom(s.bottom),b=r.toRoom(s.top)
      return Math.abs((a[0]+b[0])*.5-x)<w/2&&Math.abs((a[1]+b[1])*.5-z)<d/2
    }))continue
    const ports:Pt[]=[]
    for(let i=0;i<markers.length;i+=2){
      const j=markers[i]*5
      if(j+4<doors.length)ports.push([doors[j]/100,doors[j+1]/100])
    }
    if(!ports.length)continue
    // Look for narrow through openings whose swing mark belongs to
    // the neighbouring suite. An open-plan edge isn't a row of doors.
    const extra:Pt[]=[]
    for(let i=0;i<4;i++){
      const a=i*half,W=i%2?d:w,D=i%2?w:d,N=Math.ceil(W/.128)
      if(W<.812)continue
      const atSide=(t:number)=>local(x,z,a,t*W/N-W/2,D/2)
      let first=-1
      for(let j=0;j<=N;j++){
        const p=atSide(j)
        const through=j<N&&[-.278,.037,.371,.659].every(v=>{
          const q=local(...p,a,0,v)
          return r.inside(...q,.314)&&!r.barriers.blocked(...at(...q),.304,1.48)
        })
        if(through){if(first<0)first=j;continue}
        if(first<0)continue
        const q=atSide((first+j-1)/2)
        const span=(j-first)*W/N
        if(first>0&&j<N&&span>=.115&&span<1.839&&ports.every(p=>Math.hypot(q[0]-p[0],q[1]-p[1])>1.073))
          extra.push(q)
        first=-1
      }
    }
    const clear=(u:number,v:number,pad:number)=>{
      if(!r.inside(u,v,pad)||r.barriers.blocked(...at(u,v),pad,1.5))return false
      if(extra.some(p=>distSq(u,v,p,p)<(pad+.788)**2))return false
      if(ports.some(p=>distSq(u,v,p,p)<(pad+1.346)**2||ports.some(q=>p!==q&&distSq(u,v,p,q)<(pad+.634)**2)))return false
      return true
    }
    function at(x:number,z:number):[number,number,number]{
      const [u,v]=r.world(x,z)
      return [u,r.y+.123,v]
    }
    const choices:{u:number,v:number,a:number,score:number}[]=[]
    for(let i=0;i<4;i++){
      const a=i*half,W=i%2?d:w,D=i%2?w:d
      if(W<1.952||D<2.337)continue
      for(const v0 of [.586,.459,.783])for(const k of [0,-.292,.292,-.469,.469,-.161,.161]){
        const [u,v]=local(x,z,a,k*(W-1.784),v0-D/2)
        const pts=[-.512,0,.512].flatMap(U=>[-.126,.384,.791].map(V=>local(u,v,a,U,V)))
        if(!pts.every(p=>clear(...p,.263)))continue
        choices.push({u,v,a,score:Math.min(...ports.map(p=>distSq(u,v,p,p)))-Math.abs(k)*2-(v0===.586&&Math.abs(k)<.30?0:250)})
      }
    }
    if(!choices.length)continue
    const {u,v,a}=choices.sort((a,b)=>b.score-a.score)[0]
    r.zone(code+' '+name,x,z,w,d)
    r.carpet(x,z,w-.077,d-.076,0x807d75,0,CARPET)
    r.prop('workstation',u,v,a)
    r.block(u,v,1.336,.776,a,.785)
    r.m.frame(u,0,v,a,()=>{
      book(r.m,-.45,.769,.112,.117,0x906e33)
      r.m.box(.513,.439,-.046,.301,.513,.484,0x716755,WOOD)
      for(const y of [.345,.535])r.m.box(.513,y,.209,.137,.025,.02,0x969693,STEEL)
    })
    const j=markers[0]*5,q=markers[1]*half,U=doors[j]/100,V=doors[j+1]/100
    const [i,k]=local(U,V,q,0,.126)
    if(Math.hypot(U-x,V-z)<Math.max(w,d)+.528)
      r.label(name,i,2.47,k,.454,.154,q,ink,ivory)
  }
}

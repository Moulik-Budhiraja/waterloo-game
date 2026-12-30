import type {Room} from '../../room.ts'
import type {ActionPoint} from '../../actions.ts'
import {local} from '../../geo.ts'
import {plaza,plazaYaw} from '../../plaza.ts'
import {patioTables} from '../../plaza-patio.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

type Top={kind:string,x:number,z:number,yaw:number,width:number,depth:number,height:number,count:number,offset:number,benches:number}
export type Station={x:number,z:number,y:number,angle:number,occupied:boolean,radius?:number}
const half=Math.PI/2
// Survey exceptions. Nominal dimensions precede edge trim. Keep Nuri's
// asymmetric joins, rather than rounding the bank to an integer bay count.
function tops(id:number){
  const rows:Top[]=[]
  function add(kind:string,x:number,z:number,yaw:number,width:number,depth:number,height:number,count:number,offset:number,benches=0){
    rows.push({kind,x,z,yaw,width,depth,height,count,offset,benches})
  }
  if(id===39606059){
    add('shared',.491,4.36,half,4.648,.779,.991,14,.641)
    for(const s of [-1,1])for(let i=0;i<(s>0?4:3);i++)add('booth',s*5.246,1.437+i*2.072,0,1.391,.779,.754,4,.588,2)
    for(const [x,z,a] of [[-1.704,8.231,.031],[1.534,8.209,-.043],[3.081,7.81,-.119]])add('pair',x,z,a,.771,.779,.754,2,.588)
  }else if(id===39606026){
    function grill(x:number,z:number,w:number,d:number,n:number,a=0){add('grill',x,z,a,w,d,.755,n,d/2+.205)}
    for(const [i,v] of [8.03,5.757,4.085,2.391,.78,-.702,-1.907].entries())
      grill(i===6?-3.282:-3.255,v,i===5?.84:1.304,i<=1?.749:.798,i===5?2:4,half)
    grill(-.53,7.059,2.266,.77,8)
    grill(-.496,4.721,1.898,.777,6)
    for(const j of [-.5,.5]){
      grill(-.511+j*.979,2.806,.841,.736,2)
      grill(-.498+j*.989,.904,.834,.731,2)
    }
    grill(-.509,-.923,1.283,.725,4)
    add('ledge',-.347,8.889,Math.PI,3.793,.516,.757,6,.457)
  }else if(id===0){
    for(const [x,z,a] of patioTables)add('patio',...plaza(x,z),plazaYaw+a,.726,.713,.756,2,.647)
  }else throw Error('Unsurveyed room')
  return rows
}
export function stations(points:Iterable<ActionPoint>,r?:Room){
  const seats:Station[]=[]
  for(const q of new Set(points))if(q.seat!==undefined){
    const [x,z]=r?r.toRoom([q.x,q.z]):[q.x,q.z]
    seats.push({x,z,y:q.y-(r?.y??0),angle:q.seat-(r?.yaw??0),occupied:false,radius:q.radius})
  }
  if(r)for(const p of r.patrons)if(p.type==='dining'){
    const [x,z]=r.toRoom(p.p)
    seats.push({x,z,y:p.base-r.y,angle:p.a-r.yaw,occupied:true})
  }
  return seats
}
export function fitSurvey(id:number,points:Station[]){
  const remaining=new Set(points)
  const groups=tops(id).map((top,i)=>{
    const key=id+'/1/'+i,one=top.kind==='ledge',n=top.count/(one?1:2)
    const places=Array.from({length:top.count},(_,j)=>{
      const side=one||j>=n?1:-1
      const [x,z]=local(top.x,top.z,top.yaw,top.width*((j%n+.5)/n-.5),side*top.offset)
      const found=[...remaining].filter(p=>Math.hypot(p.x-x,p.z-z)<=.001&&Math.cos(p.angle-top.yaw)*side<-.999)
      if(found.length!==1)throw Error('Missing or ambiguous support '+key+'/'+j+' at '+[x,z])
      const support=found[0]
      remaining.delete(support)
      return {...support,key:key+'/'+j,side}
    })
    return {...top,key,places}
  })
  if(id&&remaining.size)throw Error('Unmatched seats')
  return freeze(groups)
}

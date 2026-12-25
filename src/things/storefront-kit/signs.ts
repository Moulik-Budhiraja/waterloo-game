import type {Host} from './bind.ts'
import type {assemble} from './families.ts'

type Records=ReturnType<typeof assemble>
type Signs={bindFrontage:(owner:string,revision:number,records:ReturnType<typeof receivers>[])=>()=>void}

// A local +Z datum and permanent slots. BusinessSigns owns words and masks.
// A turn onto a glazed return exchanges breadth and depth.
export function receivers(host:Host,records:Records){
  const anchors=records.mounts.map(p=>{
    const [x,y,z]=p.center,[w,h,d]=p.size,side=d>w
    const u=side?z:x,b=side?d:w,depth=side?x:z
    const polygon=[[u-b/2,y-h/2],[u+b/2,y-h/2],[u+b/2,y+h/2],[u-b/2,y+h/2]]
    const slot=p.material==='glass'?'print':'fascia'
    return {key:JSON.stringify([host.key,p.id,slot]),support:p.id,slot,polygon,
      normal:records.faces.find(f=>f.id===p.id)?.normal??[0,0,1],depth:depth+(slot==='fascia'?d/2:0),
      bank:p.bank,hand:p.hand,usable:slot==='print'?b>=.4&&y-h/2<=1.28&&y+h/2>=1.62:b>=1.8&&h>=.5}
  })
  return {key:host.key,at:host.at,yaw:host.yaw,level:host.floor,anchors,
    approach:host.walk??1.5,grade:host.at[1],sweeps:records.banks.map((z,bank)=>({bank,z,
      mode:host.sliding?'slide':'swing',halfWidth:host.family==='box'?1:.5,reach:host.sliding?host.pocket:1.1})),
    exclusions:records.pieces.filter(p=>p.id.endsWith('-post')||p.id.startsWith('hood-'))}
}
export function handoff(signs:Signs,owner:string,revision:number,rows:{host:Host,records:Records}[]){
  const release=signs.bindFrontage(owner,revision,rows.map(({host,records})=>receivers(host,records)))
  let live=true
  return ()=>{if(live){live=false;release()}}
}

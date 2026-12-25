import data from '../../../public/assets/things/storefront-kit/families.json' with {type:'json'}
import type {Layout} from '../../layout.ts'

export type Family='street'|'plaza'|'box'
type Hood='cloth'|'metal'
export type Schedule={family:Family,hood?:Hood,clearance?:number,walk?:number,depth?:number,
  sliding?:boolean,pocket?:number,party?:string,rightParty?:string,cantilever?:boolean,inward?:boolean}
export type Piece=typeof data.swing[number]&{bank?:number,hand?:number,party?:string}
export const lazeez=data.lazeez

export function divide(length:number){
  if(!Number.isFinite(length)||length<0||length>1e4)throw Error('Invalid display run')
  const stations=[0],clear:number[]=[]
  let start=0
  while(length-start>=.4-1e-10){
    const span=Math.min(12,length-start),n=Math.ceil(span/1.5)
    for(let i=1;i<=n;i++){
      stations.push(start+i*span/n)
      clear.push(span/n-.0628)
    }
    start+=span
  }
  return {stations,clear,closer:length-start}
}
export function assemble(s:Schedule){
  const {family,depth,sliding,hood}=s,paired=family==='box'
  if(!['street','plaza','box'].includes(family)||depth!==undefined&&(!paired||!Number.isFinite(depth)||depth<2.2))
    throw Error('Invalid bank or overlapping sweeps')
  if(hood&&!['metal','cloth'].includes(hood))throw Error('Invalid cover')
  if(sliding&&(!paired||!Number.isFinite(s.pocket)||(s.pocket??0)<1))throw Error('No slide pocket')
  const pieces:Piece[]=structuredClone(data[family])
  if(family==='plaza'){
    if(s.cantilever){
      for(const p of pieces.slice())if(p.id.endsWith('-post'))pieces.splice(pieces.indexOf(p),1)
    }else{
      pieces.find(p=>p.id==='side0-post')!.party=s.party
      pieces.find(p=>p.id==='side1-post')!.party=s.rightParty
    }
  }
  const banks=[family==='street'?-.9:0]
  if(depth!==undefined)banks.push(-depth)
  for(const [bank,z] of banks.entries())for(const hand of paired?[1,-1]:[1]){
    for(const p of sliding?data.slide:data.swing){
      const [x,y,v]=p.center
      pieces.push({...p,id:'bank'+bank+'-'+(hand===1?'left':'right')+'-'+p.id,bank,hand,
        center:[(paired?-.5:0)*hand+x*hand,y,z+(s.inward?-v:v)]})
    }
  }
  let omission=''
  if(hood){
    if(!((s.clearance??(hood==='cloth'?2.45:2.87))>=2.4))omission='headroom'
    else if(!((s.walk??1.5)>=1.5))omission='walk'
    else for(const p of data[hood])pieces.push({...structuredClone(p),id:'hood-'+p.id})
  }
  const faces=pieces.filter(p=>p.material==='glass').map(p=>({
    id:p.id,normal:p.size[2]>p.size[0]?[p.id.startsWith('side0')?1:-1,0,0]:[0,0,1],
    gravity:[0,-1],inside:'room',outside:'street',shelter:family!=='street'||p.center[2]<0||!!hood&&!omission
  }))
  return {pieces,faces,banks,omission,gap:depth===undefined?undefined:depth-2.2,
    mounts:pieces.filter(p=>p.material==='glass'||p.id==='band'),sliding:!!sliding}
}

// Share only an explicitly named, coincident support. Positions are world metres.
export function supports(claims:{owner:string,party:string,center:number[],size:number[]}[]){
  const unique=new Map<string,typeof claims[number]>()
  for(const c of claims.slice().sort((a,b)=>a.owner.localeCompare(b.owner))){
    const prev=unique.get(c.party)
    if(!c.owner||!c.party||c.size.length!==3||c.center.length!==3||!c.size.every(v=>v>0&&Number.isFinite(v))||
      !c.center.every(Number.isFinite)||prev&&(prev.owner===c.owner||[...c.center,...c.size].some((x,i)=>Math.abs(x-[...prev.center,...prev.size][i])>.001)))
      throw Error('Invalid shared support')
    if(!prev)unique.set(c.party,c)
  }
  return [...unique.values()]
}

export function surveyed(l:Layout){
  const id=l.b.id
  if(![2100280111,2100280112,39606026,39606058,225058919].includes(id))return []
  return l.edges.flatMap((e,edge)=>{
    const ret=id===2100280111&&edge===1
    if(!e.door&&!ret)return []
    const unit=id===2100280111?111:id===2100280112?112:id
    const w=e.length,door=e.door
    const hoods=id!==2100280111?[]:ret?[3,5.5].map(v=>({u:(v/7-.5)*w,width:w*(v===3?2:3)/7-.264})):
      [-1,1].map(s=>({u:s*(w-.34)/4,width:(w-.34)/2-.056}))
    const posts=id===39606026?[-3.047,1.354].map(u=>({u,v:2.764,width:.339,depth:.341,soffit:10.659-l.b.base})):[]
    const print=id===39606058?{fixed:-3.389,moving:{center:[-.247,1.118],size:[.182,.292],part:'pane'}}:undefined
    return [{key:JSON.stringify(['Waterloo',id,unit,1,edge]),building:id,unit,level:1,edge,width:w,base:l.b.base,
      room:id+'/1',opening:door&&{u:door.t-w/2,width:door.w,leaves:door.w<1.5?1:2},hoods,posts,print}]
  })
}

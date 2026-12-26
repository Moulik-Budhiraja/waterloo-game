import {cell,index,centre,key,type Site,type State} from './water.ts'

export type Row={level?:string,strip?:{yaw:number,from:number,to:number,left:number,right:number},x:number,z:number,bounds?:[number,number,number,number],instant?:number,
  pool?:string,depth?:number,L?:number,I?:number,T?:number,until?:number,clear?:number,contactC?:number|null,
  residual?:number,drain?:boolean,relief?:number[],id?:string}
export type Resolve=(x:number,z:number,outlet?:boolean,level?:string)=>Site|null
export function apply(s:State,row:Row,resolve:Resolve){
  const {bounds,depth,L,I,T,contactC,until,clear,residual}=row
  if(row.instant!==undefined&&row.instant!==s.instant)throw RangeError('Stale input')
  if(![row.x,row.z].every(Number.isFinite)||[depth,L,I,T,clear,residual].some(n=>n!==undefined&&(!Number.isFinite(n)||n<0||n>1000))||
    T!==undefined&&T>1||contactC!=null&&(!Number.isFinite(contactC)||Math.abs(contactC)>70)||
    until!==undefined&&(!Number.isSafeInteger(until)||until<=s.instant))throw RangeError('Invalid source')
  const points=[[row.x,row.z]]
  if(bounds){
    const [a,b,x,z]=bounds
    if(bounds.length!==4||!bounds.every(Number.isFinite)||a>=x||b>=z||x-a>32||z-b>32)throw RangeError('Invalid bounds')
    points.length=0
    for(let i=index(a);i<Math.ceil(4*x);i++)for(let j=index(b);j<Math.ceil(4*z);j++)points.push([centre(i),centre(j)])
  }
  for(const [x,z] of points){
    if(row.strip){
      const {yaw,from,to,left,right}=row.strip
      const dx=x-row.x,dz=z-row.z,u=-dx*Math.sin(yaw)-dz*Math.cos(yaw),v=dx*Math.cos(yaw)-dz*Math.sin(yaw)
      if(u<from||u>=to||v<left||v>=right)continue
    }
    const site=resolve(x,z,false,row.level)
    if(!site)continue
    const c=cell(s,site)
    if(row.pool&&row.pool!==c.pool){delete c.crack;c.pool=row.pool}
    if(depth!==undefined)c.capacity=depth
    if(row.drain){s.drain+=(c.L+c.I)*c.area;delete s.cells[key(x,z,site.level)];continue}
    const before=c.L+c.I
    if(L!==undefined)c.L=L
    if(I!==undefined)c.I=I
    if(T!==undefined){c.T=T;c.until=until??null}
    if(residual!==undefined){c.I=residual;c.T=0;c.until=null}
    if(contactC!==undefined)c.contactC=contactC
    if(c.L+c.I>c.capacity)throw RangeError('Overfull cell')
    const change=(c.L+c.I-before)*c.area
    if(change>0)s.received+=change
    else s.exported-=change
    if(clear){const removed=Math.min(c.I,clear);s.exported+=removed*c.area;c.I-=removed}
    if(!c.I)delete c.crack
    if(row.id&&!c.source.includes(row.id))c.source.push(row.id)
  }
}

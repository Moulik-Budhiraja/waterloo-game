import {ledger} from './ledger.ts'

export type Placement={source:string,alias:string,record:string,model:string,body:number,x:number,z:number,coat:number,y:number}
export const names=['sedan','utility','hatch','sport']
export const parking:Placement[]=ledger.split('\n').map((s,n)=>{
  const [key,y,coat,keyed]=s.split(','),[x,z,body]=key.split('/').map(Number)
  const alias=keyed==='1'?key:''
  const source=alias==='252.57/-243.25/0'?'plaza-sedan':alias==='257.45/-246.19/1'?'plaza-utility':'v1/'+n
  return {source,alias,record:'parked:'+n,model:names[body],body,x,z,y:+y,coat:+coat}
})
export const byAlias=new Map(parking.filter(p=>p.alias).map(p=>[p.alias,p]))
export const byRecord=new Map(parking.map(p=>[p.record,p]))
export const idOf=(p:Placement)=>JSON.stringify(['waterloo-walk','parked',p.source])
export const byId=new Map(parking.map(p=>[idOf(p),p]))

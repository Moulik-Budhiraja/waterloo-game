import {bucket,hash,type Wear} from '../material-library/catalog.ts'
import {floors,type Plan,type Run} from './plan.ts'

const profiles=[0,1,2,3] as const
const dry=[[70,15,5,10,0,0],[20,50,5,25,0,0],[25,45,15,10,5,0],[30,10,55,0,5,0]]
const ceilings=[[85,10,5],[30,65,5],[40,55,5],[95,0,5]]
const runs=['wall','back','floor','ceiling','trim','door'] as const
type Choice='era'|'substrate'|'covering'|'paint'|'floor'|'ceiling'|'grid'|'door'|'crown'|'wear'
export type Overrides=Partial<Pick<Plan,'era'|'floor'|'ceiling'|'substrate'|'cover'|'crown'|'back'|'backCover'|'wear'>> & {
 door?:'flush'|'panelled'|'bifold',painted?:boolean,finishYear?:number,wearByRun?:Partial<Record<Run,Wear>>
}
export type Request=Omit<Plan,keyof Overrides> & Overrides & {
 shop?:boolean,runIds?:Partial<Record<Run,string>>,palette?:Overrides,evidence?:Overrides,saved?:Overrides
}
export type Buckets=Partial<Record<Choice,number>>
type Address=Pick<Request,'building'|'level'|'room'|'neighbour'|'seed'|'edge'|'use'|'plenum'|'year'|'shop'|'openings'|'palette'|'evidence'|'saved'|'runIds'> & Overrides
export function finishes(request:Address,force:Buckets={}){
 if(![request.building,request.room,request.level,request.edge,request.use].every(k=>k?.trim()&&!k.includes('\0'))||
  request.seed!==(request.seed>>>0))throw Error('invalid selection identity')
 const {palette,evidence,saved,runIds,shop,...input}=request
 const v={...palette,...input,...evidence,...saved}
 const {building,level,room,seed,plenum}=input
 const roomKey=JSON.stringify([level,room])
 const owner=input.neighbour&&input.neighbour<room?input.neighbour:room
 const edgeKey=JSON.stringify([level,owner,input.edge])
 const key=(r:Run)=>runIds?.[r]??(r==='floor'||r==='ceiling'?roomKey:edgeKey)
 function draw(choice:Choice,run=roomKey){
  const n=force[choice]??hash(building,run,choice,String(seed))%100
  if(!Number.isInteger(n)||n<0||n>99)throw Error('invalid bucket '+choice)
  return n
 }
 function pick(choice:Choice,weights:number[],run?:string){
  let n=draw(choice,run)
  for(let i=0;i<weights.length;i++)if((n-=weights[i])<0)return i
  throw Error('invalid shares')
 }
 const year=v.finishYear??v.year
 if(year!==undefined&&!Number.isFinite(year))throw Error('invalid finish year')
 const dated=(n:number)=>profiles[n<1945?0:n<1980?1:n<2010?2:3]
 let eraOverride=year===undefined?undefined:dated(year)
 for(const source of [palette,input,evidence,saved]){
  if(source?.finishYear!==undefined)eraOverride=dated(source.finishYear)
  if(source?.era!==undefined)eraOverride=source.era
 }
 // An undated continuous run needs the same fallback era on either
 // side of a room boundary, as well as the same bucket within that era.
 const eraFor=(r:Run)=>eraOverride??profiles[pick('era',[15,30,30,25],runIds?.[r])]
 const era=eraFor('trim')
 const use=input.use.toLowerCase()
 const commercial=shop||use==='shop'||use==='retail'||use==='commercial'
 const weights=['kitchen','bath','bathroom','washroom'].includes(use)?[0,0,20,20,60,0]:
  ['utility','unfinished'].includes(use)?[0,0,10,10,10,70]:
  ['common','common area','corridor','lobby'].includes(use)?[10,30,30,10,20,0]:
  commercial?[5,10,25,15,30,15]:dry[eraFor('floor')]
 const floor=v.floor??floors[pick('floor',weights,key('floor'))]
 const mode=pick('ceiling',commercial?[25,0,75]:ceilings[eraFor('ceiling')],key('ceiling'))
 const ceiling=v.ceiling??(mode===1?'popcorn':mode===2&&plenum>=.2?(draw('grid',key('ceiling'))<50?'square':'rect'):'smooth')
 const crown=v.crown??draw('crown',key('trim'))<[75,15,35,20][era]
 const substrate=v.substrate??(draw('substrate',key('wall'))<[95,35,5,0][eraFor('wall')]?'plaster':'drywall')
 const cover=v.cover??(draw('covering',key('wall'))<[35,25,15,5][eraFor('wall')]?'paper':
  (['neutral','sage','clay'] as const)[pick('paint',[70,20,10],key('wall'))])
 const openings=input.openings.map(o=>{
  const leaf=saved?.door??evidence?.door??input.door??o.leaf??(o.type==='fold'?'bifold':palette?.door??(draw('door',key('door')+'/'+o.x)<[90,20,50,45][eraFor('door')]?'panelled':'flush'))
  const type:Plan['openings'][number]['type']=leaf==='bifold'?'fold':o.type==='fold'?'large':o.type
  return {...o,leaf,type,painted:saved?.painted??evidence?.painted??input.painted??o.painted??palette?.painted??eraFor('door')!==0}
 })
 const wearByRun:Partial<Record<Run,Wear>>={}
 for(const r of runs){
  let wear=bucket(draw('wear',key(r)+'/'+r))
  for(const source of [palette,input,evidence,saved])wear=source?.wearByRun?.[r]??source?.wear??wear
  wearByRun[r]=wear
 }
 const {back,backCover}=v
 return {era,floor,ceiling,crown,substrate,cover,back,backCover,wear:wearByRun.wall!,wearByRun,openings,runIds}
}
export function selectShell(request:Request,force:Buckets={}):Plan{
 const {palette,evidence,saved,door,painted,finishYear,shop,...geometry}=request
 return {...geometry,...finishes(request,force)}
}

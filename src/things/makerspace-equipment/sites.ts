import type {Machine,Variant} from './machines.ts'

const families={printer:'3d-printer',laser:'laser-cutter',router:'cnc-router',solder:'electronics-bench',sewing:'sewing-table',bench:'wood-bench',wall:'metal-bench'}
const plan={
  rpc:[35,2,0,0,0,0,0],woodshop:[0,0,1,0,0,2,1],cph:[0,2,1,0,0,0,0],
  environment:[2,0,0,0,0,2,0],sedra:[0,0,0,5,0,4,0],innovation:[2,1,0,1,0,2,1],
  eastside:[1,0,0,0,0,0,0],kwartzlab:[2,1,1,1,1,2,1],laurier:[2,0,0,2,2,0,0]
}
export type Venue=keyof typeof plan
export type Kind=Machine|'bench'
export const sites=Object.freeze(Object.keys(plan) as Venue[])
const rows=sites.flatMap(site=>plan[site].flatMap((count,i)=>Array.from({length:count},(_,j)=>{
  const kind=(Object.keys(families) as Kind[])[i],ordinal=j+1
  const city=site==='kwartzlab'||site==='innovation'?'kitchener':'waterloo'
  const level=site==='kwartzlab'||site==='rpc'?2:1
  const bay=site==='sedra'?2*ordinal-Number(kind==='solder'):site==='rpc'?2002:site==='cph'?1320:1
  const variant:Variant|'sedra'=kind==='bench'?'sedra':kind==='printer'?
    site==='eastside'?'grey':site!=='rpc'||j<18?'printer':j<30?'grey':j<32?'twin':'specialty':
    kind==='laser'?site==='kwartzlab'?'kwartz':site==='rpc'&&j===1?'long':'laser':kind
  const id=[city,site,level,bay,site==='sedra'?1:kind+'-'+ordinal].join('/')
  const bed=kind==='printer'?variant==='twin'?[300,320,325]:[256,256,256]:kind==='laser'?
    variant==='long'?[1016,711]:variant==='kwartz'?[914.4,609.6]:[900,600]:kind==='router'?[1500,1200,300]:[]
  return Object.freeze({id,city,site,level,bay,kind,variant,ordinal,family:families[kind],bed:Object.freeze(bed),
    finish:j%2?'worn':'used',service:variant!=='long',inferred:Object.freeze({position:true,quantity:!['rpc','eastside'].includes(site),
      equipment:site==='sedra'||site==='innovation'&&['wall','solder'].includes(kind),access:!['rpc','cph','kwartzlab'].includes(site)})})
}))).sort((a,b)=>a.id.localeCompare(b.id))
export type Placement=typeof rows[number]
export const catalogue=(site:string)=>Object.freeze(rows.filter(row=>row.site===site))
export const placement=(id:string)=>rows.find(row=>row.id===id)
export type Credentials={open?:boolean,staff?:boolean,team?:number,member?:boolean,venture?:boolean,academic?:boolean,trained?:boolean,power?:boolean,service?:boolean,run?:boolean}
export function access(row:Placement,time:{year:number,month:number,day:number,minute:number},answer:Credentials={}){
  const {year,month,day,minute}=time,date=year*10000+month*100+day
  const weekday=new Date(Date.UTC(year,month-1,day)).getUTCDay()
  const {site,kind,variant,bay}=row
  const staff=!!answer.staff
  const credential=site==='sedra'?answer.team===bay:site==='innovation'?answer.venture:
    site==='kwartzlab'?answer.member:site==='cph'?answer.academic&&answer.trained:true
  const always=['kwartzlab','innovation','sedra'].includes(site)
  const hours=always||weekday>0&&weekday<6&&minute>=540&&minute<(['environment','cph'].includes(site)?960:1020)&&
    !(site==='cph'&&minute>=720&&minute<780)
  const holiday=site==='rpc'&&date>=20261218&&(date<20270113||date===20270113&&minute<540)
  const collect=!!(staff||credential)&&(answer.open??hours)&&(!holiday||date===20261218)
  const permitted=collect&&!holiday&&(answer.service??row.service)&&(site!=='environment'||kind==='printer'&&staff)&&
    (staff||!['twin','specialty'].includes(variant))
  return {permitted,collect,power:answer.power??true,run:answer.run??permitted}
}

// Candidate centres are local to the room. Providers can reject a whole aisle
// before doing the more expensive bearing and obstacle checks.
export const footprints:Record<Kind,[number,number]>={bench:[1.8,.8],printer:[.7,.75],laser:[1.6,1.1],router:[2.1,1.75],wall:[1.4,.7],solder:[1.2,.75],sewing:[1.1,.7]}
export type Position={x:number,z:number,yaw:number,sweep?:()=>boolean}
export function layout(site:Venue,bounds:[number,number,number,number],fits:(row:Placement,p:Position)=>boolean,only?:string){
  const result=new Map<string,Position>(),used:{x:number,z:number,w:number,d:number}[]=[]
  const area=({kind}:Placement)=>footprints[kind][0]*footprints[kind][1]
  const [x0,z0,x1,z1]=bounds
  for(const row of catalogue(site).filter(r=>!only||only===r.id).sort((a,b)=>area(b)-area(a)||a.id.localeCompare(b.id))){
    const [width,depth]=footprints[row.kind]
    search:for(let i=Math.ceil(x0*10);i<=x1*10;i++)for(let j=Math.ceil(z0*10);j<=z1*10;j++)for(let r=0;r<4;r++){
      const p={x:i/10,z:j/10,yaw:r*Math.PI/2}
      const x=p.x+Math.sin(p.yaw)*.675,z=p.z+Math.cos(p.yaw)*.675
      const w=r%2?depth+1.35:Math.max(width,.9),d=r%2?Math.max(width,.9):depth+1.35
      if(x-w/2<x0||z-d/2<z0||x+w/2>x1||z+d/2>z1)continue
      if(used.some(b=>Math.abs(x-b.x)<(b.w+w)/2||Math.abs(z-b.z)<(b.d+d)/2)||!fits(row,p))continue
      result.set(row.id,p);used.push({x,z,w,d});break search
    }
  }
  return result
}

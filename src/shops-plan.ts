import {along,distSq,local} from './geo.ts'
import {westEnd} from './shops-west-plan.ts'
import {eastEnd} from './shops-east-plan.ts'
import {streetTenants} from './city-retail-plan.ts'
import type {Block} from './data.ts'
import type {Layout,Plan} from './layout.ts'

export type Tenant={
  id:number,name:string,sign:string,back:number,ink:number,
  trim?:number,style:'plaza'|'end'|'pavilion'|'flat'|'brick'|'podium'|'market'|'station'|'street',
  height?:number,span?:number,crest?:boolean,sub?:string,
  // Fraction of the glazed edge and clear doorway width, left to right.
  doors:[number,number][],order?:string
}
export const MOM=39606038,HERO=39606039,BABA=39606047,CONVENIENCE=39606049,FRESH=39606036
export const SLAP=39606042,DINE=39606041,YUN=39606043,HOU=1285259163,WOK=39606050
export const YANG=1285259162
const ivory=0xfff5e3,black=0x201e1d,red=0xe73028
export const backRow:Tenant[]=[
  {id:MOM,name:'Mom’s Pan-Fried Bun',sign:'Mom’s Pan-Fried Bun',back:0xd93218,ink:ivory,doors:[[.651,1.108]],style:'plaza',sub:'老娘水煎包'},
  {id:HERO,name:'Hero Tea',sign:'HERO TEA',back:0xd95615,ink:ivory,doors:[[.258,1.087]],style:'plaza',sub:'英歌魂'},
  {id:BABA,name:'Baba Chicken Grill',sign:'Baba Grill',back:0x151215,ink:0xe72931,doors:[[.431,1.068]],style:'plaza',height:1.072},
  {id:CONVENIENCE,name:'University Convenience',sign:'UNIVERSITY CONVENIENCE',back:0xab1824,ink:0xf6bd26,doors:[[.318,1.108]],style:'plaza',height:1.045},
  {id:FRESH,name:'Fresh Burrito',sign:'Fresh Burrito',back:0x1e1b18,ink:0xbac239,doors:[[.726,1.104]],style:'plaza'},
  {id:SLAP,name:'Slap Burgers',sign:'Slap Burgers',back:0xebeae7,ink:0x259799,doors:[[.104,1.017]],style:'plaza',crest:true},
  {id:DINE,name:'Dine Stination',sign:'DINE STINATION',back:0x202022,ink:ivory,doors:[[.309,1.132]],style:'plaza',height:1.041},
  {id:YUN,name:'Yunshang Rice Noodle & Yang’s Braised Chicken Rice',sign:'Yunshang Rice Noodle',back:black,ink:red,doors:[[.421,1.049],[.41,1.061]],style:'plaza',height:1.118,span:.795},
  {id:HOU,name:'Hou Kee Chinese Bistro',sign:'HOU KEE',back:0xffebe1,ink:0xbe251c,doors:[[.646,1.081]],style:'plaza',sub:'好记隆江猪脚饭'},
  {id:WOK,name:'Fantastic Wok!',sign:'Fantastic! WOK',back:0xeee8e2,ink:0xb62d21,doors:[[.749,1.053]],style:'plaza',sub:'知味餐厅',height:.974,span:.84}
]
export const tenants=new Map<number,Tenant>([...backRow,...eastEnd,...westEnd,...streetTenants].map(q=>[q.id,q]))
export function currentTenant(b:Block){
  const t=tenants.get(b.id)
  return t&&t.name===b.shop&&b.entries?.length===t.doors.length?t:undefined
}
// The map records surveyed thresholds, including adjacent doors sharing one
// dining hall. Preserve each projected opening even on a short return.
export function retailEntries(l:Layout,plan:Plan){
  const t=currentTenant(l.b)
  if(!t)return false
  for(const [index,p] of l.b.entries!.entries()){
    const edge=l.edges.findIndex(e=>distSq(...p,e.a,e.b)<.001)
    const e=l.edges[edge]
    if(!e||e.door)throw Error('Invalid threshold in '+t.name)
    const w=t.doors[index][1],u=along(...p,e.a,e.b)*e.length
    if(u<w*.5+.105||e.length-u<w*.5+.105)throw Error('Insufficient jamb in '+t.name)
    const [x,z]=local(...e.a,e.yaw,u,0)
    const d={x,z,t:u,edge,w,yaw:e.yaw,official:true}
    e.door=d
    l.doors.push(d)
    plan.entries.add(d,x,z,7)
  }
  return true
}

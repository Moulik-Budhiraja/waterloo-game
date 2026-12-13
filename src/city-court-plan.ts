import {local,type Pt} from './geo.ts'
import type {Tenant} from './shops-plan.ts'

// The 150 University roof is turned just over a degree from 140.
// Keep the frontage, door and column positions in this survey frame.
export const courtOrigin:Pt=[481.430929,-289.427435]
export const courtYaw=.469
export const courtPoint=(u:number,v:number)=>local(...courtOrigin,courtYaw,u+59,v+8)
export const pizzaNova=553610430,lettings=553610431,brown=553610432,bingsu=553610433
export const campusShop=553610434,burger=553610435,ye=800167150,kabob=555850418
export const gols=555850419,mizu=555850420,asakusa=555850421,ipho=555850422,printShop=555850423
const cream=0xfff4db,black=0x222124,white=0xfffcf3
function lease(id:number,name:string,sign:string,back:number,ink:number,fraction:number,width=1.131):Tenant{
  return {id,name,sign,back,ink,style:'street',doors:[[fraction,width]]}
}
export const courtTenants:Tenant[]=[
  lease(pizzaNova,'Pizza Nova','PIZZA NOVA',0x076540,0xf43f2f,.5,1.938),
  lease(lettings,'LK Apartments','LK APARTMENTS',0x2c3548,cream,.692),
  lease(brown,'Brown Donkatsu','BROWN DONKATSU',0x402924,cream,.408,1.193),
  lease(bingsu,'The Bingsu Café','The Bingsu',0xe3c8a4,0x493d33,.682,1.037),
  lease(campusShop,'Campus Convenience','CAMPUS CONVENIENCE',0xcb2421,cream,.433),
  lease(burger,'Burger King','BURGER KING',0xd61e24,white,.138,1.141),
  lease(ye,'Ye House','Ye House',0x302b26,cream,.175),
  lease(kabob,'Kabob Shack','Kabob Shack',black,0x60ec4c,.478,1.117),
  {...lease(gols,'Gol’s Lanzhou Noodle','GOL’S LANZHOU NOODLE',0xd92019,white,.505),doors:[[.505,1.139],[.537,1.139]]},
  lease(mizu,'Mizu Restaurant','MIZU',black,cream,.513),
  lease(asakusa,'Asakusa','Asakusa',0xffecab,black,.384,1.064),
  lease(ipho,'iPho Vietnamese Cuisine','iPho',white,black,.576,1.136),
  lease(printShop,'KW Switchboard','KW SWITCHBOARD',0x254676,white,.374)
]
export const courtUnits=new Map(courtTenants.map(t=>[t.id,t]))
export function courtGlass(id:number,i:number){
  return id===ipho&&i===3||id===pizzaNova&&(i===1||i===4)||id===ye&&i===2||id===burger&&(i===0||i===2)
}

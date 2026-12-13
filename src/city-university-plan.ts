import {courtTenants} from './city-court-plan.ts'
import {local,type Pt} from './geo.ts'
import type {Tenant} from './shops-plan.ts'

// Campus Court Plaza. Coordinates are in independent survey frames for
// the two roof assemblies. Origins are centred on the same survey grid.
export const marketOrigin:Pt=[567.790164,-331.356929]
export const marketYaw=.45
export const marketPoint=(u:number,v:number)=>local(...marketOrigin,marketYaw,u-37,v+8)
export const diner=553610427,pub=553610428,momoya=553610429,market=555850424
export const machi=147349533,arcade=1286020912,chicken=1286020911
const red=0xbd1725,cream=0xfff5df,black=0x242425
export const universityTenants:Tenant[]=[
  {id:diner,name:'Mel’s Diner',sign:'Mel’s Diner',style:'street',back:cream,ink:red,doors:[[.372,1.172]]},
  {id:pub,name:'Onnuri',sign:'ONNURI',style:'street',back:0xefe884,ink:black,doors:[[.817,1.143]]},
  {id:momoya,name:'Momoya Japanese Restaurant',sign:'momoya',style:'street',back:0x262222,ink:cream,doors:[[.733,1.108]]},
  {id:market,name:'Waterloo Central Supermarket',sign:'Waterloo Central Supermarket',style:'street',back:0x12609a,ink:cream,
    doors:[[.537,2.154],[.516,2.012]]},
  {id:machi,name:'Machi Machi',sign:'machi machi',style:'street',back:0x272930,ink:cream,doors:[[.869,1.107]]},
  {id:arcade,name:'UniClaw',sign:'UniClaw',style:'street',back:0x40273e,ink:0xffc7d9,doors:[[.374,1.327]]},
  {id:chicken,name:'bb.q Chicken Village',sign:'bb.q VILLAGE',style:'street',back:0x174632,ink:0xf8d898,
    doors:[[.259,1.123],[.222,1.463]]}
]
export const marketUnits=new Map(universityTenants.concat(courtTenants).map(t=>[t.id,t]))

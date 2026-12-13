import type {Tenant} from './shops-plan.ts'

export const UNIVERSITY_131=675914969,ALBERT_203=1086329663,ALBERT_222=438272087,
  ALBERT_228=438272086,ALBERT_239=1173519103
export const DEPOT=2100131001,ROYALE=2100203002,GLADIATOR=2100222001,
  BOWL=2100228001,IN_OUT=2100239001

// Front edges run west along University, north on odd-numbered Albert
// and south on even-numbered Albert. The burger shop faces the side lot.
export const albertTenants:Tenant[]=[
  {id:DEPOT,name:'Pizza Depot',sign:'PIZZA DEPOT',style:'street',doors:[[.283,1.89]],back:0x343033,ink:0xf3292c},
  {id:ROYALE,name:'Shawarma Royale',sign:'SHAWARMA ROYALE',style:'street',doors:[[.373,1.816]],back:0x27272a,ink:0xf8f7ee},
  {id:GLADIATOR,name:'Gladiator Burger',sign:'GLADIATOR BURGER',style:'street',doors:[[.348,1.875]],back:0x2b2729,ink:0xec233c},
  {id:BOWL,name:'Bowl’d Up & Sliders Shack',sign:'BOWL’D UP',style:'street',doors:[[.67,1.458]],back:0xf1e6d2,ink:0x29593d},
  {id:IN_OUT,name:'In and Out Convenience',sign:'IN AND OUT',style:'street',doors:[[.716,1.662]],back:0x152c3e,ink:0xfaf2da}
]
export const albertShop=(id:number)=>albertTenants.some(t=>t.id===id)
export const albertBlock=(id:number)=>id===UNIVERSITY_131||id===ALBERT_203||id===ALBERT_222||id===ALBERT_228||id===ALBERT_239

// Lobby centres on the registered outline. The building survey supplies a
// single civic point for the housing above the separate commercial units.
export const albertLobbies=new Map<number,[edge:number,offset:number]>([
  [UNIVERSITY_131,[3,-.484]],[ALBERT_203,[7,1.176]],[ALBERT_222,[0,-5.441]],
  [ALBERT_228,[0,-6.07]],[ALBERT_239,[11,-2.104]]
])

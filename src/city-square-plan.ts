import type {Tenant} from './shops-plan.ts'

export const BLAIR=466403500,ELORA=1061535234
export const MYUNG=2100256001,PARCEL=2100256003,KEN=2100256005
export const TAHINI=2100250001,HEYTEA=2100250004,HOOLAND=2100250005

// 256 Phillip numbers its commercial bays from the north. The main
// entrance of each tower is on the courtyard side, opposite the shops.
export const squareTenants:Tenant[]=[
  {id:MYUNG,name:'Myung Ga Korean Restaurant',sign:'MYUNG GA',style:'street',doors:[[.284,1.72]],back:0x272320,ink:0xf7f1df},
  {id:PARCEL,name:'The UPS Store',sign:'The UPS Store',style:'street',doors:[[.741,1.277]],back:0x55443a,ink:0xfaf8f1},
  {id:KEN,name:'Ken Sushi House',sign:'KEN',style:'street',doors:[[.598,1.829]],back:0x191a24,ink:0xfdfbf9},
  {id:HOOLAND,name:'Hooland Cafe',sign:'HOOLAND',style:'street',doors:[[.217,1.316]],back:0x1d4f3f,ink:0xf5e1b6},
  {id:HEYTEA,name:'Heytea',sign:'HEYTEA',style:'street',doors:[[.658,1.499]],back:0xe6e3dc,ink:0x1f2020},
  {id:TAHINI,name:'Tahini’s',sign:'TAHINI’S',style:'street',doors:[[.769,1.856]],back:0x373b41,ink:0xf8f7f2}
]

export const squareUnit=(id:number)=>squareTenants.some(t=>t.id===id)
export const squareTower=(id:number)=>id===BLAIR||id===ELORA

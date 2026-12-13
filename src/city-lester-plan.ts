import type {Tenant} from './shops-plan.ts'

export const SAGE_FIVE=553423729
export const lesterId=(n:number)=>2100280000+n
// Unit 107 is the dark bay beside Now Tea. The clinic occupies both
// 109 and 110 and has a single public waiting room.
const unit=(n:number,name:string,sign:string,f:number,w:number,back:number,ink:number):Tenant=>({
  id:lesterId(n),name,sign,style:'street',doors:[[f,w]],back,ink
})
export const lesterTenants=[
  unit(101,'Skin 101 Medical Spa','SKIN 101',.135,1.205,0xf6f3ef,0x24232a),
  unit(102,'Naija Jollof','NAIJA JOLLOF',.846,1.224,0x28272a,0xff933b),
  unit(103,'University Wireless','University Wireless',.258,1.218,0xe5eeef,0x015f72),
  unit(104,'LooBapBap','LooBapBap',.859,1.238,0x373232,0xf7ebe3),
  unit(105,'Top Chicken','TOP CHICKEN',.143,1.251,0x211e1d,0xebbe75),
  unit(106,'Now Tea','NOW TEA',.855,1.261,0x222126,0xfaf6ef),
  unit(108,'Kabob Place','Kabob Place',.842,1.175,0x262426,0xfff8f0),
  unit(109,'Truwell Medical Services','TRUWELL',.495,1.719,0x194939,0xf7fff1),
  unit(111,'BerryBir & Beans','BerryBir & Beans',.326,1.294,0x08795c,0xfff7e2),
  unit(112,'Manna’s Food Express','MANNA’S',.797,1.284,0xe6ded4,0xbb3f27),
  unit(113,'Lester Convenience','LESTER CONVENIENCE',.240,1.217,0x2c4659,0xfff4df),
  unit(114,'WEVE Waterloo','WEVE',.775,1.266,0xf9f7ee,0x282424),
  unit(115,'Temi’s Afro Mart','Temi’s Afro Mart',.286,1.238,0x181a18,0xf46342),
  unit(116,'The Redbox','THE REDBOX',.713,1.203,0xbc2126,0xfffcf6)
]
export const lesterUnit=(id:number)=>id>lesterId(100)&&id<=lesterId(116)?id-lesterId(0):0

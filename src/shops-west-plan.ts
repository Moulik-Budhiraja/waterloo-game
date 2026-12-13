import type {Tenant} from './shops-plan.ts'

// Westmount Place. The unit numbers follow the indoor return between C and D.
// The address point for all of these businesses is at the office block.
export const MARKET=225058918,SHELL=144575025,DQ=1627741156,SWAN=987391965
export const PARK_DENTAL=13336950045,VIVIAN=8034219415,SUBS=1672912638,PEDI=8034219416
export const ZACKS=1654542145,PPX=1627741187,SHORE=14337020510,WEST_PHARM=7030787399
export const GROWERS=9445482267,LOUISIANA=13336950046,YI=1654542160,AGHA=4624349740
const ivory=0xfff9ef,sand=0xe3d5bb,black=0x19171d
export const westEnd:Tenant[]=[
  {id:MARKET,name:'T&T Supermarket',sign:'大統華 T&T Supermarket',back:0x00593c,ink:ivory,style:'market',doors:[[.934,2.069],[.255,2.069]]},
  {id:SHELL,name:'Shell',sign:'Shell',back:0xffd42a,ink:0xd82410,style:'station',doors:[[.422,1.141]]},
  {id:DQ,name:'Dairy Queen Grill & Chill',sign:'DQ Grill & Chill',back:sand,ink:0xd12b29,style:'market',doors:[[.811,1.162]],span:.35},
  {id:SWAN,name:'Red Swan Pizza',sign:'Swan Pizza',back:sand,ink:0x193386,style:'market',doors:[[.728,1.614]],span:1.059},
  {id:PARK_DENTAL,name:'Waterloo Park Dental',sign:'Waterloo Park Dental',back:sand,ink:0x235099,style:'market',doors:[[.329,1.056]],span:.947},
  {id:VIVIAN,name:'Vivian Lee Boutique',sign:'Vivian Lee',sub:'BOUTIQUE',back:sand,ink:0x8b334b,style:'market',doors:[[.319,1.006]],span:.676},
  {id:SUBS,name:'Subway',sign:'SUBWAY',back:sand,ink:0x006034,style:'market',doors:[[.313,1.008]],span:.634},
  {id:PEDI,name:'Pedi N Nails',sign:'PEDI N NAILS',back:sand,ink:0xae3b49,style:'market',doors:[[.376,1.069]],span:.573},
  {id:ZACKS,name:'Zacks',sign:'ZACKS',back:sand,ink:0x382642,style:'market',doors:[[.457,1.185]],span:.376},
  {id:PPX,name:'PPX Reasoning Cave',sign:'PPX',sub:'REASONING CAVE',back:sand,ink:0x272121,style:'market',doors:[[.494,1.196]],span:.412},
  {id:SHORE,name:'SHORE Centre',sign:'SHORE Centre',back:sand,ink:0x245066,style:'market',doors:[[.49,1.075]],span:.424},
  {id:WEST_PHARM,name:'Pharmasave Westmount Place Pharmacy',sign:'Westmount Place Pharmacy',back:sand,ink:0xb21426,style:'market',doors:[[.184,1.542]],span:.932},
  {id:GROWERS,name:'Growers Retail',sign:'GROWERS',sub:'RETAIL',back:sand,ink:0x164430,style:'market',doors:[[.648,1.048]],span:.468},
  {id:LOUISIANA,name:'Popeyes Louisiana Kitchen',sign:'POPEYES',back:sand,ink:0xe45421,style:'market',doors:[[.634,1.101]],span:.469},
  {id:YI,name:'Yi Fang Taiwan Fruit Tea',sign:'一芳',sub:'TAIWAN FRUIT TEA',back:sand,ink:black,style:'market',doors:[[.735,1.058]],span:.406},
  {id:AGHA,name:'Agha Turkish Cuisine',sign:'AGHA TURKISH CUISINE',back:0x302d2e,ink:ivory,style:'market',doors:[[.656,1.273]],span:.465}
]

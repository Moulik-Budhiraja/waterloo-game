import type {Tenant} from './shops-plan.ts'

// The east end of 160 turns into the covered court. Unit 19 opens at
// right angles to D Spot. The next three storefronts face Phillip Street.
export const XIANG=39606017,KISMET=39606014,QING=39606013,SOUPER=39606011
export const AUNTY=39606010,SHAW=520926519,ROOSTER=39606008
export const ZAIKA=39606003,VISION=39606004,POPEYE=39606007,MOLLY=39606016
const ivory=0xfff8e7
export const eastEnd:Tenant[]=[
  {id:XIANG,name:'Xiang Hotpot',sign:'香满楼',sub:'XIANG HOTPOT & SICHUAN CUISINE',back:0xb82c2d,ink:ivory,style:'end',doors:[[.305,1.032]],span:.685,height:1.133},
  {id:KISMET,name:'Kismet Restaurant',sign:'Kismet',sub:'MODERN INDIAN TASTE',back:0x242129,ink:ivory,style:'end',doors:[[.68,1.039]],span:.763,height:1.118},
  {id:QING,name:'Qing Shu Hot Pot',sign:'QING SHU',sub:'HOT POT (MALATANG)',back:0xf6f4f0,ink:0x4e4d60,style:'end',doors:[[.537,1.042]],span:.786,height:1.103},
  {id:SOUPER,name:'Souper Hot Pot & Tea',sign:'SOUPER',sub:'HOT POT & TEA',back:0x1d1b19,ink:0xefad54,style:'end',doors:[[.305,1.061]],span:.811,height:1.117},
  {id:AUNTY,name:'Aunty’s Kitchen & Cluck Clucks',sign:'AUNTY’S KITCHEN',back:0x302e30,ink:0xf2353b,style:'flat',doors:[[.323,1.068],[.274,1.091]],height:1.107},
  {id:SHAW,name:'Shawerma Plus',sign:'Shawerma Plus',back:0x221f21,ink:ivory,style:'flat',doors:[[.726,1.087]],height:1.074},
  {id:ROOSTER,name:'Roosters Fried Chicken & More',sign:'Roosters',back:0xae2118,ink:ivory,style:'flat',doors:[[.347,1.112]],height:1.201,span:.729},
  {id:ZAIKA,name:'Tandoori Zaika',sign:'Tandoori Zaika',back:0x401614,ink:0xffbf47,style:'brick',doors:[[.714,1.061]],height:1.101},
  {id:VISION,name:'University Vision Centre',sign:'University Vision Centre',back:0xf4f7f8,ink:0x185a7a,style:'brick',doors:[[.342,1.091]],height:.953},
  {id:POPEYE,name:'Popeye’s Supplements',sign:'POPEYE’S',sub:'SUPPLEMENTS',back:0x14428a,ink:ivory,style:'brick',doors:[[.661,1.068]],height:1.279},
  {id:MOLLY,name:'Molly Bloom’s Irish Pub',sign:'Molly Bloom’s',sub:'Irish Pub',back:0xb8a692,ink:0x39362e,style:'pavilion',doors:[[.081,1.128]],height:1.337}
]

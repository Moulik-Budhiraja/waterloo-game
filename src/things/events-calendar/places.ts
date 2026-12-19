// Landmark anchors in game metres. An anchor identifies a parcel, never an entrance receipt.
const parcels:Record<string,[string,number,number]>={
  'city-hall':['way-138175760',3988.51,1980.51],
  'waterloo-hall':['way-43250653',1760.85,779.76],
  'university-stadium':['relation-13694855',1010.59,-117.83],
  'centre-square':['way-43352724',4646.8,1704.41],
  'athletic-complex-gym-waterloo':['way-113040012',1280.52,-543.32],
  'laurier-athletic-complex-pool-waterloo':['way-113040012',1280.52,-543.32],
  'sun-life-financial-arena-waterloo-memorial-recreation-complex':['way-1158581701',663.4,568.25],
  perimeter:['way-240741299',1194.4,529.72],
  lazaridis:['way-267589632',1036.97,-615.53],
  square:['way-62299949',1559.16,648.62],
  aud:['way-67791260',6000.45,2597.55],
  market:['market-hall',4717.22,2462]
}
export function location(site:string,date:string){
  const parcel=parcels[site]
  if(!parcel||site==='market'&&date>='2026-07-12')return null
  const [key,east,south]=parcel
  return {id:'landmark-register/sites/'+key,east,south,entranceVerified:false}
}

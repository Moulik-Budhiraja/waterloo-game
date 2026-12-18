import {local,lerp,smooth,type Pt,type Ring} from './geo.ts'

// Coordinates run left to right across the shops when viewed from the parking lot.
// The covered sidewalk extends beyond the windows. The red double sign shares one tenant.
export const plazaYaw=.5
export const plaza=(u:number,v:number):Pt=>local(262,-255,plazaYaw,u,v)
// Lazeez spans 22 and 23. The door beside the fridges is the entrance.
// The other leaf, behind the dining room bin, is fixed in the glazing.
export const lazWindow=-3.389,lazEntrance=2.63
export const northRow=[
  {id:39606057,name:'Rani Chettinad',left:-22.23,right:-15.682,door:-17.899,width:1.041},
  {id:39606054,name:'Seoul Soul',left:-15.682,right:-9.561,door:-12.974,width:1.056},
  {id:39606056,name:'iPotato',left:-9.561,right:-3.535,door:-8.675,width:.984},
  {id:39606058,name:'Lazeez Shawarma',left:-3.535,right:8.475,door:2.47+lazEntrance,width:.944},
  {id:39606059,name:'Williams Fresh Cafe',left:8.475,right:21.247,door:10.364,width:1.889}
]
export const rowFace=-.253
export const front=(u:number,v:number)=>plaza(u,rowFace+v)
export const onRow=(id:number)=>northRow.find(t=>t.id===id)
export function northColumns(id:number,width:number) {
  const cafe=id===39606059,roof=(cafe?2.987:2.108)-rowFace
  const centers=[-width/2+.011]
  if(id===39606058)centers.push(-.005)
  if(cafe)centers.push(width/2+.194)
  return {cafe,roof,centers,depth:cafe?2.775:.086}
}

// The north arcade's hard headers protect the centre ray, but a grazing
// orbit can still put the projecting Seoul Soul cabinet beside the lens.
// Keep the boom under the soffit near the row, giving back height as the
// projected boom clears it. Use the full requested reach for both ends
// of the sweep so a shortened arm doesn't feed back into the next frame.
export function northArcadeLimit(x:number,y:number,z:number,dx:number,dy:number,dz:number,reach:number){
  if(dy<=0||Math.abs(x-262)>40||Math.abs(z+255)>32)return reach
  const [u,v]=local(0,0,-plazaYaw,x-262,z+255)
  const [du,dv]=local(0,0,-plazaYaw,dx*reach,dz*reach)
  // Ends of the straight fascia in storefront.ts, including the logo face.
  const face=2.108+.202+.102
  const gap=Math.max(0,-19.479-Math.max(u,u+du),Math.min(u,u+du)-8.191,
    rowFace-Math.max(v,v+dv),Math.min(v,v+dv)-face)
  // Allow a front-on view from the parking side. Keep a margin for
  // the shoulder and near plane before relaxing a grazing approach.
  // Measure at most one portrait boom out, even when zoomed back.
  const outside=Math.max(gap,v+dv*Math.min(1,5.8/reach)-face-2)
  const underside=7.73+2.295 // north row floor plus soffit height
  const rise=Math.max(.42,underside-.36+.68*outside-y)
  // Round the transition to full extension at low pitch.
  const slope=rise/reach
  const width=Math.min(.09,slope*.72)
  const blend=Math.max(0,width-Math.abs(dy-slope))
  const limited=rise/(Math.max(dy,slope)+blend*blend/(4*width))
  return lerp(limited,reach,Math.max(smooth(2,4,gap),smooth(underside,underside+1,y)))
}

export function rowSurvey(t:typeof northRow[number]):Ring{
  const {left:a,right:b}=t
  const far=rowFace-19.185
  const p:Ring=t===northRow[0]?
    [[a+3.187,rowFace],[b,rowFace],[b,far],[a+1.89,far],[a,far+1.89],[a,rowFace-3.187]]:
    [[a,rowFace],[b,rowFace],[b,far],[a,far]]
  return p.map(([u,v])=>plaza(u,v))
}

// At the west end the gabled entry is a canopy. The restaurant glazing
// behind it continues across the bay to the chamfered west window.
export const cornerYaw=1.19,PHO=39606053,BANH=2039606053
export const corner=(u:number,v:number):Pt=>local(230,-232,cornerYaw,u,v)
export const cornerShop=(id:number)=>id===PHO||id===BANH
export const cornerSurvey=(id:number):Ring=>(id===PHO?
  [[-6.93,-1.69],[9.69,-1.69],[9.69,-20.8],[4.12,-20.8],[-6.21,-20.41],[-14.31,-10.1],[-14.31,-7.85]]:
  [[9.69,-1.69],[16.53,-1.69],[22.68,-9.73],[22.68,-13.18],[13.07,-21.14],[9.69,-20.8]]
).map(([u,v])=>corner(u,v))

// 170 University W, west wing. Entries run from the pharmacy corner
// toward University Avenue. Dimensions are in metres in the storefront frame.
export const SWEET=39606060,CLINIC=39606061,PHARM=39606062,SOWON=39606063,HARVEYS=39606064
export const KABOB=626283190,ALLEY=626283191,ZHANG=2626283191,IZNA=11301408246,FARAH=39606068,INDIAN=2039606069,HAKKA=39606069
export const westYaw=2.454,westWall=7.218,westBack=-9.222
export const west=(u:number,v:number):Pt=>local(230.59,-216.056,westYaw,u,v)
export type Bay={id:number,name:string,left:number,right:number,door:number,width:number,grade:number}
export const westRow:Bay[]=[
  {id:HAKKA,name:'Hakka Nation',left:-85.613,right:-77.525,door:-84.144,width:1.82,grade:5.65},
  {id:INDIAN,name:'Indian Sweet Master',left:-77.525,right:-69.025,door:-70.055,width:1.18,grade:5.67},
  {id:FARAH,name:'Farah Foods',left:-69.025,right:-56.792,door:-62.946,width:1.851,grade:5.79},
  {id:IZNA,name:'Izna Poke Plus',left:-56.792,right:-53.323,door:-54.238,width:1.138,grade:5.88},
  {id:ALLEY,name:'The Alley',left:-53.323,right:-47.803,door:-49.856,width:1.137,grade:5.937},
  {id:ZHANG,name:'Zhangliang Spicy Hotpot',left:-47.803,right:-42.033,door:-46.51,width:1.143,grade:5.995},
  {id:KABOB,name:'Kabob Hut',left:-42.033,right:-35.571,door:-36.649,width:1.197,grade:6.059},
  {id:HARVEYS,name:"Harvey's",left:-35.571,right:-28.339,door:-34.291,width:1.26,grade:6.169},
  {id:SOWON,name:'Sowon',left:-28.339,right:-21.91,door:-23.879,width:1.208,grade:6.281},
  {id:PHARM,name:'Pharmasave',left:-21.91,right:-13.687,door:-16.707,width:1.227,grade:6.358},
  {id:CLINIC,name:'Waterloo Walk-in Clinic',left:-13.687,right:-3.56,door:-8.176,width:1.256,grade:6.467},
  {id:SWEET,name:'Sweet Dreams Teashop',left:-3.56,right:2.41,door:-.262,width:1.121,grade:6.542}
]
export const westBay=(id:number)=>westRow.find(b=>b.id===id)
export function westSurvey({id,left:a,right:b}:Bay):Ring{
  const p:Ring=[[a,westWall],[b,westWall]]
  if(id===SWEET)p.push([5.743,-2.69])
  p.push([b,westBack])
  if(id===HAKKA)p.push([-81.014,westBack],[-85.291,-6.086],[-89.601,1.141],[-89.695,5.602],[-87.246,6.62])
  else p.push([a,westBack])
  return p.map(([u,v])=>west(u,v))
}
export const PIZZA=39606032,CHUNG=39606033,SHINWA=39606029,SUBWAY=39606027,NURI=39606026
export const EAST_FRONT=[CHUNG,PIZZA,SHINWA,SUBWAY,NURI,39606023,39606021,39606020,39606018]
// 160 University W. The 2018 fire separation is still visible on the
// 2026 roof at u=10.1. The posts are mostly on 15-foot centres, with
// shorter end bays. Window planes were fitted separately from the eave.
export const eastYaw=.462,eastFace=.078,eastBack=-18.504
const divisions=[-35.856,-31.408,-26.87,-17.732,-8.568,.663,10.095,14.695,19.27,28.014]
const openings=[-33.817,-28.941,-20.253,-14.539,-.591,2.805,12.298,16.204,21.363]
export const eastBays=EAST_FRONT.map((id,i)=>({
  id,left:divisions[i],right:divisions[i+1],door:openings[i],
  width:[.988,.968,1.056,1.007,.953,1.019,.979,.975,1.072][i],
  grade:[8.254,8.267,8.274,8.295,8.315,8.337,8.359,8.368,8.386][i]
}))
export const eastBay=(id:number)=>eastBays.find(t=>t.id===id)
export const east=(u:number,v:number):Pt=>local(345,-253,eastYaw,u,v)
export function eastSurvey(index:number){
  const {left:a,right:b}=eastBays[index]
  return [east(a,eastFace),east(b,eastFace),east(b,eastBack),east(a,eastBack)]
}
export const covered=(id:number)=>!!(westBay(id)||EAST_FRONT.includes(id))
export const frontage=(id:number)=>!!(covered(id)||onRow(id)||cornerShop(id))

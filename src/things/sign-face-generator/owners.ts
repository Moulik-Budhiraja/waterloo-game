/** The owner chooses the message, operation and lifetime. No fields here are
 * interpreted as permission to move a gate, restrict travel or issue a ticket. */
type Arrow='left'|'right'|'up'|'down'
type Road={pattern:string,restrictionId:string,tab?:string,hand?:string,distance?:number,arrow?:Arrow,message?:string}
type Street={city:'waterloo'|'kitchener',authority:string,streetRuns:string[],reverse:string[],
  district?:string,heritage?:string,crown?:number,bracket?:number[]}
type Destination={name:string,arrow:Arrow,distance?:number,unit?:string}
type Profile={outline:[number,number][],regions:[number,number,number,number][]}
type Lit={window:string,lit:boolean}
export type Content={
  'regulatory-signs':Road
  'warning-signs':Road
  'construction-signs-and-flaggers':Road&{temporaryVariant:string,paddle?:'stop'|'slow'}
  'traffic-signals':{overhead:string,restriction:string,reflectiveBorder:boolean}
  'rail-crossing-signals-and-gates':{strips:string[],warning:string,gateBands:number[]}
  'street-name-signs':Street
  'kitchener-district-and-heritage-street-signs':Street&({district:string}|{heritage:string})
  'highway-guide-signs':{destinations:Destination[],exits:string[],shields:string[],serviceColour:string}
  'bicycle-route-signs':{badge:string,blaze:string,countWindow:string,junction:string}
  'bus-stop-signs':{stopId:string,routes:string[],mark:string,sides:[string,string],schedule:string}
  'parking-signs':{lot:string,arrows:Arrow[],accessible:boolean,permit:string,windows:string[],exceptions:string[]}
  'campus-wayfinding-signs':{campus:string,code:string,map:string,accessibleRoute:string,roomOrLot:string,
    entrance?:string,address?:string,floor?:string,pathNumber?:string}
  'park-and-trail-signs':{stack:number[],facts:{length:number,surface:string,widths:number[],running:number[],cross:number[],amenities:string[]},operator:string,rules:string[]}
  'stormwater-pond-signs':{number:string,address:string,prohibitions:string[],ownership:'city'|'developer'}
  'heritage-plaques-and-markers':{relief:number,copy:string[],attribution:string}
  'city-gateway-signs':Profile
  'neighbourhood-entry-signs':Profile
  'construction-barriers-and-hoarding':{zone:string,art:string,posters:string[]}
  'development-notice-boards':{image:string,dates:string[],contacts:string[]}
  'real-estate-and-boulevard-signs':{listing:string,event:string,riders:string[],stolen:boolean}
  'billboards-and-transit-ads':{campaign:string,panel:string}
  'church-and-school-letter-boards':Lit&{rows:string[]}
  'pylon-and-monument-signs':{slots:(Lit&{tenant:string,price:string})[]}
}
type Triple=[number,number,number]
export type Adoption={ [K in keyof Content]:{
  owner:K,id:string,revision:number,visible:boolean,damage:number,replacement:string|null,content:Content[K],
  // Per-level maxima include overlap. Support counts cover the rest of the prop.
  maximum:Triple,support:Triple
}}[keyof Content]

export function budget(longestMm:number,maximum:Triple,support:Triple,triangles:Triple){
  if(!Number.isFinite(longestMm)||longestMm<=0)throw Error('Invalid panel bounds')
  if(![maximum,support,triangles].every(row=>Array.isArray(row)&&row.length===3&&
    row.every(n=>Number.isSafeInteger(n)&&n>=0))||!maximum.some(Boolean))throw Error('Missing simultaneous maximum or costs')
  const small=longestMm<=500,limits=small?[2000,500,100]:[8000,2000,500]
  const levels=limits.map((limit,i)=>{
    const assembly=triangles[i]+support[i],count=maximum[i]
    if(assembly>limit||!Number.isSafeInteger(assembly*count))throw Error('Over budget assembly L'+i)
    return {count,triangles:assembly*count,ceiling:limit*count,draws:count}
  })
  return {small,levels,peak:levels.reduce((a,l)=>a+l.triangles,0)}
}
export function ownership(input:Adoption,owner:string,mm:number,triangles:Triple){
  if(input.owner!==owner||!input.id?.trim()||!Number.isSafeInteger(input.revision)||input.revision<1||
    !Number.isFinite(input.damage)||input.damage<0||input.damage>1||typeof input.visible!=='boolean'||!input.content)
    throw Error('Invalid sign ownership '+owner)
  return {record:structuredClone(input),cost:budget(mm,input.maximum,input.support,triangles)}
}

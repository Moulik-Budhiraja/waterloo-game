// Master outlines on the 16 px grid. Subpaths knock out counters (even-odd fill).
const disc=(x:number,y:number,r:number)=>
  `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`
const box=(x:number,y:number,w:number,h:number)=>
  `M${x+1} ${y}h${w-2}q1 0 1 1v${h-2}q0 1-1 1h${2-w}q-1 0-1-1v${2-h}q0-1 1-1Z`

const food={
  meal:'M2 1h1.6v4h1.6V1H7v5q0 1.6-1.5 2v7h-2V8Q2 7.6 2 6ZM13 1h1v14h-2.5V9H9C9 5 10 2 13 1Z',
  pizza:'M1 3Q8 0 15 3l-.8 2Q8 2 1.8 5ZM2.5 6.5Q8 4 13.5 6.5L8 15Z'+disc(6.2,7.8,1)+disc(9.9,7.2,.95)+disc(8,10.6,.9),
  burger:'M2 6C2 0 14 0 14 6Z'+box(1,7.5,14,2.5)+'M2 11.5h12Q14 14 12 14H4q-2 0-2-2.5Z',
  sandwich:'M1 10C1 7 7 3 10 1.6q3-1.3 4 1L2 12q-1-.5-1-2ZM3.3 13.2 7 10.3l1.7.4.5-2.1 5.6-4.4Q16 8 10 12T3.3 13.2Z',
  wrap:'M3 5Q1 1 5 2Q8 0 9 2.5Q14 .5 13 5L8 8ZM2.5 6.5 8 10l4.6-3L10 15H6Z',
  noodles:'M2.5 4 14 1l.6 1.8L13 3.2V8h-1.6V3.6L9 4.3V8H7V4.8l-2 .5V8H3ZM1 9.5h14Q14 13 11 14v1H5v-1q-3-1-4-4.5Z',
  hotpot:'M3 5Q4 3 6.5 3V1h3v2Q12 3 13 5ZM1 6.5h14V9h-2q0 3-3 3H6q-3 0-3-3H1ZM5 13.5h6V15H5Z',
  sushi:'M1 8q0-4 3-4h9q2 0 2 4h-4l1-2H10L9 8H6l1-2H5L4 8Z'+box(3,9.5,10,3),
  chicken:'M6 9C4 6 7 1 11 1s5 5 2 8q-3 3-5.5 1.5L5 13q0 2-1.5 2T2 13.7Q.3 13 1.5 11.4q.7-.8 2-.3Z',
  grill:'M1 13.5 3.3 11 2 9l4-3 3.5 4-4 3.5-1-1L2.5 15ZM7 4.8l3.5-3 1.2 1.1L14 1l1 1.6-2 1.9 1.5 1.7-3.6 2.9Z',
  bun:'M1 10Q1 7 4 5l2 3 1.4-1L5.5 3.8 8 2l2.5 1.8L8.6 7 10 8l2-3q3 2 3 5 0 4-7 4t-7-4Z',
  bakery:'M5 3q3-2 6 0l-1 6H6ZM3.5 4 5 10l-3.8 3q-.8-6 2.3-9ZM12.5 4q3.1 3 2.3 9L11 10Z',
  dessert:'M3 7Q2 6 4 5a4 4 0 0 1 8 0q2 1 1 2ZM4.5 8.5h7L8 15Z',
  cafe:'M4 1h2v3H4Zm4 0h2v3H8ZM1 5.5h12q2 0 2 2.5 0 4-4.5 4Q10 14 7 14H5q-4 0-4-4ZM11 7.5V10q2 0 2-1.5 0-1-1-1Z',
  tea:'M3 4h5l1-3h4v1.7h-2.6L10 4h3v2H3ZM4 7.5h8l-1 7.5H5Z',
  pub:'M2 2h12L9 9v4h3v2H4v-2h3V9ZM5.5 4 7 6h2l1.5-2Z'
}

const shopping={
  shop:'M2 14l1-9h1a4 4 0 0 1 8 0h1l1 9q0 1-1 1H3q-1 0-1-1ZM6 5h4a2 2 0 0 0-4 0ZM4.5 7v2h2V7Zm5 0v2h2V7Z',
  grocery:'M1 2h3.5L5 4h10l-1.6 6q-.2 1-1.4 1H5q-1 0-1.2-1L2.6 4H1Z'+disc(6,13.5,1.5)+disc(12,13.5,1.5),
  convenience:'M5 1h6v2H5ZM3 7l2-2.5h5L8 7ZM3 8.5h5V15H3ZM10 7.5l2-3 1 2V15h-3Z',
  clothing:'M1 6 3 3l3-1a2 2 0 0 0 4 0l3 1 2 3-2 2-1.5-1v7h-7V7L3 8Z',
  shoes:'M3 1h6v5H6.5v1.6H9Q10 9.5 13 9.5q2 0 2 2.5H2v-2L3 8ZM2 13.5h13V15H8v-1H6v1H2Z',
  books:'M2 2h12v1.5H5V5h9v1H2ZM1 7.5h12v3H1ZM3 12h12v3H3Z',
  electronics:box(1,2,14,9)+'M3 4v5h10V4ZM7 11h2v1h3v2H4v-2h3Z',
  hardware:'M1 6 6 1q2 0 4 2L8.5 4.5l6.5 7-3 3L6 7 4 9Z',
  furniture:'M3 6V5q0-2 2-2h6q2 0 2 2v1h-2v3H5V6ZM1 8h2.5v2.5h9V8H15v5h-1v1h-2v-1H4v1H2v-1H1Z',
  sports:'M5 9C2 4 11-2 14 3c3 5-3 10-7.5 7.5L3 15l-2-2ZM7 8c2 3 8-2 5-4s-7 2-5 4Z',
  crafts:'M5 8 12.5 1 15 3.5 8 11ZM1 15q1-1 1-3 0-2 2-2l2 2q1 3-5 3Z',
  flowers:'M6 3a2 2 0 0 1 4 0q4 1 1.5 4 0 3-3.5 2Q4 10 4.5 7 2 4 6 3Z'+disc(8,5.5,1.3)+'M7 15Q2 15 2 10q3 0 5 3v-2.5h2V13q2-3 5-3 0 5-5 5Z',
  gifts:'M1 5h3Q1 1 5 1q2 0 3 2 1-2 3-2 4 0 1 4h3v3H1ZM2 9.5h5V14H2Zm7 0h5V14H9Z',
  barber:disc(4,12,3)+disc(4,12,1.25)+disc(12,12,3)+disc(12,12,1.25)+'M5 9l1.8-2.3L3 1q2.5 0 5 4 2.5-4 5-4L9.2 6.7 11 9 9 10 8 8.5 7 10Z',
  optical:'M1 5h5q1 0 1 1h2q0-1 1-1h5v4a3 3 0 0 1-6 0V8H7v1a3 3 0 0 1-6 0ZM3 7v2a1 1 0 0 0 2 0V7Zm8 0v2a1 1 0 0 0 2 0V7Z',
  parcel:'M1 5l7-4 7 4-3 1.6-4-2.3-2 1L10 7.6 8 8.5ZM1 7l6 3.3V15l-6-3.5Zm8 3.3L15 7v4.5L9 15Z'
}

const services={
  pharmacy:'M6 5l2-2C12-1 17 4 13 8l-2 2ZM4.8 6.2l5 5L8 13C4 17-1 12 3 8Z',
  clinic:'M1 1h3v2H3v2a2 2 0 0 0 4 0V3H6V1h3v4q0 3-3 4v1a2.5 2.5 0 0 0 5 0V9a2.5 2.5 0 1 1 2 0v1a4.5 4.5 0 0 1-9 0V9Q1 8 1 5Z',
  dental:'M2 5Q2 0 8 2q6-2 6 3c0 3-1 3-1.5 6Q12 15 10 15L8 9l-2 6q-2 0-2.5-4C3 8 2 8 2 5Z',
  hospital:'M1 14V8h2v4h1V2q0-1 1-1h6q1 0 1 1v10h1V8h2v6ZM5.5 3v6h1.7V7h1.6v2h1.7V3H8.8v2H7.2V3Z',
  bank:'M1 5 8 1l7 4v1H1ZM3 7.5h2V12H3Zm4 0h2V12H7Zm4 0h2V12h-2ZM1 13h14v2H1Z',
  atm:'M1 3q0-1 1-1h12q1 0 1 1v5h-2V5H3v3H1ZM5 6.5h6v4Q11 13 13 15H4q-2-2 0-4Z'+disc(7.5,10.5,1.6),
  washroom:box(1,2,4,6)+'M1 9.5h13q-1 3-5 3.5v2H3v-2q-2-1-2-3.5ZM7 6h8v2H7Z',
  police:'M2 3 8 1l6 2v4q0 5-6 8-6-3-6-8ZM4 4.5V7q0 3.5 4 5.5 4-2 4-5.5V4.5L8 3Z',
  fire:'M1 11h2V8q0-4 4-4V2h3v2q3 1 3 5h2v3H8l-1 2H1ZM7 5.5V9h2V5.5Z',
  library:'M1 3Q4 2 7 4v10q-3-2-6-1Zm8 1q3-2 6-1v10q-3-1-6 1Z',
  school:'M1 14V8l4-2V4l3-3 3 3v2l4 2v6h-5v-3a2 2 0 0 0-4 0v3ZM7 4.5V7h2V4.5Z',
  worship:'M8 1q6 6 0 7-6-1 0-7ZM1 5l2 1 1 4 3 2v3l-5-3ZM15 5l-2 1-1 4-3 2v3l5-3Z',
  'city-hall':'M5 1h9l-2 2.5L14 6H7v3h4v2H3V9h2ZM1 13h14v2H1Z',
  post:'M1 3h14L8 8ZM1 5.5l7 5 7-5V12q0 1-1 1H2q-1 0-1-1Z',
  park:'M7 11H4C.2 11 .1 6 4 5a4 4 0 0 1 8 0C15.9 6 15.8 11 12 11H9v4H7Z',
  field:'M1 13V4q0-1 1-1h9q1 0 1 1v4h-2V5H3v8Z'+disc(12.5,12,2.5)
}

const transport={
  'bus-stop':box(3,1,10,10)+'M5 3v6h6V3ZM7 11h2v2h2v2H5v-2h2Z',
  'ion-station':'M1 5l2-3h10l2 3ZM4 6.5h2V11H4Zm6 0h2V11h-2ZM1 12.5h14V15H1Z',
  'train-station':'M1 15 5 1h2l-.6 3h3.2L9 1h2l4 14h-2.5l-.6-2H4.1l-.6 2ZM6 6l-.5 1.8h5L10 6ZM5 9.5 4.6 11h6.8L11 9.5Z',
  parking:'M4 11V2q0-1 1-1h4a4 4 0 0 1 0 8H6.5v2ZM6.5 3.5v3H9a1.5 1.5 0 0 0 0-3ZM2 13h12v2H2Z',
  garage:'M1 5 8 1l7 4v9h-2V6H3v8H1ZM4.5 14v-4l1-2h5l1 2v4H10v-1H6v1ZM6.5 9.5V11h3V9.5Z',
  'bike-rack':'M1 14V6a3 3 0 0 1 6 0v6h2V6a3 3 0 0 1 6 0v8ZM3 12h2V6a1 1 0 0 0-2 0Zm8 0h2V6a1 1 0 0 0-2 0Z',
  gas:'M1 15v-2h1V3q0-1 1-1h5q1 0 1 1v4q2.5 0 2.5 3a.8.8 0 0 0 1.5 0V6l-2-2 1.4-1.5L15 5v5a2.7 2.7 0 0 1-5.4 0L9 9v4h1v2ZM4 4v3h3V4Z',
  ev:'M2 5h2V1h2v4h3V1h2v4h2v2q0 3-4.5 4Q9 15 13 11l2 1q-6 6-9-1Q2 10 2 7Z',
  repair:'M1 12.5 7 7q-1-6 5-6L9.5 4 12 6.5 15 4q0 6-6 5l-5.5 6Z',
  car:'M1 7h2l1.5-3q.5-1 1.5-1h4q1 0 1.5 1L13 7h2v2h-1v5h-3v-2H5v2H2V9H1ZM6 5 5 7h6l-1-2ZM4 9v1.5h2V9Zm6 0v1.5h2V9Z',
  van:'M1 12V4q0-1 1-1h9l4 5v4ZM10 5v3h3l-2-3Z'+disc(4,13.5,1.5)+disc(12,13.5,1.5),
  truck:'M1 2h7v9H1ZM10 6h3l2 3v2h-5Z'+disc(4,13,1.8)+disc(12,13,1.8),
  bicycle:'M4 8 5 6 4 4h3l.5 1h2L9 2h3v2h-1l1 4a3 3 0 1 1-3 3H7a3 3 0 1 1-3-3ZM6.5 7 8 9l1.5-2Z'+disc(4,11,1.5)+disc(12,11,1.5),
  bus:box(2,1,12,12)+'M6 2.5V4h4V2.5ZM4 5.5V9h8V5.5ZM4 10.5V12h2v-1.5Zm6 0V12h2v-1.5ZM3 13h3v2H3Zm7 0h3v2h-3Z',
  tram:'M4 3.5 8 1l4 2.5L9 6h4l-1 7-4 2-4-2-1-7h4ZM6.5 3.5 8 4.6l1.5-1.1L8 2.4ZM5 8l.5 2.5h5L11 8Z',
  motorcycle:'M1 6h5l1-1h2L8 2h4v2h-1l2 4-2 1-2 3H7L5 8H1Z'+disc(3.5,11.5,2.5)+disc(12.5,11.5,2.5)
}

const personal={
  home:'M1 7 8 1l7 6v2h-2v6h-4v-5H7v5H3V9H1Z',
  property:'M1 6a5 5 0 1 1 10 0l-.4 1.6 4.4 4.3V15h-3v-2h-2v-2H8.5l-.8-.4A5 5 0 0 1 1 6Z'+disc(5,5,1.8),
  person:disc(8,4.5,3.5)+'M2 15v-1q0-5 6-5t6 5v1Z',
  group:disc(5,5,3)+disc(12,6.5,2.2)+'M1 14v-1a4.5 4.5 0 0 1 9 0v1ZM11 10q4 0 4 4h-3Z',
  contact:box(2,1,10,14)+disc(7,5.5,2)+'M4 12q0-3 3-3t3 3Z'+box(13,2,2,3)+box(13,7,2,3),
  commitment:'M2 3h2V1h2v2h4V1h2v2h2v11q0 1-1 1H3q-1 0-1-1ZM4 7v6h8V7Z'+box(8,8,3,3),
  waypoint:'M3 1l12 4-10 4v6H3Z',
  campus:'M1 6 8 2l7 4-7 3ZM4 9l4 2 4-2v3q-4 3-8 0Zm9-1h2v6h-2Z',
  water:'M1 5Q4 2 8 4t7-1v3q-3 3-7 1T1 8ZM1 11q3-3 7-1t7-1v3q-3 3-7 1t-7 1Z',
  place:'M2.5 6.5a5.5 5.5 0 1 1 11 0Q13.5 10 8 15 2.5 10 2.5 6.5Z'+disc(8,6.5,2.5)
}

const phone={
  work:'M1 8V5q0-1 1-1h3V2q0-1 1-1h4q1 0 1 1v2h3q1 0 1 1v3H9v3H7V8ZM7 3v1h2V3ZM1 9.5h4V13h6V9.5h4V13q0 1-1 1H2q-1 0-1-1Z',
  wallet:'M1 5q0-1 .9-1.2L12 1v4h2q1 0 1 1v2H8v5h7v1q0 1-1 1H2q-1 0-1-1ZM5 5h5V3.5ZM3 7v6h3V7ZM10 9.5h5v2h-5Z',
  listings:'M1 7l2-5h10l2 5q-2 2-4.5 0Q8 9 5.5 7 3 9 1 7ZM2 9h2v4h2v-3h4v3h2V9h2v6H2Z',
  map:'M1 3l5-2 4 2 5-2v12l-5 2-4-2-5 2ZM3 4.5V12l2-.8V3.7Zm4-.8v7.6l2 1V4.7Zm4 1v7.6l2-.8V4Z',
  weather:'M4 13a3 3 0 0 1 0-6 4 4 0 0 1 8 0 3 3 0 0 1 0 6Z',
  activity:'M1 7h3l2-6h1.5l2.4 9 1.3-3H15v2h-2.5L10 15H9L6.6 6 5.5 9H1Z'
}

const groups={food,shopping,services,transport,personal,phone}
const labels=new Map(Object.entries({
  cafe:'Café',atm:'ATM',fire:'Fire station',police:'Police station',worship:'Place of worship',home:'My home',
  listings:'Local listings',gas:'Gas station',ev:'EV charging','ion-station':'ION station',field:'Sports field',
  post:'Post office',meal:'Restaurant',work:'Find work'
}))
const filters={
  services:['gas','ev','repair'],transit:['bus-stop','ion-station','train-station','bus','tram'],
  parking:['parking','garage','bike-rack','ev'],washrooms:['washroom'],atms:['atm'],hospitals:['hospital'],
  properties:['home','property'],commitments:['commitment']
}
export type Icon=Readonly<{key:string,label:string,group:string,tags:readonly string[],path:string}>
const catalogue=Object.freeze(Object.entries(groups).flatMap(([group,paths])=>
  Object.entries(paths).map(([key,path])=>{
    const label=labels.get(key)??key[0].toUpperCase()+key.slice(1).replaceAll('-',' ')
    const tags=[group]
    for(const [tag,keys] of Object.entries(filters))if(keys.includes(key))tags.push(tag)
    return Object.freeze({key,label,group,tags:Object.freeze(tags),path})
  })))
const byKey=new Map(catalogue.map(icon=>[icon.key,icon]))
export function validate(){
  if(catalogue.length!==80||byKey.size!==80||new Set(catalogue.map(i=>i.path)).size!==80||
    new Set(catalogue.map(i=>i.label)).size!==80||catalogue.some(i=>!/^[a-z-]+$/.test(i.key)||
      !/^M[MmLlHhVvCcSsQqTtAaZz\d. -]+Z$/.test(i.path)))throw Error('Invalid map icon catalogue')
}
export function lookup(key:string):Icon|undefined{return byKey.get(key)}
export function list(tag?:string):readonly Icon[]{
  return tag===undefined?catalogue:Object.freeze(catalogue.filter(i=>i.tags.includes(tag)))
}

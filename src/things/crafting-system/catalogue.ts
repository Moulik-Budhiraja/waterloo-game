import {bin,check,integer,valid,volume,type Definition} from '../inventory-and-ownership/graph.ts'
import {range,shelf,type Effect} from './recipes.ts'
import {channels,type Channel} from './stock.ts'
import {disciplines,strokes,validLevel,type Discipline,type Need,type Tool} from './rules.ts'

// Mass in grams and lengths in millimetres. Wood lengths run along the grain.
// The one list of what a recipe can ask for and what stock can be, for every material owner.
export const kinds={mass_g:'number',length_mm:'number',width_mm:'number',thickness_mm:'number',
  voltage_v:'number',power_w:'number',form:'string',material:'string',foodSafe:'boolean',reclaimed:'boolean',sound:'boolean',
  usable_mass_g:'number',usable_length_mm:'number',density_kg_m3:'number',area_mass_g_m2:'number',section_mm2:'number',diameter_um:'number',
  heat_class_c:'number',voltage_mv:'number',speed_rpm:'number',analog_inputs:'number',
  species:'string',face_species:'string',core:'string',polymer:'string',clarity:'string',flexibility:'string',weave:'string',treatment:'string',
  ingredient:'string',food_group:'string',socket:'string',function:'string',senses:'string',interface:'string',
  wood:'boolean',solid:'boolean',sheet:'boolean',sawable:'boolean',magnetic:'boolean',conductive:'boolean',insulated:'boolean',stretch:'boolean',
  rechargeable:'boolean',programmable:'boolean'} as const
// These come from the inventory definition, so no material can claim others.
const measured=new Set(['mass_g','length_mm','width_mm','thickness_mm'])
export type Property=keyof typeof kinds
type Value=string|number|boolean
export type Bound=Value|{min?:number,max?:number}
export type Material={id:string,name:string,rarity:'common'|'uncommon'|'rare',sources:string[],channels?:Channel[],def:Definition,
  properties:Partial<Record<Property,Value>>}
export type Slot={id:string,name:string,source:string,require:Partial<Record<Property,Bound>>,retain?:boolean}
export type Route={id:string,name:string,verb:string,discipline:Discipline,difficulty:number,families:string[],needs:Need[],slots:Slot[],loss:string,
  // The worker only loads it. The station does the rest.
  machine?:boolean}
// A bay result stands on the floor of the station's bay. Everything else goes into its output store.
export type Product={id:string,name:string,def:Definition,use:string,effect:Effect,output?:'bay',routes:Route[]}
export type Point=Readonly<{x:number,y:number,z:number}>
// A running job follows run, and a finished piece follows collect. Both may differ from new work.
export type Sample={open:boolean,power:boolean,permitted:boolean,tip?:number,run?:boolean,collect?:boolean}
// The finished vehicle comes in from the exit and rests at position, both on the floor.
export type Bay={position:Point,yaw:number,exit:Point}
export type Station={
  // The real machine or bench behind it, when two owners could describe the same one.
  equipment?:string,
  id:string,family:string,place:{anchor:string,city:string,room:string,level:number},base:Point,point:Point,
  slots:number,tools:Tool[],input:{unit:string,slot:string},output:{unit:string,slot:string},
  // Where a loaded machine keeps its stock. The input store unless named.
  deposit?:{unit:string,slot:string},bay?:Bay,
  // A refundable deposit held by the owner in exchange for access.
  rental?:{owner:string,cents:number},
  // Canonical specialist terms. Undefined leaves the ordinary bill unchanged.
  process?:(request:{actor:string,station:string,product:string,route:string,units:readonly string[],pinned?:string,loaded?:boolean})=>
    {drawing:string,beneficiary?:string}|{reason:string}|undefined
  settle?:(actor:string,receipt:{item:string}|{drawing:string},transfer:()=>boolean)=>boolean
  // Seconds this station needs for one run of a machine route.
  run?:(product:string,route:string)=>number|undefined,
  // Read before every stroke. The tip is the tool's distance from the work point in metres.
  guard?:(actor:string,job:string)=>string|{contact:()=>boolean,release:()=>void}
  sample?:(actor:string,stroke:number)=>Sample|undefined
}
export type Work={actor:string,unit:string,use:string,effect:Effect,quality:number,grade:string}
// Something a finished piece works on. It takes stirring unless it names another
// use, and it can narrow that to one kind of thing with on.
export type Target={id:string,use?:string,on?:string,read:()=>{open:boolean,point:Point}|undefined,mix:(event:Work)=>void}
// The owner of a result's specialist behaviour. It replaces the base action on that ID.
export type Binding={id:string,refuse?:(event:Work)=>string|undefined,act:(event:Work)=>void,
  // False when the owner keeps its own wear, portions or effect curve.
  wear?:boolean}

export type Vessel=Target
const exactly=(n:number)=>({min:n,max:n})
const hardwood={material:'hardwood',foodSafe:true,sound:true} as const
const base:Material[]=[
  {id:'hardwood-blank',name:'hardwood blank',rarity:'common',sources:['lumber retailer','workshop offcuts'],
    def:{kind:'hardwood-blank',mass:200,size:[310,50,20]},properties:{...hardwood,form:'blank',reclaimed:false}},
  {id:'hardwood-rail',name:'reclaimed hardwood rail',rarity:'common',sources:['reuse store','broken chair'],
    def:{kind:'hardwood-rail',mass:260,size:[400,50,20]},properties:{...hardwood,form:'rail',reclaimed:true}},
  {id:'print-filament',name:'PETG filament',rarity:'common',sources:['electronics retailer','print room leftovers'],
    def:{kind:'print-filament',mass:30,size:[120,120,20]},properties:{form:'filament',material:'petg',sound:true}},
  {id:'polypropylene-offcut',name:'polypropylene offcut',rarity:'common',sources:['packaging supplier','sign shop offcuts'],
    def:{kind:'polypropylene-offcut',mass:40,size:[150,80,4]},properties:{form:'sheet',material:'polypropylene',sound:true}},
  ...([
    ['steel-kart-frame','steel kart frame','uncommon',['kart track surplus','metal shop order'],18000,[1500,700,250],{form:'kart-frame',material:'steel'}],
    ['aluminium-kart-frame','aluminium kart frame','uncommon',['student team surplus','metal shop order'],14000,[1500,700,250],{form:'kart-frame',material:'aluminium'}],
    ['kart-wheel','kart wheel module','common',['garden tractor','kart parts retailer'],3000,[280,280,130],{form:'wheel-module'}],
    ['kart-steering','kart steering unit','common',['scrapped kart','kart parts retailer'],5000,[700,350,300],{form:'steering-unit'}],
    ['kart-brake','kart brake unit','common',['scrapped motorcycle','kart parts retailer'],4000,[300,250,200],{form:'brake-unit'}],
    ['kart-seat','kart seat','common',['scrapped kart','furniture retailer'],3000,[450,420,400],{form:'seat'}],
    ['drive-motor','48 V drive motor','rare',['intact e-bike or mobility scooter','student team surplus with access'],8000,[260,200,200],{form:'drive-motor',voltage_v:48,power_w:1000}],
    ['drive-battery','48 V battery','uncommon',['e-bike shop','student team surplus'],10000,[400,220,250],{form:'drive-battery',voltage_v:48}],
    ['motor-controller','48 V motor controller','uncommon',['e-bike shop','electronics specialist'],2000,[220,160,90],{form:'motor-controller',voltage_v:48,power_w:1000}],
    ['fitting-pack','fitting pack','common',['hardware store','scrapped kart'],1000,[200,150,80],{form:'fitting-pack'}]
  ] as const).map(([id,name,rarity,sources,mass,size,properties]):Material=>({id,name,rarity,sources:[...sources],
    def:{kind:id,mass,size:[...size]},properties:{...properties,sound:true}}))
]
export const materials:Material[]=[...base.map(m=>({...m,channels:channels(m)})),...shelf]
// Both kart builds share everything but the frame. The fittings disappear into the
// joints, so the shell weighs what they did and every other part keeps its identity.
const shared:Slot[]=[
  ...['front left','front right','rear left','rear right'].map((where):Slot=>({id:'wheel-'+where.replace(' ','-'),name:where+' wheel module',
    source:'Garden tractors and kart retailers',require:{form:'wheel-module',sound:true,mass_g:exactly(3000)},retain:true})),
  {id:'steering',name:'steering unit',source:'Scrapped karts and kart retailers',require:{form:'steering-unit',sound:true,mass_g:exactly(5000)},retain:true},
  {id:'brake',name:'brake unit',source:'Scrapped motorcycles and kart retailers',require:{form:'brake-unit',sound:true,mass_g:exactly(4000)},retain:true},
  {id:'seat',name:'seat',source:'Scrapped karts and furniture retailers',require:{form:'seat',sound:true,mass_g:exactly(3000)},retain:true},
  {id:'motor',name:'48 V motor of at least 1000 W',source:'An intact e-bike, or a student team with parts to spare',
    require:{form:'drive-motor',sound:true,mass_g:exactly(8000),voltage_v:48,power_w:{min:1000}},retain:true},
  {id:'battery',name:'48 V battery',source:'E-bike shops and student teams',require:{form:'drive-battery',sound:true,mass_g:exactly(10000),voltage_v:48},retain:true},
  {id:'controller',name:'48 V controller of at least 1000 W',source:'E-bike shops and electronics specialists',
    require:{form:'motor-controller',sound:true,mass_g:exactly(2000),voltage_v:48,power_w:{min:1000}},retain:true},
  {id:'fittings',name:'fitting pack',source:'Hardware stores',require:{form:'fitting-pack',sound:true,mass_g:exactly(1000)}}
]
const kart=(id:string,name:string,material:string,mass:number,level:number,verb:string):Route=>({id,name,verb,discipline:'metal',difficulty:5,
  families:['vehicle-bay'],loss:'fittings',
  needs:[{capability:'assembly',level:2},{capability:'electrical-testing',level:2},{capability:'metal-joining',level,works:'frame'}],
  slots:[{id:'frame',name:material+' kart frame',source:material==='steel'?'Kart track surplus and metal shops':'Student team surplus and metal shops',
    require:{form:'kart-frame',material,sound:true,mass_g:exactly(mass)},retain:true},...shared]})
const mount=(kind:string)=>{const {size,mass}=materials.find(m=>m.id===kind)!.def;return bin([...size],mass,1)}
export const products:Product[]=[{
  id:'wooden-spoon',name:'wooden spoon',use:'stir',effect:{on:'pot',field:'mixed',by:1},def:{kind:'wooden-spoon',mass:60,size:[300,45,16]},
  routes:[
    {id:'blank',name:'Carve a blank',verb:'Carve',discipline:'wood',difficulty:1,families:['wood-bench'],
      needs:[{capability:'carving',level:1}],loss:'wood',
      slots:[{id:'wood',name:'hardwood blank',source:'Lumber retailers and workshop offcuts',
        require:{...hardwood,form:'blank',mass_g:{min:200},length_mm:{min:310},width_mm:{min:50},thickness_mm:{min:20}}}]},
    {id:'rail',name:'Saw and carve a chair rail',verb:'Saw and carve',discipline:'wood',difficulty:1,families:['wood-bench'],
      needs:[{capability:'saw',level:1,covers:'wood'},{capability:'carving',level:1}],loss:'wood',
      slots:[{id:'wood',name:'reclaimed hardwood rail',source:'Broken chairs and reuse stores',
        require:{...hardwood,form:'rail',reclaimed:true,mass_g:{min:260},length_mm:{min:400},width_mm:{min:50},thickness_mm:{min:20}}}]}
  ]
},{
  id:'cable-clip',name:'cable clip',use:'fasten',effect:{on:'cable',field:'loose',by:1},def:{kind:'cable-clip',mass:20,size:[60,30,15]},
  routes:[
    {id:'print',name:'Print it',verb:'Print',discipline:'printing',difficulty:2,families:['3d-printer'],machine:true,
      needs:[{capability:'printing',level:1}],loss:'filament',
      slots:[{id:'filament',name:'PETG filament',source:'Electronics retailers and print rooms',
        require:{form:'filament',material:'petg',sound:true,mass_g:{min:30}}}]},
    {id:'laser',name:'Cut and fold a sheet offcut',verb:'Laser cut',discipline:'digital',difficulty:2,families:['laser-cutter'],machine:true,
      needs:[{capability:'laser-cutting',level:2,covers:'sheet'}],loss:'sheet',
      slots:[{id:'sheet',name:'polypropylene offcut',source:'Packaging suppliers and sign shops',
        require:{form:'sheet',material:'polypropylene',sound:true,mass_g:{min:40},length_mm:{min:120},width_mm:{min:60}}}]}
  ]
},{
  id:'go-kart',name:'go-kart',use:'drive',effect:{on:'track',field:'distance',by:100},output:'bay',def:{kind:'go-kart',mass:1000,size:[1600,1000,850],bins:{
    frame:mount('steel-kart-frame'),steering:mount('kart-steering'),brake:mount('kart-brake'),seat:mount('kart-seat'),motor:mount('drive-motor'),
    battery:mount('drive-battery'),controller:mount('motor-controller'),
    ...Object.fromEntries(shared.filter(s=>s.id.startsWith('wheel')).map(s=>[s.id,mount('kart-wheel')]))
  }},
  routes:[kart('steel','Weld a steel frame','steel',18000,2,'Assemble'),kart('aluminium','Weld an aluminium frame','aluminium',14000,3,'Assemble')]
},...range]

// A closed list, so an operation nobody has reviewed cannot be registered.
const actions=new Set(products.map(p=>p.use)),grammar=/^[a-z]+(-[a-z]+)*$/
const banned=/\b(guns?|rifles?|pistols?|revolvers?|shotguns?|firearms?|silencers?|suppressors?|muzzles?|receivers?|ammo|ammunition|bullets?|cartridges?|triggers?|conversion|shoot|fire (rounds|shots)|grenades?|explosives?|bombs?|detonators?|gunpowder)\b/
const words=(...list:(string|undefined)[])=>banned.test(list.join(' ').toLowerCase().replaceAll(/[-_/]/g,' '))
const defined=(d:Definition):boolean=>words(d.kind,d.use,d.socket,...Object.keys(d.bins??{}))
export const forbidden=(p:Product)=>!actions.has(p.use)||defined(p.def)||words(p.id,p.name,p.use,p.effect?.on,p.effect?.field,
  ...p.routes.flatMap(r=>[r.id,r.name,r.verb,...r.families,...r.needs.map(n=>n.capability),
    ...r.slots.flatMap(s=>[s.id,s.name,...Object.values(s.require).filter(v=>typeof v==='string')])]))
export const suspect=(m:Material)=>defined(m.def)||words(m.id,m.name,...Object.values(m.properties).filter(v=>typeof v==='string'))
// Two results are the same thing when they do the same job by the same amount in the same place.
export const purpose=(p:Product)=>JSON.stringify([p.use,p.effect.on,p.effect.field,p.effect.by,p.effect.portions??0,p.def.bins?.main?.grams??0])

export function properties(m:Material,def:Definition):Partial<Record<Property,Value>>{
  const [length_mm,width_mm,thickness_mm]=def.size
  return {...m.properties,mass_g:def.mass,length_mm,width_mm,thickness_mm}
}
export function fits(slot:Slot,m:Material,def:Definition){
  const have=properties(m,def)
  return (Object.entries(slot.require) as [Property,Bound][]).every(([name,want])=>{
    const value=have[name]
    if(value===undefined)return false
    return typeof want==='object'?typeof value==='number'&&value>=(want.min??-Infinity)&&value<=(want.max??Infinity):value===want
  })
}
const finite=(p:Point)=>!!p&&[p.x,p.y,p.z].every(Number.isFinite)
export function checkMaterial(m:Material){
  check(valid(m.id)&&valid(m.name)&&m.def.kind===m.id&&['common','uncommon','rare'].includes(m.rarity)&&m.sources.length&&m.sources.every(valid),'material')
  check(!suspect(m),'prohibited')
  check(!m.channels||m.channels.length&&m.channels.every(c=>valid(c.from)&&['retail','salvage','specialist','constrained','made'].includes(c.kind)),'source')
  integer(m.def.mass,1);volume(m.def.size)
  for(const [name,value] of Object.entries(m.properties))
    check(Object.hasOwn(kinds,name)&&!measured.has(name)&&typeof value===kinds[name as Property]&&
      (typeof value!=='number'||Number.isSafeInteger(value)&&value>=(name==='analog_inputs'?0:1)),'property')
}
export function checkProduct(p:Product){
  // An unknown use fails closed, so a renamed gun or an inert token cannot register.
  check(valid(p.id)&&valid(p.name)&&p.def.kind===p.id&&actions.has(p.use)&&p.effect&&grammar.test(p.effect.on)&&grammar.test(p.effect.field)&&(p.output===undefined||p.output==='bay')&&(p.use==='drive')===(p.output==='bay'),'result')
  check(!forbidden(p),'prohibited')
  integer(p.effect.by,1);if(p.effect.portions!==undefined)integer(p.effect.portions,1)
  check((p.use==='eat')===(p.effect.portions!==undefined)&&(p.use!=='wear'||p.def.socket===p.effect.on)&&(p.use!=='store'||!!p.def.bins?.main),'use')
  // Everything but a bay result has to be something a person can pick up.
  check(p.output==='bay'||p.def.mass<=20000&&Math.max(...p.def.size)<=1200,'size')
  integer(p.def.mass,1);volume(p.def.size)
  check(p.routes.length>=2&&new Set(p.routes.map(r=>r.id)).size===p.routes.length,'routes')
  const methods=new Set<string>()
  for(const r of p.routes){
    check(valid(r.id)&&valid(r.name)&&valid(r.verb)&&disciplines.includes(r.discipline)&&Number.isInteger(r.difficulty)&&
      r.difficulty>=1&&r.difficulty<=strokes.length&&r.families.length&&r.needs.length,'route')
    check(r.slots.length>=1&&r.slots.length<=32&&new Set(r.slots.map(s=>s.id)).size===r.slots.length,'slots')
    const lost=r.slots.find(s=>s.id===r.loss)
    check(lost&&!lost.retain,'loss')
    // A whole part needs its own mount on the result.
    check(r.slots.every(s=>!s.retain||p.def.bins?.[s.id]?.count===1),'mount')
    for(const n of r.needs){
      validLevel(n.level,1)
      check(valid(n.capability)&&[n.covers,n.works].every(id=>id===undefined||r.slots.some(s=>s.id===id)),'capability')
    }
    for(const s of r.slots){
      check(valid(s.name)&&valid(s.source)&&Object.keys(s.require).length,'slot')
      for(const [name,want] of Object.entries(s.require)){
        check(Object.hasOwn(kinds,name),'unit')
        const type=kinds[name as Property]
        if(want&&typeof want==='object'){
          check(type==='number'&&(want.min!==undefined||want.max!==undefined),'unit')
          for(const n of [want.min,want.max])if(n!==undefined)integer(n)
          check((want.min??0)<=(want.max??Infinity),'range')
        }else check(typeof want===type&&(type!=='number'||Number.isSafeInteger(want)),'unit')
      }
    }
    const method=JSON.stringify([r.needs,r.slots.map(s=>s.require)])
    check(!methods.has(method),'duplicate route')
    methods.add(method)
  }
}
export function checkStation(s:Station){
  check(valid(s.id)&&valid(s.family)&&valid(s.place.anchor)&&valid(s.place.city)&&valid(s.place.room)&&
    Number.isSafeInteger(s.place.level)&&finite(s.base)&&finite(s.point),'station')
  integer(s.slots,1);check(s.equipment===undefined||valid(s.equipment),'equipment')
  check(new Set(s.tools.map(t=>t.id)).size===s.tools.length,'tools')
  for(const t of s.tools){
    check(valid(t.id)&&valid(t.capability));validLevel(t.level,0)
    if(t.maxLength!==undefined)integer(t.maxLength,1)
  }
  if(s.bay)check(finite(s.bay.position)&&finite(s.bay.exit)&&Number.isFinite(s.bay.yaw),'bay')
  if(s.rental){check(valid(s.rental.owner),'rental');integer(s.rental.cents,1)}
  for(const store of [s.input,s.output,s.deposit??s.input])check(valid(store.unit)&&valid(store.slot),'store')
}

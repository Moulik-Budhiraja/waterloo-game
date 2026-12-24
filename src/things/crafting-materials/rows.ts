import {resolve,type Reference} from '../localized-text-system/index.ts'
import type {Material} from '../crafting-system/catalogue.ts'
import type {Box} from '../inventory-and-ownership/graph.ts'
import type {Property,Value} from './properties.ts'
import {camel} from './messages.ts'

// One indivisible kind of stock. The fields it shares with a crafting material
// keep that owner's names and units, and def is the inventory's own definition.
export type Definition=Omit<Material,'channels'|'properties'>&{
  revision:number,family:string,variant:string,
  // 1 to 4 lengths or portions. The last four families only come in 1.
  scale:number,cents:number,title:Reference,properties:Partial<Record<Property,Value>>,uses:string[]}
type Row={slug:string,grams:number,cents:number,tier:'C'|'U'|'R',properties?:Definition['properties'],sources?:string,uses?:string,size?:Box}
type Family={size?:Box,properties?:(row:Row,k:number)=>Definition['properties'],sources?:string,uses?:string,rows:Row[],scales?:number}
const tiers={C:'common',U:'uncommon',R:'rare'} as const
const row=(slug:string,grams:number,cents:number,tier:Row['tier'],properties?:Row['properties'],extra:Partial<Row>={}):Row=>({slug,grams,cents,tier,...extra,...(properties?{properties}:{})})

// Species, solid density in kg/m³, cents and tier. A 500 cm³ board weighs half its density in grams.
const timber=([['eastern-white-pine',400,60,'C'],['white-spruce',450,65,'C'],['douglas-fir',500,80,'C'],['yellow-poplar',450,100,'U'],
  ['yellow-birch',650,130,'U'],['sugar-maple',700,160,'U'],['white-oak',750,200,'R'],['black-walnut',600,180,'U']] as const)
const softwood=new Set(['eastern-white-pine','white-spruce','douglas-fir'])
const food=(slug:string,cents:number,tier:Row['tier'],group:string,uses:string,garden=false)=>
  row(slug,100,cents,tier,{ingredient:slug,food_group:group},{uses,...(garden?{sources:'grocer market garden'}:{})})

export const families:Readonly<Record<string,Family>>={
  lumber:{size:[250,100,20],sources:'lumber-yard construction-remnants dismantled-furniture processed-timber',uses:'shelves handles frames',
    rows:timber.map(([slug,density,cents,tier])=>row(slug,density/2,cents,tier,
      {species:slug,material:softwood.has(slug)?'softwood':'hardwood',wood:true,solid:true,sawable:true,density_kg_m3:density}))},
  plywood:{size:[250,200,3],sources:'lumber-yard panel-furniture construction-remnants maker-offcuts',uses:'signs case-panels',
    rows:timber.map(([slug,,cents,tier])=>row(slug,90,cents,tier,
      {face_species:slug,material:'plywood',core:'bonded',wood:true,solid:false,sheet:true,sawable:true,density_kg_m3:600}))},
  metal:{size:[100,50,2],sources:'wreck-body appliance-salvage metal-shop construction-remnants',uses:'brackets frames',rows:[
    row('mild-steel',78,20,'C',{material:'steel',sheet:true,magnetic:true}),row('aluminium',27,35,'U',{material:'aluminium',sheet:true,magnetic:false})]},
  // The coil box says nothing about how much wire is on it.
  wire:{size:[20,80,80],sources:'wreck-harness appliance-salvage electronics-salvage hardware-store',uses:'jumpers coils',
    properties:(_,k)=>({usable_length_mm:1000*k}),rows:[row('copper',9,25,'C',{material:'copper',section_mm2:1,conductive:true,insulated:false})]},
  plastic:{size:[100,100,2],sources:'maker-offcuts hardware-store',uses:'covers templates',rows:([['acrylic',24,45,'C','clear'],['hdpe',19,30,'U','opaque'],['polycarbonate',24,70,'U','clear']] as const)
    .map(([slug,grams,cents,tier,clarity])=>row(slug,grams,cents,tier,{material:slug,polymer:slug,sheet:true,clarity}))},
  filament:{size:[25,100,100],sources:'printing-room specialist-supplier',uses:'printed-cases brackets',properties:(_,k)=>({usable_mass_g:100*k}),
    rows:([['pla',250,'C','low',50],['petg',300,'U','medium',70],['tpu-95a',450,'R','high',80]] as const).map(([slug,cents,tier,flexibility,heat])=>
      row(slug,100,cents,tier,{material:slug.split('-')[0],polymer:slug,diameter_um:1750,flexibility,heat_class_c:heat},
        flexibility==='high'?{uses:'printed-cases brackets flexible-feet'}:{}))},
  fabric:{size:[500,200,1],sources:'textile-shop sewing-room dismantled-garment',uses:'patches clothing bags',
    rows:([['cotton-plain-weave',150,50,'C'],['polyester-knit',200,60,'C'],['cotton-denim',350,90,'U'],['cotton-canvas',400,110,'U']] as const).map(([slug,area,cents,tier])=>{
      const [material,...weave]=slug.split('-')
      return row(slug,area/10,cents,tier,{material,weave:weave.join('-'),stretch:weave[0]==='knit',area_mass_g_m2:area})
    })},
  glass:{sources:'glazier recovered-cabinet',uses:'picture-fronts panes',rows:([['thin',2,50,60,'C'],['thick',4,100,100,'U']] as const).map(([slug,mm,grams,cents,tier])=>
    row(slug,grams,cents,tier,{material:'glass',sheet:true,clarity:'clear',treatment:'annealed'},{size:[100,100,mm]}))},
  food:{size:[40,80,100],sources:'grocer market',properties:(_,k)=>({usable_mass_g:100*k}),rows:[
    food('flour',15,'C','grain','batter'),food('oats',25,'C','grain','porridge'),food('rice',30,'C','grain','bowls'),food('sugar',20,'C','sweetener','desserts'),
    food('milk',35,'C','dairy','sauces'),food('butter',120,'C','dairy','sauces'),food('apple',40,'C','fruit','fillings',true),food('carrot',30,'C','vegetable','soup',true),
    food('pear',55,'U','fruit','fillings',true),food('tomato',60,'U','vegetable','soup',true),food('potato',35,'U','vegetable','soup',true),food('cheddar',180,'U','dairy','sauces'),
    food('lentils',45,'U','plant-protein','bowls'),food('chicken',160,'U','animal-protein','bowls'),food('mushroom',140,'U','fungus','soup'),food('maple-syrup',280,'R','sweetener','desserts')]},
  battery:{scales:1,sources:'handheld-electronics hardware-store',uses:'lights controllers',rows:[
    row('aa-alkaline',23,90,'C',{material:'alkaline',socket:'AA',voltage_mv:1500,rechargeable:false},{size:[51,15,15]}),
    row('aaa-alkaline',12,85,'C',{material:'alkaline',socket:'AAA',voltage_mv:1500,rechargeable:false},{size:[45,11,11]}),
    row('rechargeable-aa',28,350,'U',{socket:'AA',voltage_mv:1200,rechargeable:true},{size:[51,15,15]}),
    row('vehicle-lead-acid',15000,12500,'R',{material:'lead-acid',socket:'vehicle',voltage_mv:12000,rechargeable:true},{size:[240,175,190],sources:'wreck-battery auto-supplier',uses:'vehicle-builds'})]},
  // The micro gearmotor's 34 mm counts the shaft, and its 9.5 g is rounded up.
  motor:{scales:1,rows:([['micro-gearmotor',[34,12,10],6000,310,10,1600,'C','toy-salvage','moving-toys'],['fan-motor',[40,40,20],5000,3000,35,500,'U','appliance-salvage','cooling-fans'],
    ['drive-motor',[80,40,40],12000,900,250,2000,'U','auto-salvage','carts'],['precision-gearmotor',[50,30,30],6000,100,95,4200,'R','lab-leftovers','positioning-rigs']] as const)
    .map(([slug,size,mv,rpm,grams,cents,tier,from,uses])=>row(slug,grams,cents,tier,{voltage_mv:mv,speed_rpm:rpm},{size:[...size],sources:from+' electronics-supplier',uses}))},
  board:{scales:1,sources:'device-salvage electronics-supplier',rows:([['timer',[30,20,10],5000,false,0,8,250,'C','timed-lights'],['controller',[70,55,20],5000,true,6,25,1800,'U','programmable-toys'],
    ['motor-driver',[45,35,15],3300,false,0,20,900,'U','powered-wheels'],['data-logger',[60,40,15],3300,true,8,30,3800,'R','recording-instruments']] as const)
    .map(([slug,size,mv,programmable,inputs,grams,cents,tier,uses])=>row(slug,grams,cents,tier,{function:slug,voltage_mv:mv,programmable,analog_inputs:inputs},{size:[...size],uses}))},
  surplus:{scales:1,sources:'lab-leftovers design-team-leftovers',rows:([['optical-encoder',[30,30,20],22,3500,'rotation','pulse','wheel-counters'],['load-cell',[80,15,15],55,2400,'force','bridge','scales'],
    ['distance-sensor',[45,20,15],10,1800,'range','digital','parking-aids'],['thermal-array',[25,25,10],6,6500,'temperature','digital','heat-maps']] as const)
    .map(([slug,size,grams,cents,senses,wiring,uses])=>row(slug,grams,cents,'R',{senses,interface:wiring},{size:[...size],uses}))}
}
const measured=new Set(['lumber','plywood','metal','plastic','fabric','glass'])
function title(family:string,slug:string,size:Box,grams:number,length?:Value):Reference{
  const args=measured.has(family)?{length:size[0]}:family==='wire'?{length}:{grams}
  return {key:'crafting-materials.name.'+family,args:{kind:camel(slug),...args}} as Reference
}
export const sourceTitle=(id:string)=>({key:'crafting-materials.source.name',args:{kind:camel(id)}}) as Reference
export const useTitle=(id:string)=>({key:'crafting-materials.use.name',args:{kind:camel(id)}}) as Reference
export const revision=1
export const definitions=():Definition[]=>Object.entries(families).flatMap(([family,f])=>f.rows.flatMap(r=>
  Array.from({length:f.scales??4},(_,i):Definition=>{
    const k=i+1,id=[family,r.slug,k].join('/'),[length,...sides]=(r.size??f.size)!,size:Box=[length*k,sides[0],sides[1]],extra=f.properties?.(r,k)
    const named=title(family,r.slug,size,r.grams*k,extra?.usable_length_mm)
    return {id,revision,family,variant:r.slug,scale:k,name:resolve(named,'en-CA').text,title:named,rarity:tiers[r.tier],cents:r.cents*k,
      def:{kind:id,mass:r.grams*k,size},properties:{form:family,...r.properties,...extra},
      sources:(r.sources??f.sources)!.split(' '),uses:(r.uses??f.uses)!.split(' ')}
  })))

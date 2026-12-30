// Acceptance checks 1 to 4 against a live service. The unit tests run them in Node and
// check.mjs runs the same code on the service inside the game page.
// The table below was typed from the spec, apart from the code that builds the catalogue.
const canonical=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x)
export function same(a,b,why=''){if(canonical(a)!==canonical(b))throw Error(why+' got '+canonical(a)+' wanted '+canonical(b))}
const must=(v,why)=>{if(!v)throw Error(why)}
const pairs=text=>Object.fromEntries(text.split(' ').filter(Boolean).map(t=>{
  const [k,v]=t.split('=');return [k,v==='yes'?true:v==='no'?false:/^\d+$/.test(v)?+v:v]
}))
// family | sides | sources | uses | shared properties | what each size adds to
// then slug grams cents tier own properties | own sides | own sources | own uses
const wood='sawable=yes wood=yes'
const table=[
['lumber|250 100 20|lumber-yard construction-remnants dismantled-furniture processed-timber|shelves handles frames|solid=yes '+wood,`
eastern-white-pine 200 60 C species=eastern-white-pine material=softwood density_kg_m3=400
white-spruce 225 65 C species=white-spruce material=softwood density_kg_m3=450
douglas-fir 250 80 C species=douglas-fir material=softwood density_kg_m3=500
yellow-poplar 225 100 U species=yellow-poplar material=hardwood density_kg_m3=450
yellow-birch 325 130 U species=yellow-birch material=hardwood density_kg_m3=650
sugar-maple 350 160 U species=sugar-maple material=hardwood density_kg_m3=700
white-oak 375 200 R species=white-oak material=hardwood density_kg_m3=750
black-walnut 300 180 U species=black-walnut material=hardwood density_kg_m3=600`],
['plywood|250 200 3|lumber-yard panel-furniture construction-remnants maker-offcuts|signs case-panels|solid=no sheet=yes core=bonded material=plywood density_kg_m3=600 '+wood,`
eastern-white-pine 90 60 C face_species=eastern-white-pine
white-spruce 90 65 C face_species=white-spruce
douglas-fir 90 80 C face_species=douglas-fir
yellow-poplar 90 100 U face_species=yellow-poplar
yellow-birch 90 130 U face_species=yellow-birch
sugar-maple 90 160 U face_species=sugar-maple
white-oak 90 200 R face_species=white-oak
black-walnut 90 180 U face_species=black-walnut`],
['metal|100 50 2|wreck-body appliance-salvage metal-shop construction-remnants|brackets frames|sheet=yes',`
mild-steel 78 20 C material=steel magnetic=yes
aluminium 27 35 U material=aluminium magnetic=no`],
['wire|20 80 80|wreck-harness appliance-salvage electronics-salvage hardware-store|jumpers coils|conductive=yes insulated=no section_mm2=1|usable_length_mm 1000',`
copper 9 25 C material=copper`],
['plastic|100 100 2|maker-offcuts hardware-store|covers templates|sheet=yes',`
acrylic 24 45 C material=acrylic polymer=acrylic clarity=clear
hdpe 19 30 U material=hdpe polymer=hdpe clarity=opaque
polycarbonate 24 70 U material=polycarbonate polymer=polycarbonate clarity=clear`],
['filament|25 100 100|printing-room specialist-supplier|printed-cases brackets|diameter_um=1750|usable_mass_g 100',`
pla 100 250 C material=pla polymer=pla flexibility=low heat_class_c=50
petg 100 300 U material=petg polymer=petg flexibility=medium heat_class_c=70
tpu-95a 100 450 R material=tpu polymer=tpu-95a flexibility=high heat_class_c=80|||printed-cases brackets flexible-feet`],
['fabric|500 200 1|textile-shop sewing-room dismantled-garment|patches clothing bags|',`
cotton-plain-weave 15 50 C material=cotton weave=plain-weave stretch=no area_mass_g_m2=150
polyester-knit 20 60 C material=polyester weave=knit stretch=yes area_mass_g_m2=200
cotton-denim 35 90 U material=cotton weave=denim stretch=no area_mass_g_m2=350
cotton-canvas 40 110 U material=cotton weave=canvas stretch=no area_mass_g_m2=400`],
['glass||glazier recovered-cabinet|picture-fronts panes|material=glass sheet=yes clarity=clear treatment=annealed',`
thin 50 60 C |100 100 2
thick 100 100 U |100 100 4`],
['food|40 80 100|grocer market||| usable_mass_g 100',`
flour 100 15 C ingredient=flour food_group=grain|||batter
oats 100 25 C ingredient=oats food_group=grain|||porridge
rice 100 30 C ingredient=rice food_group=grain|||bowls
sugar 100 20 C ingredient=sugar food_group=sweetener|||desserts
milk 100 35 C ingredient=milk food_group=dairy|||sauces
butter 100 120 C ingredient=butter food_group=dairy|||sauces
apple 100 40 C ingredient=apple food_group=fruit||grocer market garden|fillings
carrot 100 30 C ingredient=carrot food_group=vegetable||grocer market garden|soup
pear 100 55 U ingredient=pear food_group=fruit||grocer market garden|fillings
tomato 100 60 U ingredient=tomato food_group=vegetable||grocer market garden|soup
potato 100 35 U ingredient=potato food_group=vegetable||grocer market garden|soup
cheddar 100 180 U ingredient=cheddar food_group=dairy|||sauces
lentils 100 45 U ingredient=lentils food_group=plant-protein|||bowls
chicken 100 160 U ingredient=chicken food_group=animal-protein|||bowls
mushroom 100 140 U ingredient=mushroom food_group=fungus|||soup
maple-syrup 100 280 R ingredient=maple-syrup food_group=sweetener|||desserts`],
['battery||handheld-electronics hardware-store|lights controllers|',`
aa-alkaline 23 90 C material=alkaline socket=AA voltage_mv=1500 rechargeable=no|51 15 15
aaa-alkaline 12 85 C material=alkaline socket=AAA voltage_mv=1500 rechargeable=no|45 11 11
rechargeable-aa 28 350 U socket=AA voltage_mv=1200 rechargeable=yes|51 15 15
vehicle-lead-acid 15000 12500 R material=lead-acid socket=vehicle voltage_mv=12000 rechargeable=yes|240 175 190|wreck-battery auto-supplier|vehicle-builds`],
['motor||||',`
micro-gearmotor 10 1600 C voltage_mv=6000 speed_rpm=310|34 12 10|toy-salvage electronics-supplier|moving-toys
fan-motor 35 500 U voltage_mv=5000 speed_rpm=3000|40 40 20|appliance-salvage electronics-supplier|cooling-fans
drive-motor 250 2000 U voltage_mv=12000 speed_rpm=900|80 40 40|auto-salvage electronics-supplier|carts
precision-gearmotor 95 4200 R voltage_mv=6000 speed_rpm=100|50 30 30|lab-leftovers electronics-supplier|positioning-rigs`],
['board||device-salvage electronics-supplier||',`
timer 8 250 C function=timer voltage_mv=5000 programmable=no analog_inputs=0|30 20 10||timed-lights
controller 25 1800 U function=controller voltage_mv=5000 programmable=yes analog_inputs=6|70 55 20||programmable-toys
motor-driver 20 900 U function=motor-driver voltage_mv=3300 programmable=no analog_inputs=0|45 35 15||powered-wheels
data-logger 30 3800 R function=data-logger voltage_mv=3300 programmable=yes analog_inputs=8|60 40 15||recording-instruments`],
['surplus||lab-leftovers design-team-leftovers||',`
optical-encoder 22 3500 R senses=rotation interface=pulse|30 30 20||wheel-counters
load-cell 55 2400 R senses=force interface=bridge|80 15 15||scales
distance-sensor 10 1800 R senses=range interface=digital|45 20 15||parking-aids
thermal-array 6 6500 R senses=temperature interface=digital|25 25 10||heat-maps`]]
const tiers={C:'common',U:'uncommon',R:'rare'},once=new Set(['battery','motor','board','surplus'])
export function expected(){
  return table.flatMap(([head,text])=>{
    const [family,sides,sources,uses,shared,grows='']=head.split('|')
    return text.trim().split('\n').flatMap(line=>{
      const [facts,side,from,into]=line.split('|'),[slug,grams,cents,tier,...own]=facts.split(' ')
      return (once.has(family)?[1]:[1,2,3,4]).map(k=>{
        const [x,y,z]=(side||sides).split(' ').map(Number),[grow,by]=grows.trim().split(' ')
        return {id:`${family}/${slug}/${k}`,mass:+grams*k,cents:+cents*k,size:[x*k,y,z],rarity:tiers[tier],
          sources:(from||sources).split(' '),uses:(into||uses).split(' '),
          properties:{form:family,...pairs(shared),...pairs(own.join(' ')),...(grow?{[grow]:+by*k}:{})}}
      })
    })
  })
}
export const fresh={state:'intact',available:true,reserved:false,permitted:true,contaminated:false,spoiled:false,charge:100}
export const unit=(id,kind,condition={},revision=1)=>({id,kind,revision,catalogue:1,condition:{...fresh,...condition}})
const ids=r=>r.chosen.map(c=>c.id),throws=fn=>{try{fn()}catch{return true}return false}

export function one(service){
  const rows=expected(),list=service.list(),count=t=>list.filter(d=>d.rarity===t).length
  same(list.map(d=>d.id),rows.map(r=>r.id).sort(),'keys')
  same([list.length,new Set(list.map(d=>d.id)).size,count('common'),count('uncommon'),count('rare')],[204,204,88,93,23],'counts')
  for(const r of rows){
    const d=service.get(r.id).definition
    same({id:d.id,mass:d.def.mass,cents:d.cents,size:d.def.size,rarity:d.rarity,sources:d.sources,uses:d.uses,properties:d.properties},r,r.id)
    must(r.mass>0&&r.cents>0&&r.size.every(n=>n>0)&&/\d/.test(d.name),'measure '+r.id)
    same([service.sources(r.id),service.uses(r.id).outputs],[r.sources,r.uses],'index '+r.id)
    must(r.sources.every(s=>service.from(s).includes(r.id))&&r.uses.every(u=>service.into(u).includes(r.id)),'reverse index '+r.id)
  }
  for(const [index,field] of [['from','sources'],['into','uses']])for(const name of new Set(rows.flatMap(r=>r[field])))
    same(service[index](name),rows.filter(r=>r[field].includes(name)).map(r=>r.id).sort(),name)
  const oak=service.get('lumber/white-oak/4').definition,ply=service.get('plywood/white-oak/4').definition
  same([oak.def.size[0],oak.def.mass,oak.cents,ply.def.mass],[1000,1500,800,360],'oak')
  const before=canonical(list)
  same(service.get('lumber/white-oak/5').reason,'missing');same(service.get('lumber/white-oak/4',2).reason,'missing')
  const copy=structuredClone(oak);copy.def.mass=1;copy.sources.length=0
  must(throws(()=>{'use strict';oak.def.mass=1})&&throws(()=>oak.sources.push('x'))&&throws(()=>list.pop()),'writable')
  same(canonical(service.list()),before,'changed')
  return {rows:list.length,common:88,uncommon:93,rare:23}
}
const board={id:'board',require:{solid:true,sawable:true,length_mm:{min:500}}}
const A=unit('A','lumber/eastern-white-pine/2'),B=unit('B','lumber/sugar-maple/2'),C=unit('C','plywood/eastern-white-pine/2')
export function two(service){
  let r=service.match([board],[C,B,A])
  same([r.status,ids(r),r.grams,r.cents],['complete',['A'],400,120],'pine')
  r=service.match([board],[C,B,A],{board:'B'})
  same([r.status,ids(r),r.grams,r.cents,r.chosen[0].pinned],['complete',['B'],700,320,true],'maple pin')
  const short=['D','E'].map(id=>unit(id,'lumber/eastern-white-pine/1'))
  r=service.match([board],[C,...short])
  same([r.status,r.missing.length,r.missing[0].count,r.chosen,r.grams],['incomplete',1,1,[],0],'short')
  must(r.missing[0].options[0].id==='lumber/eastern-white-pine/2'&&r.missing[0].options[0].sources[0]==='lumber-yard','lumber yard hint')
  const why=id=>r.rejected.find(x=>x.id===id).failures[0]
  same([why('C').property,why('C').have],['solid',false],'plywood');for(const id of ['D','E'])same([why(id).property,why(id).have,why(id).need,why(id).unit],['length_mm',250,{min:500},'mm'],id)
  const sign=service.match([{id:'sign',require:{form:'plywood',sheet:true,thickness_mm:3}}],[C])
  same([sign.status,ids(sign),sign.grams],['complete',['C'],180],'sign')
  return {options:r.missing[0].options.length}
}
export function three(service){
  const light={id:'light',require:{solid:true,density_kg_m3:{max:400},length_mm:{min:500}}},both=[board,light]
  let r=service.match(both,[A,B])
  same([r.status,ids(r),r.grams,r.cents],['complete',['B','A'],1100,440],'both')
  const deficit=units=>{const r=service.match(both,units,{board:'A'});same([r.status,ids(r),r.missing.map(m=>[m.slot,m.count])],['incomplete',['A'],[['light',1]]],'pinned A')}
  deficit([A,B]);deficit([A,structuredClone(A),B])
  const invalid=(slots,units,pins,why)=>{const r=service.match(slots,units,pins);same(r.status,'invalid',why);must(!r.chosen&&r.reason,why);return r.reason}
  const reasons=[invalid(both,[A,{...A,revision:2},B],{},'revision'),invalid(both,[A,B],{board:'A',light:'A'},'pinned twice'),
    invalid(both,[A,B],{light:'B'},'wrong pin'),invalid(both,[A,B],{board:'Z'},'absent pin'),
    ...[{count:-1},{count:0},{count:1.5},{require:{}},{require:[]},{require:{colour:'red'}},{require:{length_mm:{min:5,unit:'g'}}},{require:{length_mm:'long'}},{require:{length_mm:{min:3,max:2}}},
      {require:{length_mm:{}}},{require:{species:[]}},{require:{solid:'yes'}},{require:{length_mm:{min:-1}}}].map(x=>invalid([{...board,...x}],[A],{},JSON.stringify(x))),
    invalid([{...board,count:Number.MAX_SAFE_INTEGER},{...light,count:1}],[A],{},'count total')]
  const D=unit('D','lumber/eastern-white-pine/2')
  r=service.match(both,[D,A]);same(ids(r),['A','D'],'ties')
  r=service.match([{...board,count:Number.MAX_SAFE_INTEGER}],[A,B])
  same([r.status,ids(r),r.missing[0].count],['incomplete',['A','B'],Number.MAX_SAFE_INTEGER-2],'huge')
  return {reasons}
}
export function four(service){
  const need=min=>[{id:'foot',require:{form:'filament',flexibility:'high',diameter_um:1750,usable_mass_g:{min},heat_class_c:{min:80}}}]
  const reels=[unit('pla','filament/pla/2'),unit('petg','filament/petg/2'),unit('tpu','filament/tpu-95a/2'),unit('acrylic','plastic/acrylic/4')]
  let r=service.match(need(200),reels)
  same([r.status,ids(r),r.grams,r.cents,r.chosen[0].facts.usable_mass_g],['complete',['tpu'],200,900,200],'tpu')
  r=service.match(need(201),reels);same([r.status,r.missing[0].count,ids(r)],['incomplete',1,[]],'201 g')
  const cell=[{id:'cell',require:{socket:'AA',voltage_mv:1500}}]
  r=service.match(cell,[unit('aa','battery/aa-alkaline/1'),unit('aaa','battery/aaa-alkaline/1'),unit('nimh','battery/rechargeable-aa/1')])
  same([ids(r),...['aaa','nimh'].map(id=>{const [f]=r.rejected.find(x=>x.id===id).failures;return [f.property,f.have]})],[['aa'],['socket','AAA'],['voltage_mv',1200]],'cells')
  same(service.match(cell,[unit('aa','battery/aa-alkaline/1',{charge:0})]).rejected[0].reason,'discharged','flat')
  const fruit=[{id:'filling',require:{form:'food',ingredient:['apple','pear']}}]
  for(const spoiled of [false,true]){
    r=service.match(fruit,[unit('apple','food/apple/1',{spoiled}),unit('pear','food/pear/1')])
    same([ids(r),r.grams,r.cents],spoiled?[['pear'],100,55]:[['apple'],100,40],'fruit')
  }
  same(r.rejected,[{slot:'filling',id:'apple',reason:'spoiled'}],'spoiled')
  const scale=known=>[{id:'scale',known,slots:[{id:'cell',require:{senses:'force'}},{id:'plate',require:{sheet:true}}]}],cellUse=k=>service.uses('surplus/load-cell/1',scale(k))
  same([cellUse('hidden').routes,cellUse('seen').routes,cellUse('known').routes],[[],[],[{route:'scale',slots:['cell']}]],'scale')
  return {outputs:cellUse('known').outputs}
}

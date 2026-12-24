import {bin,check} from '../inventory-and-ownership/graph.ts'
import {channels,stock} from './stock.ts'
import {results} from './results.ts'
import type {Material,Product,Route,Slot} from './catalogue.ts'
import type {Discipline,Need} from './rules.ts'

// What a finished thing does. The amount is in the target's own units and, for
// something worn or eaten, the effect reaches the person using it.
export type Effect={on:string,field:string,by:number,portions?:number}

// Verb on the prompt, discipline, station family and tools. A number is the lowest
// level that can do the operation at all. A leading > also needs a long enough tool.
const processes=Object.fromEntries(`
carve Carve wood wood-bench carving
saw Saw wood wood-bench >saw carving
turn Turn wood wood-bench lathe:2
join Join wood wood-bench >saw joinery
glue Glue wood wood-bench gluing clamping
form Form metal metal-bench metal-cutting forming
weld Weld metal metal-bench metal-cutting metal-joining:2
file File metal metal-bench metal-cutting filing
rivet Rivet metal metal-bench drilling riveting
forge Forge metal metal-bench forging
wrench Assemble metal metal-bench assembly
laser Laser-cut digital laser-cutter >laser-cutting:2 !
route Mill digital cnc-router >cnc:2 !
print Print printing 3d-printer printing !
resin Print printing 3d-printer resin-printing:2 !
solder Solder electronics electronics-bench soldering
wire Wire electronics electronics-bench wiring electrical-testing
program Program electronics electronics-bench soldering programming
sew Sew textiles sewing-table sewing
stitch Stitch textiles sewing-table needlework
knit Knit textiles sewing-table knitting
quilt Quilt textiles sewing-table sewing pressing
bake Bake cooking kitchen oven mixing
boil Boil cooking kitchen stove
fry Fry cooking kitchen stove chopping
chill Mix cooking kitchen refrigeration mixing
steam Steam cooking kitchen stove steaming
toast Toast cooking kitchen toasting
blend Blend cooking kitchen blending
`.trim().split('\n').map(line=>{
  const [id,verb,discipline,family,...tools]=line.split(' ')
  return [id,{verb,discipline:discipline as Discipline,family,machine:tools.at(-1)==='!',tools:tools.filter(t=>t!=='!')}]
}))
const spelled:Record<string,string>={'two-way-intercom':'two-way intercom','three-cheddar-pie':'three-cheddar pie','sunny-side-up-egg':'sunny-side-up egg',
  'wind-up-car':'wind-up car','pull-along-duck':'pull-along duck','self-balancing-wheel':'self-balancing wheel','line-following-robot':'line-following robot',
  'pair-of-cut-resistant-gloves':'pair of cut-resistant gloves','hot-water-bottle-cover':'hot-water bottle cover',
  'chefs-knife':'chef’s knife','usb-power-bank':'USB power bank','pla-bundle':'PLA bundle','led-strip':'LED strip',
  'print-scrap':'batch of failed prints','print-filament':'PETG filament'}
export const naming=(id:string)=>spelled[id]??id.replaceAll('-',' ')
export const shelf:Material[]=stock.map((s):Material=>({id:s.id,name:naming(s.id),rarity:s.rarity,sources:s.sources,channels:channels(s),
  def:{kind:s.id,mass:s.mass,size:s.size},properties:{form:s.id,material:s.material,sound:true}}))
// These three are written out in full in the catalogue.
const basic=[['hardwood-blank','blank','hardwood',200,'lumber retailer','workshop offcuts'],['hardwood-rail','rail','hardwood',260,'reuse store','broken chair'],
  ['print-filament','filament','petg',30,'electronics retailer','print room leftovers']] as const
const byId=new Map([...stock.map(s=>({...s,form:s.id})),...basic.map(([id,form,material,mass,...sources])=>
  ({id,form,material,mass,rarity:'common' as const,sources}))].map(s=>[s.id,s])),rank=['common','uncommon','rare']
const listed=(l:string[])=>l.length<2?l.join():l.slice(0,-1).join(', ')+' and '+l.at(-1)
const upper=(s:string)=>s[0].toUpperCase()+s.slice(1)

function route(text:string,difficulty:number):Route{
  const [name,bill]=text.split(' '),p=processes[name]
  check(p,'process '+name)
  const parts=bill.split('+').flatMap(part=>{
    const [id,n='1']=part.split('*'),s=byId.get(id)
    check(s,'stock '+id)
    return Array.from({length:+n},(_,i)=>({s,id:+n>1?id+'-'+(i+1):id}))
  })
  // A failed attempt costs the easiest piece to replace.
  const [loss]=[...parts].sort((a,b)=>rank.indexOf(a.s.rarity)-rank.indexOf(b.s.rarity)||a.s.mass-b.s.mass)
  const slot=({s,id}:typeof parts[number]):Slot=>({id,name:naming(s.id),source:upper(s.sources.join(' or ')),
    require:{form:s.form,material:s.material,sound:true,mass_g:{min:s.mass}}})
  const needs=p.tools.map((tool):Need=>{
    const [capability,floor='1']=tool.replace('>','').split(':')
    return {capability,level:Math.max(+floor,[1,1,2,2,3][difficulty-1]),...(tool[0]==='>'?{covers:parts[0].id}:{})}
  })
  return {id:name,name:p.verb+' '+listed([...new Set(parts.map(x=>naming(x.s.id)))]),verb:p.verb.replace('-',' '),discipline:p.discipline,difficulty,
    families:[p.family],needs,slots:parts.map(slot),loss:loss.id,...(p.machine?{machine:true}:{})}
}
function product(line:string,difficulty:number):Product{
  const [head,...routes]=line.split('|'),[id,mass,size,use,on,field,by,extra]=head.split(' ')
  const [x,y,z]=size.split('x').map(Number)
  const made=routes.map(r=>route(r,difficulty))
  if(made[0].id===made[1].id)made[1].id+='-2'
  const effect:Effect={on,field,by:+by,...(use==='eat'?{portions:+extra}:{})}
  return {id,name:naming(id),use,effect,routes:made,def:{kind:id,mass:+mass,size:[x,y,z],...(use==='wear'?{socket:on}:{}),
    ...(use==='store'?{bins:{main:bin([Math.max(1,x-10),Math.max(1,y-10),Math.max(1,z-5)],+extra,+by)}}:{})}}
}
const groups=Object.entries(results).map(([group,text])=>{
  let difficulty=0
  return {group,rows:text.trim().split('\n').flatMap(line=>{
    if(/^\d$/.test(line)){difficulty=+line;return []}
    return [{line,id:line.split(' ')[0],difficulty}]
  })}
})
// The spoon, clip and kart are written out in full beside this list.
export const range:Product[]=groups.flatMap(g=>g.rows.filter(r=>!r.line.endsWith('*')).map(r=>product(r.line,r.difficulty)))
export const group:ReadonlyMap<string,string>=new Map(groups.flatMap(g=>g.rows.map(r=>[r.id,g.group])))

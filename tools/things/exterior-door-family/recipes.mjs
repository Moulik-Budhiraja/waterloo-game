// Generate the pipeline inputs. The bill of materials doubles as the jig for Blender.
import {writeFileSync, readFileSync, mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const base=import.meta.dirname
const colours={paint:'75503a',trim:'e6ddc6',nickel:'b6bbbf',seal:'202024',glass:'c2d8db',brick:'945b43',floor:'b6ada1'}
const rotation=[0,0,0,1]
const box=(id,x,y,z,w,h,d)=>({id,type:'box',center:[x,y,z],size:[w,h,d],rotation})
const piece=(id,slot,mass,...shapes)=>({id,slots:[slot],parent:null,pivot:[0,0,0],mass,
  anchor:mass?'breakaway':'rigid',status:'solid',shapes,intact:id,replacement:null})
const eye=(id,part,x,y,z)=>({id,part,center:[x,y,z],size:[.04,.04,.01],rotation})
const sides=fn=>[-1,1].flatMap((s,i)=>fn(s,i?'out':'in'))
const ref='https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf#page=79'
function kit(model,parts,sockets=[],variants=['stock']){
  const dir=join(base,model)
  mkdirSync(dir,{recursive:true})
  const shapes=parts.flatMap(p=>p.shapes)
  const bounds=[0,1,2].map(i=>Math.max(...shapes.map(s=>s.center[i]+s.size[i]/2))-Math.min(...shapes.map(s=>s.center[i]-s.size[i]/2)))
  const slots=[...new Set(parts.flatMap(p=>p.slots))].map(id=>({id,hex:colours[id]}))
  const recipe={version:1,item:'exterior-door-family',model,budget:'body',reference:'bay',origin:'threshold',seed:12345,
    sources:[{date:'2026-12-20',url:model==='patio'?'https://www.kohltech.com/wp-content/uploads/2019/07/Patio-Door-Information-Sheet.pdf#page=2':ref,dimensions:bounds}],
    inputs:[{path:'../stock.py',sha256:createHash('sha256').update(readFileSync(join(base,'stock.py'))).digest('hex')}],
    variants:variants.map(id=>({id,outputs:[0,1,2].map(i=>id+'-l'+i+'.glb'),tint:{}})),
    parts,sockets,slots,joints:[],clips:[],levels:[16,64,320].map((maxInstances,i)=>({bounds,maxInstances,eligible:i===0})),
    guides:{version:1,probe:.001,axis:[0,1,0],swing:{entry:1.531,storm:-1.531,french:1.554},travel:{patio:.84}}}
  writeFileSync(join(dir,'recipe.json'),JSON.stringify(recipe,(k,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n')
  writeFileSync(join(dir,'build.py'),"import runpy\nfrom pathlib import Path\nrunpy.run_path(str(Path(__file__).resolve().parent.parent / 'stock.py'))\n")
}
const w=.9144,h=2.032,D=.04445,grip=w/2-.065
function hardware(depth,y=.99,outer=false){
  return [
    piece('hinges','nickel',.5,...[.209,1.025,1.841].map((a,i)=>box('barrel-'+i,-w/2,a,(outer?1:-1)*(depth/2+.003),.012,.10,.012))),
    piece('lever','nickel',.25,...sides((s,k)=>[
      box('rose-'+k,grip,y,s*(depth/2+.004),.055,.055,.008),
      box('cylinder-'+k,grip,y,s*(depth/2+.029),.021,.021,.043),
      box('bead-'+k,grip-.05,y,s*(depth/2+.052),.12,.022,.016)])),
    piece('latch','nickel',.25,box('tongue',.4572,y,0,.006,.028,.016),
      ...sides((s,k)=>box('rose-'+k,grip,y+.15,s*(depth/2+.004),.05,.05,.008))),
    piece('bolt','seal',.25,box('throw',.4572,y+.15,0,.006,.024,.018),
      ...sides((s,k)=>box('keyway-'+k,grip,y+.15,s*(depth/2+.01),.005,.016,.004)))]
}
function sockets(depth,y=.99){
  return sides((s,k)=>[eye('grip-'+k,'lever',grip-.05,y,s*(depth/2+.06)),
    eye('lock-'+k,'bolt',grip,y+.15,s*(depth/2+.012))])
}
kit('entry',[piece('leaf','paint',32.75,box('fields',0,1.025,0,w,h,D)),...hardware(D)],sockets(D),['panel-2','panel-4','panel-6'])
function glazed(width,height,depth,stile,head,foot,bottom,slot,mass){
  const inner=width-2*stile,H=height-head-foot,Y=bottom+foot+H/2
  return [piece('frame',slot,mass,
    ...sides((s,k)=>box('stile-'+k,s*(width-stile)/2,bottom+height/2,0,stile,height,depth)),
    box('foot',0,bottom+foot/2,0,inner,foot,depth),box('head',0,bottom+height-head/2,0,inner,head,depth)),
    piece('pane','glass',mass?mass+1.25:0,box('light',0,Y,0,inner,H,.006))]
}
for(const [insert,a,b] of [['diamond',.34,.34],['rectangle',.50,.55]]){
  const top=1.55+b/2,bottom=1.55-b/2
  kit(insert,[piece('leaf','paint',15.75,box('base',0,.5645,0,w,1.111,D),
    ...sides((s,k)=>[box('bead-field-'+k,s*.1986,.615,0,.309,.794,D+.005),
      box('jamb-'+k,s*(w+a)/4,1.55,0,(w-a)/2,b,D)]),
    box('sill',0,(bottom+1.12)/2,0,w,bottom-1.12,D),box('top',0,(top+2.041)/2,0,w,2.041-top,D),
    ...insert==='diamond'?[0,1].flatMap(i=>[0,1].map(j=>box('corner-'+i+j,(i-.5)*.17,1.55+(j-.5)*.17,0,.17,.17,D))):[]),
    piece('pane','glass',17,box(insert,0,1.55,0,a,b,.006)),...hardware(D)],sockets(D))
}
kit('storm',[...glazed(w,h,.03175,.055,.055,.15,.009,'trim',6.75),...hardware(.03175,1.08,true)],sockets(.03175,1.08))
kit('french',[...glazed(w,h,D,.09,.12,.20,.009,'trim',13.75),...hardware(D)],sockets(D))
kit('patio',[...glazed(.88,1.94,.04,.06,.06,.06,0,'trim',14.75),
  piece('pull','seal',.75,...sides((s,k)=>[box('recess-'+k,-.41,1,s*.021,.041,.19,.002),
    box('lip-'+k,-.424,1,s*.024,.009,.19,.004)])),
  piece('hook','nickel',.25,box('hook',-.438,1,0,.004,.036,.012)),
  piece('rollers','nickel',.25,...sides((s,k)=>box('rose-'+k,s*.32,.016,0,.032,.032,.017))),
  piece('interlock','seal',0,box('return',.426,.97,-.025,.021,1.94,.01))],
  sides((s,k)=>eye('grip-'+k,'pull',-.41,1,s*.026)))
kit('lights',[...glazed(.30,2.044,.085,.04,.04,.04,0,'trim',0).map(p=>{
    if(p.id==='pane'){p.shapes[0].center[1]+=.195;p.shapes[0].size[1]-=.39}
    return p
  }),
  piece('panel','paint',0,box('bead-panel',0,.235,0,.22,.39,.038)),
  piece('transom','trim',0,...sides((s,k)=>[
    box('rail-'+k,0,.175+s*.155,0,.9204,.04,.085),
    box('stile-'+k,s*.4402,.175,0,.04,.27,.085)])),
  piece('top','glass',0,box('light',0,.175,0,.8404,.27,.006))])
kit('trim',[
  piece('jamb','trim',0,box('jamb',0,1.022,0,.045,2.044,.14),
    ...sides((s,k)=>box('bead-'+k,0,1.022,s*.0775,.059,2.044,.015))),
  piece('head','trim',0,box('lintel',0,.0225,0,1.0104,.045,.14),
    ...sides((s,k)=>box('bead-'+k,0,.0225,s*.0775,1.0244,.045,.015))),
  piece('sill','nickel',0,box('bead-sill',0,-.006,0,.9204,.012,.16)),
  piece('weather','seal',0,box('stop',0,1.022,0,.012,2.044,.008)),
  piece('strike','nickel',0,box('keeper',0,.99,0,.002,.066,.038),box('receiver',0,1.14,0,.002,.048,.038)),
  piece('closer','nickel',0,box('piston',0,2.01,0,.36,.028,.028))])
kit('meeting',[
  piece('gasket','seal',0,...sides((s,k)=>[
    box('horizontal-'+k,0,1.065+s*.853,0,.7344,.006,.014),
    box('vertical-'+k,s*.3642,1.065,0,.006,1.70,.014)])),
  piece('muntins','trim',0,...sides((s,k)=>box('upright-'+k,s*.1234,1.065,0,.018,1.70,.016)),
    ...[1,2,3,4].map(i=>box('bar-'+i,0,.215+i*.3436-.009,0,.7224,.018,.014))),
  piece('astragal','trim',0,box('cover',0,1.025,0,.035,2.032,.012)),
  piece('bolts','nickel',0,...[.20,1.80].map((y,i)=>box('flush-'+i,0,y,0,.005,.105,.019))),
  piece('edge','nickel',0,box('edge',0,.99,0,.005,.12,.014))],[eye('release','edge',0,.99,0)])
kit('screen',[piece('net','seal',8,...Array.from({length:38},(_,i)=>box('warp-'+i,(i-18.5)*.021,1.0725,.0008,.0009,1.827,.0008)),
    ...Array.from({length:85},(_,i)=>box('weft-'+i,0,1.0725+(i-42)*.021,0,.8044,.0009,.0008)))])
// Only the isolated acceptance fixture uses the following untextured backing.
kit('bay',[piece('return','brick',0,box('wall',0,1.5,0,3,3,.14)),
  piece('lintel','brick',0,box('head',0,.5,0,2,1,.14)),
  piece('floor','floor',0,box('slab',0,-.05,0,8,.10,6)),
  piece('inside','floor',0,box('wall',0,1.5,0,8,3,.14))])

// Generate the pipeline inputs. The bill of materials doubles as the jig for Blender.
import {writeFileSync, readFileSync, mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const base=import.meta.dirname
const colours={enamel:'696e6c',aluminium:'b6bbbf',panel:'d8d6ca',red:'a94630',paint:'75503a',trim:'e6ddc6',nickel:'b6bbbf',seal:'202024',glass:'c2d8db',brick:'945b43',floor:'b6ada1'}
const rotation=[0,0,0,1]
const box=(id,x,y,z,w,h,d)=>({id,type:'box',center:[x,y,z],size:[w,h,d],rotation})
const piece=(id,slot,mass,...shapes)=>({id,slots:[slot],parent:null,pivot:[0,0,0],mass,
  anchor:mass?'breakaway':'rigid',status:'solid',shapes,intact:id,replacement:null})
const eye=(id,part,x,y,z)=>({id,part,center:[x,y,z],size:[.04,.04,.01],rotation})
const sides=fn=>[-1,1].flatMap((s,i)=>fn(s,i?'out':'in'))
const ref='https://www.waterloo.ca/media/3o0pxs5e/macgregor-albert-heritage-district-plan.pdf#page=79'
function kit(model,parts,sockets=[],variants=['stock'],source,paths){
  const script=source?'commercial.py':'stock.py'
  const dir=join(base,model)
  mkdirSync(dir,{recursive:true})
  const shapes=parts.flatMap(p=>p.shapes)
  const bounds=[0,1,2].map(i=>Math.max(...shapes.map(s=>s.center[i]+s.size[i]/2))-Math.min(...shapes.map(s=>s.center[i]-s.size[i]/2)))
  const slots=[...new Set(parts.flatMap(p=>p.slots))].map(id=>({id,hex:colours[id]}))
  const recipe={version:1,item:'exterior-door-family',model,budget:'body',reference:'bay',origin:'threshold',seed:12345,
    sources:[{date:'2026-12-20',url:source??(model==='patio'?'https://www.kohltech.com/wp-content/uploads/2019/07/Patio-Door-Information-Sheet.pdf#page=2':ref),dimensions:bounds}],
    inputs:[{path:'../'+script,sha256:createHash('sha256').update(readFileSync(join(base,script))).digest('hex')}],
    variants:variants.map(id=>({id,outputs:[0,1,2].map(i=>id+'-l'+i+'.glb'),tint:{}})),
    parts,sockets,slots,joints:[],clips:[],levels:[16,64,320].map((maxInstances,i)=>({bounds,maxInstances,eligible:i===0})),
    guides:{version:1,probe:.001,axis:[0,1,0],swing:{entry:1.531,storm:-1.531,french:1.554},travel:{patio:.84},paths}}
  writeFileSync(join(dir,'recipe.json'),JSON.stringify(recipe,(k,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n')
  writeFileSync(join(dir,'build.py'),"import runpy\nfrom pathlib import Path\nrunpy.run_path(str(Path(__file__).resolve().parent.parent / '"+script+"'))\n")
}
export {box,piece,eye,sides,kit}

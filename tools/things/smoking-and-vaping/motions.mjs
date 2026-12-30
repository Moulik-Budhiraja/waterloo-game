import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {base,manifest,checked,read,write,sha} from '../everyday-motion-library/manifest.mjs'

const owner='smoking-and-vaping',tool='tools/things/'+owner
const {bind,mask,variants}=read(base+'/mowing/recipe.json')
const observation={url:'https://media1.tenor.com/m/BW6Tw52n2ycAAAAC/arthur-morgan-rdr2.gif',
  published:'2022-03-09',accessed:'2026-12-26',sha256:'f82badd16752761e3aaaf25909c797d0fbb9016659dd8fe2dbcb9f51ffc5fcca',
  fps:100/6,frames:[0,9,30],times:[0,.54,1.8],description:'Raised glove at lips through frame 30',
  status:'inferred',inferred:'Other hand, withdrawal and release use the milestone timings.'}
for(const [name,markers,high] of [
  ['light',{hand:.4,mouth:.6,strike:.9,lit:1.08,end:1.48},[.05,.095,.21]],
  ['draw-paper',{hand:.34,mouth:.54,consume:1.8,end:2.2},[.05,.095,.21]],
  ['draw-pod',{hand:.34,mouth:.54,consume:2.34,end:2.74},[.05,.055,.21]],
  ['offer-light',{hand:.4,exchange:.6,strike:.9,end:1.48},[.08,.02,.43]],
  ['receive-light',{hand:.4,exchange:.6,lit:1.08,end:1.48},[.05,.095,.21]],
  ['flick-filter',{hand:.16,cast:.4,end:1},[.53,-.24,.21]],
  ['stow-break',{hand:.2,end:.4},[.18,-.4,.13]]
]){
  const family='break-'+name,path=tool+'/'+family,dir='public/assets/things/'+owner+'/'+family
  for(const d of [path,dir])mkdirSync(d,{recursive:true})
  const keys=[0,...Object.values(markers)]
  const targets=keys.flatMap((t,i)=>{
    const p=i===0||t===markers.end?[.22,-.32,.24]:i===1&&keys.length>3?[.14,-.12,.28]:high
    return [name.includes('light')?[-p[0],p[1]-.06,p[2]+.05]:[-.22,-.32,.24],p]
  })
  const recipe={version:1,owner,family,revision:1,rig:1,units:'metres',axes:'Y up, -Z forward',seed:38,
    bind,mask,variants:variants.filter(v=>!v.id.startsWith('youth')).map((v,i)=>({...v,peak:(7+2*(i%4))/100})),
    keys,targets,role:'solo',loop:false,handX:1.57,poleDown:.3,effort:markers.hand,
    markers:Object.entries(markers).map(([name,time])=>({name,time})),observations:[observation]}
  write(path+'/recipe.json',recipe)
  writeFileSync(path+'/build.py',"from pathlib import Path\nimport runpy\nrunpy.run_path(str(Path(__file__).resolve().parents[1]/'bake.py'))\n")
  execFileSync('blender',['-b','-t','3','--factory-startup','--python-exit-code','1','-P',path+'/build.py','--',path+'/recipe.json',dir],{stdio:'inherit'})
  const asset=manifest(path,dir)
  asset.inputs[2]={path:tool+'/bake.py',sha256:sha(readFileSync(tool+'/bake.py'))}
  for(const row of asset.motion.index){row.source=sha(JSON.stringify(asset.inputs));row.review.digest=sha(row.source+row.sha256)}
  await checked(asset,dir)
  write(dir+'/manifest.json',asset)
}

import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from '../asset-pipeline/asset.mjs'
const item='alarm-and-security-hardware',root='tools/things/'+item
const rotation=[0,0,0,1]
const models={
  double:[95,145,60,'guard','handle'],single:[95,145,60,'handle'],
  bell:[152.4,152.4,75,'gong'],large:[254,254,75,'gong'],
  horn:[135,165,60,'lens'],strobe:[115,90,50,'lens'],
  detector:[125,125,48,'indicator'],domestic:[125,125,48,'indicator'],
  stand:[900,2490,500]
}
for(const [model,[w,h,d,...extras]] of Object.entries(models)){
  const path=root+'/'+model,dimensions=[w,h,d].map(v=>v/1000)
  mkdirSync(path,{recursive:true})
  const slots=['housing',...extras]
  const parts=slots.map(id=>({id,parent:id==='housing'?null:'housing',slots:[id],
    pivot:id==='handle'?[0,.012,.04]:[0,0,0],mass:0,anchor:'bolted',intact:id,replacement:null,
    status:id==='housing'?'solid':'decorative',reason:'Within assembly envelope',
    shapes:id==='housing'?[{type:'box',id:'case',center:model==='stand'?[0,1.245,0]:[0,0,d/2000],size:dimensions,rotation}]:[]}))
  const sockets=['mount',...extras,...(['bell','large','horn','domestic'].includes(model)?['sound']:[]),
    ...(['detector','domestic'].includes(model)?['intake']:[])].map(id=>({id,part:slots.includes(id)?id:'housing',
      center:[0,id==='handle'?-.028:0,id==='mount'?0:d/1000],rotation,size:[.002,.002,.002]}))
  const url=model==='bell'||model==='large'?'https://mircom.com/product-listing/fire-alarm-detection/07-notification-appliances/bl-6b-bl-10b-motorized-steel-bells/':
    'https://mircom.com/wp-content/uploads/product_documents/CAT-5100_MPS-800U_Conventional_Manual_Station.pdf'
  const recipe={version:1,item,model,budget:model==='stand'?'prop':'section',seed:37,reference:'campus-bench',origin:'support',
    sources:[{url,date:'2026-12-26',dimensions}],inputs:[{path:'../hardware.py',sha256:createHash('sha256').update(readFileSync(root+'/hardware.py')).digest('hex')}],
    variants:[{id:'standard',tint:{},outputs:[0,1,2].map(i=>'standard-l'+i+'.glb')}],
    levels:[0,1,2].map(i=>({bounds:dimensions,eligible:i===0,maxInstances:1})),parts,slots:slots.map(id=>({id,source:id})),sockets,clips:[],joints:[]}
  writeFileSync(path+'/recipe.json',JSON.stringify(recipe,null,2)+'\n')
  writeFileSync(path+'/build.py',`import pathlib, runpy\nrunpy.run_path(str(pathlib.Path(__file__).parent.parent/'hardware.py'))\n`)
  await build(item+'/'+model,process.argv[2]+'/'+model,{publish:true})
  console.log('Built',model)
}

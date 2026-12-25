import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {busRows,route13} from '../../../src/terminal-plan.ts'
import {local} from '../../../src/geo.ts'
const base='tools/things/grt-bus-fleet/'
for(const [model,number] of Object.entries({lfs:21213,'lfs-express':21421,hev:22442,lfse:22301,xd40:21729,'xd40-express':21601,'xd40-ion':21759,orion:2321})){
  const xd=model.startsWith('xd'),old=model==='orion',h=model==='hev'?3.33:model==='lfse'?3.30:3.2
  const w=xd?1.3:1.295,b=xd?6.25:6.095,axles=xd?[3.7,-3.50725]:old?[3.46,-3.64]:[3.462,-2.7356]
  const rotation=[0,0,0,1],sockets=[],shapes=[],groups=['body','glass','doors','wheels','lamps','display']
  function socket(id,u,v,y,part='body',angle=0){
    sockets.push({id,part,center:[-v,y,u],rotation,size:[.01,.01,.01],angle})
  }
  let n=0
  for(const row of busRows(route13))for(let i=0;i<row.n;i++){
    const [u,v]=local(row.u,row.v,row.a,(i-(row.n-1)/2)*(row.fold?.489:.428),.021)
    socket('seat-'+n++,u,v,row.y+.097+.44,'body',row.a)
  }
  n=0
  for(const u of [-4.2,-3.45,-2.7,-.65,.05,.75,1.45,2.15,3])
    socket('stand-'+n++,u,0,.356+Math.min(.514,Math.max(0,(-u-2.221)*.591)))
  n=0
  for(const v of [-1.07,1.07,-1.12,-.8,.8,1.12])socket('wheel-'+n++,axles[Math.abs(v)===1.07?0:1],v,.5,'wheels')
  for(const [i,u] of [5.278,-1.551].entries())for(const k of [-1,1])socket('leaf-'+(2*i+(k+1)/2),u+k*.287,w-.035,1.406,'doors')
  socket('reader',5.062,.089,1.21)
  socket('driver',5,-.78,.796)
  socket('rack',b+.12,0,.58)
  socket('ramp',5.278,w,.356)
  for(const [v,l,r] of [[-w,-6,6],[w,-6,-2.125],[w,-.977,4.704],[w,5.852,6]])
    shapes.push({id:'wall-'+shapes.length,type:'box',center:[-v,1.5,(l+r)/2],size:[.06,2.5,r-l],rotation})
  const recipe={version:1,item:'grt-bus-fleet',model,number,axles,w,b,h,reference:'sedan',origin:'ground',budget:'body',seed:number,
    inputs:[{path:'../coach.py',sha256:createHash('sha256').update(readFileSync(base+'coach.py')).digest('hex')}],
    sources:[{url:xd?'https://www.newflyer.com/site-content/uploads/2021/07/Xcelsior-Clean-Diesel-Brochure.pdf':old?'https://showbus.com/galcanada/grt2.htm':'https://novabus.com/wp-content/uploads/2017/09/LFS_Diesel_brochure_march2021_EN.pdf',date:'2026-12-20',dimensions:[2*w,h,2*b]}],
    slots:groups.map(id=>({id})),parts:groups.map(id=>({id,parent:id==='body'?null:'body',slots:[id],pivot:[0,0,0],intact:id,replacement:null,anchor:'rigid',mass:0,status:id==='body'?'solid':'decorative',reason:'Terminal owner supplies collision',shapes:id==='body'?shapes:[]})),
    probes:[{point:[-w,1,5.278],solid:false},{point:[-w,1,4.5],solid:true}],
    levels:[0,1,2].map(i=>({bounds:[3.24,h,2*b+.14],maxInstances:260,eligible:i===0})),
    variants:[{id:model,tint:{},outputs:[0,1,2].map(i=>model+'-l'+i+'.glb')}],sockets,joints:[],clips:[]}
  mkdirSync(base+model,{recursive:true})
  writeFileSync(base+model+'/recipe.json',JSON.stringify(recipe,null,2)+'\n')
  writeFileSync(base+model+'/build.py',"import pathlib, runpy\nrunpy.run_path(str(pathlib.Path(__file__).parent.parent/'coach.py'))\n")
}

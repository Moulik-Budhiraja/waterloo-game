import {readAsset,loadLevel,costFor} from '../asset-pipeline/index.ts'
import {define,fit,catalogue,type Furniture,type Extension,type Vec,type Definition} from '../furniture-asset-contract/index.ts'
import {Batch,type V} from '../../mesh.ts'
import type {station} from './service.ts'
import {Color,Mesh} from 'three'

const id='bar-counters-and-taps'
const rotation:[number,number,number,number]=[0,0,0,1]
type Model=ReturnType<typeof readAsset>&{grams:number,cents:number,roles:Extension['roles']}
export function describe(raw:Model){
  const a=structuredClone(raw),name=a.model,root=a.parts[0].id
  const seat=name==='stool'||name==='high-seat',back=/rack|cabinet/.test(name)
  const mount=back||name==='rail'?'wall':/tower|mat|lever|display|glass/.test(name)?'host':'floor'
  function socket(id:string,center:Vec,size:Vec=[.01,.01,.01],part=root){
    a.sockets.push({id,center,size,part,rotation})
    return id
  }
  const points:Extension['points']=[],stores:Extension['stores']=[],slots:Extension['slots']=[]
  const bearings=[-.3,.3].map((s,i)=>socket('mount-'+i,[s*a.levels[0].bounds[0],0,mount==='wall'?(back?-.28:-.24):0]))
  function use(key:string,part:string,hand:Vec,z:number,space=key){
    const stance=socket(key+'-stance',[hand[0],0,z])
    const body=socket(key+'-body',[hand[0],1,z],[.7,2,.7])
    const control=socket(key,hand,undefined,part)
    const p:Extension['points'][number]={id:key,part,socket:control,verb:'use',handler:'bar',profiles:['adult'],entry:[body],exit:[body],
      body,required:[...new Set([root,part])],spaces:[space],targets:{hand:control,stance,facing:socket(key+'-look',[hand[0],1,hand[2]])}}
    points.push(p)
    return p
  }
  function store(p:typeof points[number],kind:string,size:Vec,grams:number){
    p.store=p.id
    stores.push({id:p.id,point:p.id,anchor:p.socket,inside:size,opening:size,volume:size[0]*size[1]*size[2],grams,count:1,
      types:[kind],rotations:[0],closure:p.motion?'moving':'open',lock:null})
  }
  function plane(key:string,c:Vec,w:number,grams:number){
    slots.push({id:key,plane:socket(key+'-base',c,[w,.001,w]),bounds:socket(key+'-limit',[c[0],c[1]+.1,c[2]],[w,.2,w]),grams})
  }
  if(seat){
    const y=name==='stool'?.75:.706
    const pelvis=socket('pelvis',[0,y,0],undefined,'pad')
    const entry=[-.58,.58,0].map((x,i)=>socket('approach-'+i,[x,1,x?0:.66],[.58,2,.58]))
    points.push({id:'sit',part:'pad',socket:pelvis,verb:'sit',handler:'sit',profiles:['adult'],entry,exit:entry,
      body:socket('body',[0,1,0],[.58,2,.58]),required:['base','pad'],spaces:['seat'],targets:{pelvis,
        left:socket('left',[-.09,y-.46,-.156]),right:socket('right',[.09,y-.46,-.156]),facing:socket('facing',[0,y,-1])}})
  }else if(back){
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const glass=j===2&&name.endsWith('rack'),y=name.startsWith('pub')?.813+j*.411:.84+j*.41
      const p=use('slot-'+j+'-'+i,'shelf',[(i-3.5)*.168,y,-.14],.37)
      if(glass)socket(p.id+'-inverted',[(i-3.5)*.168,y+.165,-.14],undefined,'shelf')
      store(p,glass?'glass':'bottle',glass?[110,190,110]:[120,340,120],glass?500:1500)
    }
  }else if(name==='well'){
    const p=use('ice','cover',[0,.927,-.21],-.6748)
    p.motion={kind:'slide',axis:[0,0,1],part:'cover',travel:.25,sweep:socket('sweep',[0,.92,0],[.501,.02,.501])}
    store(p,'ice',[500,266,500],20000)
  }else if(name.includes('tower')){
    const pub=name==='pub-tower',n=pub?5:Number(name.slice(-1))
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*(pub?.223:.16)
      const p=use('line-'+i,'header',[x,.445,-.58],pub?-1.183:-1.17,'worker')
      p.slot=p.id;plane(p.id,[x,.0024,-.64],.11,1500)
      socket(p.id+'-pivot',[x,.305,-.58]);socket(p.id+'-nozzle',[x,.24,-.64])
      socket(p.id+'-travel',[x,.375,-.61],[.12,.24,.16])
    }
  }else if(name==='mat')plane('pad',[0,.006,0],.22,3000)
  else if(name==='rail'||name==='bay'){
    for(const [i,x] of [-.375,.375].entries()){
      plane('drink-'+i,[x,1.055,-.115],.14,1500)
      const p=use('rest-'+i,root,[x-.16,1.055,-.045],.4)
      p.targets.right=socket('right-'+i,[x+.16,1.055,-.045])
    }
  }else if(name==='molly'){
    for(const k of stoolKeys)plane('drink-'+k,[-3.94+k*.836,.9805,-.115],.14,1500)
    plane('end',[4.287,.9805,-.115],.14,1500)
  }
  const data:Extension={version:1,variant:'house',revision:1,family:id,kind:seat?'chair':points.length||slots.length?'functional':'decorative',
    reason:'Fixed component of host assembly',mount:'fixed',supports:[mount],bearings,installation:[],hands:2,
    size:a.levels[0].bounds.map(v=>Math.ceil(v*1000)) as Vec,dryGrams:a.grams,cents:a.cents,valuationRevision:1,
    roles:a.roles,points,stores,slots,grips:[],levels:a.levels.map(()=>structuredClone(a.sockets))}
  const result=define(a,data)
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  return result.definition
}

export const stoolKeys=[0,1,2,4,5,6,7,8]
export type Piece={name:string,u:number,v:number,y:number,wear:number}
export function plan(){
  const pieces:Piece[]=[]
  const add=(name:string,u:number,v:number,y=0)=>pieces.push({name,u,v,y,wear:pieces.length%10})
  add('molly',3.4545,.103)
  for(const k of stoolKeys)add('high-seat',2.991,-3.837+k*.836)
  for(const v of [-2.69,1.734]){
    add('pub-tower',3.4545,v-.045,.9805)
    for(let j=0;j<5;j++)add('lever',4.0345,v-.491+j*.223,1.2855)
  }
  add('well',3.9627,-.20)
  add('mat',3.8945,.54,.9805);add('mat',3.5945,.99,.9805)
  for(let k=0;k<6;k++){
    const v=-3.759+k*1.519
    add(k===2?'pub-rack':'pub-cabinet',5.94,v)
    for(let j=0;j<4;j++)for(let i=0;i<8;i++)
      add(k===2&&j===2?'glass':'display-'+((k+j+i)%4),6.08,v+(i-3.5)*.168,.813+j*.411)
  }
  return Object.freeze(pieces.map(p=>Object.freeze(p)))
}
export type Access={separation:number,backing:'solid'|'glass',aperture:number,drain:number}
export function allowed(a:Access){
  return a.separation>=1.6&&a.backing==='solid'&&a.aperture>=.7&&a.drain>=0&&a.drain<=2.4
}
export function validate(d:Definition,access:Access){
  const pose={center:[0,0,0] as Vec,rotation}
  return fit(d,pose,{instance:d.key,support:{id:d.data.supports[0],pose,ancestors:[],gap:v=>d.data.supports[0]==='wall'?v[2]+(d.asset.model==='rail'?.24:.28):v[1]},
    obstacles:[],connected:allowed(access),required:d.data.points.map(p=>p.id),route:()=>access.aperture>=.7})
}
export async function prepare(rows:readonly Piece[],signal:AbortSignal,travel=0,owner?:Furniture){
  const models=new Map<string,Awaited<ReturnType<typeof loadLevel>>>()
  const defs=new Map<string,Definition>()
  const release=()=>{for(const m of models.values())m.release();models.clear()}
  try{
    const loaded=await Promise.allSettled([...new Set(rows.map(p=>p.name))].map(async name=>{
      const response=await fetch('/assets/things/'+id+'/'+name+'/manifest.json',{signal})
      if(!response.ok)throw Error(name+' unavailable')
      const d=describe(await response.json())
      signal.throwIfAborted()
      if(d.asset.item!==id||d.asset.model!==name||!validate(d,{separation:1.6725,backing:'solid',aperture:1.128,drain:0}).ok)throw Error('Invalid '+name)
      if(owner){
        const result=owner.define(d.asset,d.data)
        if(!result.ok)throw Error(JSON.stringify(result.errors))
      }
      defs.set(name,d)
      models.set(name,await loadLevel(d.asset,'house',0,signal))
    }))
    signal.throwIfAborted()
    for(const r of loaded)if(r.status==='rejected')throw r.reason
    const batch=new Batch(),colour=new Color()
    const spans:{name:string,part:string,u:number,v:number,y:number,start:number,end:number}[]=[]
    let triangles=0
    for(const {name,u,v,y,wear} of rows){
      const d=defs.get(name)!
      triangles+=costFor(d.asset,'house',0,{instance:name},1).triangles
      batch.frame(u,y,v,-Math.PI/2,()=>{
        for(const [part,obj] of models.get(name)!.parts){
          if(!(obj instanceof Mesh))throw Error('Invalid mesh')
          const {position:p,normal:n,color:c,uv,uv1}=obj.geometry.attributes
          const start=batch.kinds.length
          if(['lever','well','glass','serving'].includes(name)||part==='strip')
            spans.push({name,part,u,v,y,start,end:start+p.count})
          for(let i=0;i<p.count;i++){
            const k=uv1.getX(i),scale=k===22?.128:k===14?.25:.5
            const xyz:V=[p.getX(i),p.getY(i),p.getZ(i)+(part==='cover'?travel:0)]
            const normal:V=[n.getX(i),n.getY(i),n.getZ(i)]
            colour.setRGB(c.getX(i),c.getY(i),c.getZ(i))
            const finish=k===8?1:wear<2?1.04:wear===9?.91:1
            batch.indices.push(batch.kinds.length)
            batch.add(xyz,normal,colour,k,uv.getX(i)/scale,uv.getY(i)/scale,finish)
          }
        }
      })
    }
    const geometry=batch.geometry()
    const {position,normal,color,surface}=geometry.attributes
    const movable=spans.map(span=>{
      const {start,end}=span
      return {...span,base:position.array.slice(start*3,end*3),norm:normal.array.slice(start*3,end*3),rgb:color.array.slice(start*3,end*3)}
    })
    for(const {name,start,end} of movable)if(name==='serving')
      for(let i=start;i<end;i++)position.setXYZ(i,4.0945,.9829,1.689)
    function paint(state:ReturnType<ReturnType<typeof station>['view']>){
      for(const {name,part,u,v,y,start,end,base,norm,rgb} of movable){
        const pull=name==='lever'&&Math.abs(v-1.689)<.001
        const glass=name==='glass'&&Math.abs(v+.805)<.001
        const strip=part==='strip'
        if(!(pull||glass||strip||name==='serving'||part==='cover'||part==='scoop'))continue
        const angle=pull?state.lever:part==='scoop'?state.lift*1.5:0
        const c=Math.cos(angle),s=Math.sin(angle)
        for(let i=start;i<end;i++){
          const j=3*(i-start),x=base[j]-u,h=base[j+1]-y,z=base[j+2]-v
          let X=x*c-h*s,Y=h*c+x*s,Z=z,visible=true
          if(part==='cover')X-=state.cover*.25
          if(part==='scoop'){Y+=state.lift*.26;X+=state.lift*.28}
          if(strip){
            surface.setX(i,state.watts?8:14)
            const k=state.watts?1:.032
            color.setXYZ(i,rgb[j]*k,rgb[j+1]*k,rgb[j+2]*k)
          }
          if(glass)visible=!!state.rack[3]
          if(name==='serving'){
            visible=!!state.glass&&!state.holder
            // Invert the truncated cone's volume curve to get the surface height.
            const f=(Math.cbrt(.03**3+state.fill/568*(.043**3-.03**3))-.03)/.013
            if(part==='liquid'){
              visible=visible&&state.fill>0
              Y=.004+(h-.004)*f
              if(h>.08){X*=(.03+.013*f)/.043;Z*=(.03+.013*f)/.043}
            }
            if(part==='flow'){visible=visible&&state.flow;if(h<.2)Y=.004+.156*f}
          }
          position.setXYZ(i,u+(visible?X:0),y+(visible?Y:0),v+(visible?Z:0))
          normal.setXYZ(i,norm[j]*c-norm[j+1]*s,norm[j+1]*c+norm[j]*s,norm[j+2])
        }
      }
      position.needsUpdate=normal.needsUpdate=color.needsUpdate=surface.needsUpdate=true
    }
    return {geometry,paint,definitions:catalogue([...defs.values()]),triangles}
  }finally{release()}
}

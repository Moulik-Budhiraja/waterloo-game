import {verifyBoards} from './boards.mjs'
import {createHash} from 'node:crypto'
import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,mkdtempSync,renameSync,rmSync,realpathSync} from 'node:fs'
import {sep,resolve} from 'node:path'
import {readAsset,socketsFor,shapesFor,partsFor} from '../../../src/things/asset-pipeline/index.ts'
import {furniture,places} from '../../../src/arts-furniture.ts'
import {apron,steps,tread,rise,porterGrade} from '../../../src/porter-plan.ts'
import {extract,slab} from '../../../src/things/traversal-markup/index.ts'
import assert from 'node:assert/strict'

export const bytes=v=>JSON.stringify(v,(_,q)=>{
  if(typeof q==='number'&&!Number.isFinite(q))throw Error('nonfinite')
  return q&&typeof q==='object'&&!Array.isArray(q)?Object.fromEntries(Object.keys(q).sort().map(k=>[k,q[k]])):q
})+'\n'
const hash=v=>createHash('sha256').update(v).digest('hex')
const recipe='public/assets/things/asset-pipeline/court-bench/manifest.json'
export function families(reverse=false){
  const asset=readAsset(JSON.parse(read(recipe))),state={instance:'template'}
  const shapes=shapesFor(asset,state),seat=shapes.find(q=>q.id==='seat')
  const top=seat.center[1]+seat.size[1]/2,front=seat.center[2]+seat.size[2]/2
  const source=hash(bytes(['v1',...[recipe,'public/assets/campus-bench.glb','tools/campus-bench.py',
    'src/arts-furniture.ts','src/porter-plan.ts','src/porter-skin.ts','src/things/traversal-markup/index.ts','tools/things/traversal-markup/boards.mjs',import.meta.filename].map(path=>hash(read(path)))]))
  const base={version:1,source,date:'2026-12-25',reason:'Structural profile from owner geometry',floor:0}
  const court=['Backed','Backless','Dining','Table'].map(variant=>{
    const backed=variant==='Backed',table=variant==='Table'
    const depth=backed?seat.size[2]:(table?35:23)*.0254
    const sockets=backed?socketsFor(asset,state):table?[]:places.map((x,i)=>({
      id:'seat-'+i,center:[x,18*.0254,variant==='Dining'?-.125:0],size:[.6,.001,depth],rotation:[0,0,0,1]}))
    return {...base,owner:'arts-furniture',model:variant==='Dining'?'Backless':variant,variant,
      part:'timber',material:'wood',surface:'boards',table,sockets,complete:true,canCross:!backed,
      posture:variant.toLowerCase(),triangles:slab(-1.2065,1.2065,backed?front:depth/2,depth,table?29*.0254:top),
      slats:{count:backed?5:table?9:6,gap:backed?.0065:.007}}
  })
  for(const profile of court)profile.slats.boards=verifyBoards(profile)
  const occurrences=furniture.map(([model,,u,v])=>model==='Backless'&&furniture.some(q=>q[0]==='Table'&&q[3]===v&&Math.abs(q[2]-u)<1)?'Dining':model)
  const stairs=[],trim=[],rails=[-4.151,-2.624,2.624,4.151]
  for(let i=0;i<steps;i++){
    const y=porterGrade-i*rise,z=apron+tread*(i+1)
    trim.push({center:[0,y+.002,z-.031],size:[8.428,.008,.063]},{center:[0,y-.036,z],size:[8.428,.071,.018]})
    for(let j=1;j<rails.length;j++)stairs.push({...base,owner:'porter-skin',model:'approach',variant:'rest',
      part:'tread-'+i,material:'concrete',surface:'tread-'+i+'-'+j,posture:'step',canCross:false,floor:y-rise,
      triangles:slab(rails[j-1]+.044,rails[j]-.044,z,tread,y)})
  }
  function compile(profiles){
    return profiles.map(profile=>{
      if(reverse)profile.triangles.reverse()
      const marks=extract(profile,source)
      profile.triangles.sort((a,b)=>bytes(a)<bytes(b)?-1:1)
      return {profile,marks}
    })
  }
  const states=['intact','stripped','absent'].map(name=>{
    const flags={...state,present:name!=='absent',timber:name!=='stripped'}
    return {name,parts:partsFor(asset,flags).map(p=>p.id),sockets:socketsFor(asset,flags).map(s=>s.id),
      shapes:shapesFor(asset,flags).map(s=>s.id)}
  })
  assert.deepEqual(states.map(s=>[s.sockets.length,s.shapes.length]),[[3,12],[0,10],[0,0]])
  return {court:{source,profiles:compile(court),occurrences,shapes,states},
    steps:{source,profiles:compile(stairs),trim,rails}}
}
export function external(dir){
  if(!dir)throw Error('missing --out DIR')
  assert(!(resolve(dir)+sep).startsWith(realpathSync('.')+sep))
  mkdir(dir,{recursive:true})
  const path=realpathSync(dir)
  assert(!(path+sep).startsWith(realpathSync('.')+sep))
  return path
}
export function stage(root,data,signal){
  mkdir(root,{recursive:true})
  const lock=root+'/.writer'
  mkdir(lock)
  let tmp
  try{
    tmp=mkdtempSync(root+'/.stage-')
    const audit={}
    for(const [family,value] of Object.entries(data)){
      assert(/^[a-z][a-z0-9-]*$/.test(family))
      const payload=bytes(value),file=hash(payload)+'.json'
      const manifest={version:1,generator:1,family,source:value.source,files:[file]}
      manifest.revision=hash(bytes(manifest))
      write(tmp+'/'+file,payload)
      assert.equal(hash(read(tmp+'/'+file))+'.json',file)
      write(tmp+'/'+family+'.json',bytes(manifest))
      audit[family]=manifest
    }
    signal?.throwIfAborted()
    for(const m of Object.values(audit))for(const file of [...m.files,m.family+'.json'])
      renameSync(tmp+'/'+file,root+'/'+file)
    return audit
  }finally{
    if(tmp)rmSync(tmp,{recursive:true,force:true})
    rmSync(lock,{recursive:true})
  }
}
export function build(out,publish=false){
  const data=families(),other=families(true)
  const counts={}
  for(const [family,{profiles,source}] of Object.entries(data)){
    const keys=new Set(),kinds={}
    for(const {profile,marks} of profiles){
      assert.equal(profile.source,source)
      assert.deepEqual(extract(profile,source),marks)
      for(const mark of marks){
        const key=bytes([mark.owner,mark.model,mark.variant,mark.part,mark.key])
        assert(!keys.has(key),'duplicate '+key)
        keys.add(key)
        kinds[mark.kind]=(kinds[mark.kind]??0)+1
      }
    }
    counts[family]={profiles:profiles.length,kinds}
  }
  const a=stage(out+'/first',data),b=stage(out+'/second',other)
  assert.deepEqual(a,b)
  for(const m of Object.values(a))for(const f of [...m.files,m.family+'.json'])
    assert.deepEqual(read(out+'/first/'+f),read(out+'/second/'+f))
  write(out+'/audit.json',bytes({manifests:a,counts}))
  if(publish)stage('public/assets/things/traversal-markup',data)
  return data
}
if(import.meta.main){
  const [cmd,...args]=process.argv.slice(2)
  assert(['check','build'].includes(cmd)&&args.includes('--out'))
  assert(cmd==='build'||!args.includes('--publish'))
  build(external(args[args.indexOf('--out')+1]),args.includes('--publish'))
}

import {panelLayout,validatePanel} from './panels.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {sha} from '../asset-pipeline/measure.mjs'
import {sources} from './entries.mjs'

const here=import.meta.dirname
export const pins=JSON.parse(readFileSync(join(here,'fonts.json')))
export function verifyFonts(expected=pins){
  for(const [path,digest] of Object.entries(pins))
    if(expected[path]!==digest||sha(readFileSync(join(here,path)))!==digest)throw Error('bad-font-digest '+path)
}
const cache=new Map()
function shape(keys){
  const missing=[...new Set(keys.map(k=>JSON.stringify(k)))].filter(k=>!cache.has(k))
  if(missing.length){
    const {length}=missing
    let result
    try{
      result=JSON.parse(execFileSync(process.env.FACE_PYTHON||'python3',[join(here,'shape.py')],{
        input:'['+missing.join(',')+']',stdio:'pipe',maxBuffer:16e6}))
    }catch(e){throw Error(e.stderr?.toString().trim().split('\n').at(-1)??e.message)}
    if(result.length!==length)throw Error('shaping incomplete')
    missing.forEach((k,i)=>cache.set(k,result[i]))
  }
  return keys.map(k=>cache.get(JSON.stringify(k)))
}
const check=(ok,reason)=>{if(!ok)throw Error(reason)}
const id=/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
function validate(e){
  check(e.version===1&&e.units==='mm'&&Number.isSafeInteger(e.revision)&&e.revision>0,'version, revision or units')
  for(const key of ['id','owner','municipality','authority','family','variant'])
    check(typeof e[key]==='string'&&id.test(e[key]),'invalid '+key)
  for(const key of ['roadId','ruleId','inventoryId','destinationId'])
    check(e[key]===null||typeof e[key]==='string'&&e[key].trim(),'invalid '+key)
  for(const key of ['mount','fasteners','thickness','outline','font','colour','text','cap','width','height','finish','border'])
    check(['owner','drawing','observed','inferred','chosen','project'].includes(e.evidence?.[key]),'missing-evidence '+key)
  check(e.mount==='rear-centre'&&e.finish==='sign-sheet'&&Array.isArray(e.fasteners)&&e.fasteners.length===0,'unsupported mount or finish')
  if(!['ra-1','cw-611'].includes(e.family))return validatePanel(e)
  check(Object.hasOwn(sources,e.authority)&&e.source?.url===sources[e.authority].url&&e.source?.sha256===sources[e.authority]?.sha256&&
    /^\d{4}-\d\d-\d\d$/.test(e.source.accessed)&&
    (e.source.observed==='undated'||Number.isFinite(Date.parse(e.source.observed))),'missing-source')
  check(e.width===null||Number.isFinite(e.width)&&e.width>0,'invalid width')
  const blade=e.family==='cw-611'
  check(blade?e.authority==='waterloo'&&e.variant==='local':e.family==='ra-1'&&e.authority==='ontario','unknown-pattern')
  check(e.thickness===(blade?6:3)&&e.height===(blade?203:e.width),'invalid dimensions')
  if(Array.isArray(e.outline)){
    const loop=e.outline
    check(loop.length>=3&&loop.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)),'invalid-outline')
    const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x)
    const next=i=>loop[(i+1)%loop.length]
    for(const [i,a] of loop.entries()){
      const b=next(i)
      for(let j=i+2;j<loop.length;j++){
        if(i===0&&j===loop.length-1)continue
        const c=loop[j],d=next(j)
        check(cross(a,b,c)*cross(a,b,d)>0||cross(c,d,a)*cross(c,d,b)>0,'crossed-outline')
      }
    }
    check(loop.reduce((a,p,i)=>a+cross([0,0],p,next(i)),0)!==0,'zero-area')
  }
  check(e.outline===(blade?'rectangle':'octagon'),'invalid-outline')
  check(e.front&&!!e.reverse===blade,'missing-side')
}
export function fit(span,available=null,hasSuffix=true){
  check(Number.isFinite(span)&&span>0&&(available===null||Number.isFinite(available)&&available>=610&&available<=914),'invalid length')
  const limit=available??914,reclaim=hasSuffix?Math.min(8,Math.max(0,span-limit)):0
  const required=span-reclaim
  if(required>limit+1e-9)throw Object.assign(Error('does-not-fit '+required+' > '+limit),{required,available:limit})
  return {span,required,available:limit,gap:hasSuffix?24-reclaim:0,width:available??Math.max(610,Math.ceil(required-1e-9))}
}
function legend(side,available){
  const {name,suffix,direction,language}=side
  check(direction==null||suffix!=null,'direction-without-suffix')
  const names=[name,...(suffix!=null?[suffix]:[]),...(direction!=null?[direction]:[])]
  check(typeof language==='string'&&/^[a-z]{2,3}$/.test(language)&&(!direction||suffix)&&
    names.every(t=>typeof t==='string'&&t.trim()&&t.length<=128),'missing-content')
  const normalized=names.map(t=>t.normalize('NFC'))
  const requests=normalized.map(t=>[t,'barlow-condensed',language])
  if(direction)requests.push([' ','barlow-condensed',language])
  const curves=shape(requests)
  const space=direction?curves.pop().advance*76/curves[1].cap:0
  const runs=curves.map(({cap,bounds:[l,b,r,t],rings},i)=>{
    const height=i?76:102,scale=height/cap,w=(r-l)*scale,h=(t-b)*scale
    check(cap>0&&w>0&&h<=145,'does-not-fit height '+h)
    return {literal:normalized[i],font:'barlow-condensed-700',language,cap:height,units:cap,scale,width:w,
      baseline:-(b+t)*scale/2,align:'centre',bounds:[0,-h/2,w,h/2],offset:-l*scale,channel:'white',rings}
  })
  const report=fit(runs.reduce((n,r)=>n+r.width,40+space+(suffix?24:0)),available,!!suffix)
  let x=-(report.required-40)/2
  runs.forEach((r,i)=>{
    x+=i===1?report.gap:i===2?space:0
    r.bounds[0]+=x;r.bounds[2]+=x;r.offset+=x;x+=r.width
  })
  return {runs,report}
}
function layoutSide(side,available){
  const failures=[]
  for(const choice of [side,...(side.short??[])]){
    try{return {...legend({...side,...choice},available),failures}}
    catch(e){if(!e.message.startsWith('does-not-fit'))throw e;failures.push(e.message)}
  }
  throw Error(failures.join(', '))
}
const palette={white:'#fffdf3',red:'#b31c19',green:'#176b42',metal:'#939c9d'}
function reading(side,regions,result){
  return {side,right:side==='front'?1:-1,up:1,normal:side==='front'?1:-1,symbols:[],
    regions:regions.map(key=>({key,colour:palette[key],film:key==='white'?1:.18,light:0})),...result}
}
function road(e){
  const {cap,name,language}=e.front,w=e.width,cal=e.variant==='calibration'
  check(w>=600,'minimum-width 600')
  check(Number.isFinite(cap)&&cap>=200,'minimum-cap 200')
  check(cal?w===758&&cap===200:e.variant==='english'&&[600,750,900,1200].includes(w),'invalid Ra-1 variant')
  check(language==='en'&&name==='STOP'&&e.reverse===null,'unknown Ra-1 legend')
  // Keep the straight T and P exactly on the flat cap. Limit S/O overshoot to 3 mm total.
  const [master]=shape(['STOP'])
  const rings=master.map((glyph,i)=>glyph.map(loop=>loop.map(segment=>segment.map((n,j)=>{
    if(j%2===0)return (n-183)*cap/85
    return i===0?(189.5-n)*(cap+3)/88:i===2?(189-n)*(cap+3)/89:(189-n)*cap/85
  }))))
  const border=cal?24.5:w*.025,field=w-2*border,box=cal?580:field
  check(213*cap/85<box&&Math.min(field/2,(field/Math.SQRT2-(cap+3)/2))>106.5*cap/85,'ink-at-edge')
  const text={literal:name,font:'project-stop',cap,language,align:'centre',baseline:-cap/2,channel:'white',
    bounds:[-106.5*cap/85,-(cap+3)/2,106.5*cap/85,(cap+3)/2],rings:rings.flat()}
  return {width:w,border,field,sides:[reading('front',['white','red'],{runs:[text],report:{box,cap}})]}
}
export function compileFace(entry){
  const e=structuredClone(entry)
  validate(e);verifyFonts()
  let layout
  if(e.family==='cw-611'){
    const a=layoutSide(e.front,e.width),b=layoutSide(e.reverse,e.width)
    const width=Math.max(a.report.width,b.report.width)
    for(const side of [a,b])side.report.width=width
    layout={width,border:25,field:153,
      sides:[reading('front',['green','white'],a),reading('reverse',['green','white'],b)]}
  }else layout=e.family==='ra-1'?road(e):panelLayout(e,shape)
  const {width}=layout
  const model=layout.colours?e.family+'-'+Math.round(width)+'-'+Math.round(e.height):e.family+'-'+width
  return {entry:e,layout,layoutDigest:sha(JSON.stringify(layout)),sourceDigest:e.source.sha256,fontDigest:sha(JSON.stringify(pins)),
    recipe:{model,bounds:[width,e.height,e.thickness].map(v=>v*.001),part:'panel',slot:'sheet',socket:'mount',film:.2},
    fit:layout.sides.map(s=>s.report)}
}
export function compileSet(entries){
  check(new Set(entries.map(e=>e.id)).size===entries.length,'duplicate-id')
  // Batch known stock legends through one shaper process.
  const keys=entries.filter(e=>e.family==='cw-611').flatMap(e=>[e.front,e.reverse]
    .flatMap(s=>[s?.name,s?.suffix,s?.direction].filter(t=>typeof t==='string'&&t.trim())
      .map(t=>[t.normalize('NFC'),'barlow-condensed',s.language])))
  if(keys.length){verifyFonts();shape(keys)}
  return [...entries].sort((a,b)=>a.id.localeCompare(b.id)).map(compileFace)
}

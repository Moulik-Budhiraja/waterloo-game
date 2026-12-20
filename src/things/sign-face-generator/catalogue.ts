import {readAsset} from '../asset-pipeline/index.ts'

export type Side='front'|'reverse'
type Run={literal:string,font:string,language:string,cap:number,baseline:number,bounds:number[],channel:string}
type Source={url:string,page:number,date:string,observed:string,accessed:string,sha256:string}
type Evidence='owner'|'observed'|'drawing'|'inferred'|'chosen'|'project'
type Message={name?:string|string[],suffix?:string,direction?:string,language?:string,cap?:number,
  district?:string,code?:string,number?:string,arrow?:string,colour?:string,hand?:string,size?:number[],value?:number}
const families=['cw-611','ra-1','edwin','district','ontario','cw-601','cw-602','cw-621','historic','park','route','direction','campus','campus-map','profile'] as const
export type Entry={
  id:string,version:1,revision:number,owner:string,municipality:string,authority:string,family:typeof families[number],
  variant:string,source:Source,evidence:Record<string,Evidence>,units:'mm',width:number|null,height:number,
  thickness:number,outline:string,mount:'rear-centre',fasteners:number[][],finish:'sign-sheet',
  roadId:string|null,destinationId:string|null,ruleId:string|null,inventoryId:string|null,front:Message,reverse:Message|null
}
type Region={side:number,region:number,print:boolean,film:number,light:number,triangles:number,uv:number[]}
type Level={version:1,digest:string,part:'panel',slot:'sheet',primitive:0,regions:Record<string,Region>}
export type Face={entry:Entry,model:string,manifestDigest:string,layoutDigest:string,fontDigest:string,sourceDigest:string,
  layout:{width:number,field:number,border:number,sides:{side:Side,normal:number,right:number,runs:Run[]}[]},
  levels:Level[]}
export type Accessory=Pick<Face,'model'|'levels'|'manifestDigest'>&{entry:{id:'clamp'}}
type Catalogue={version:1,faces:Face[],clamp:Accessory}
function immutable<T>(x:T):T{
  if(x&&typeof x==='object'){
    for(const v of Object.values(x))immutable(v)
    Object.freeze(x)
  }
  return x
}
const key=/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/,digest=/^[a-f0-9]{64}$/
export function readCatalogue(data:unknown){
  const c=structuredClone(data) as Catalogue
  if(c.version!==1||!c.faces.length||c.clamp.entry.id!=='clamp')throw Error('Invalid face catalogue')
  const ids=new Set<string>()
  for(const f of [...c.faces,c.clamp]){
    if(!key.test(f.model)||!key.test(f.entry.id)||ids.has(f.entry.id))throw Error('Invalid or duplicate face '+f.entry.id)
    ids.add(f.entry.id)
    if(!digest.test(f.manifestDigest)||f.levels.length!==3)throw Error('Missing face assets')
    for(const l of f.levels){
      if(l.version!==1||!digest.test(l.digest)||l.part!=='panel'||l.slot!=='sheet'||l.primitive!==0||
        !Object.keys(l.regions).length||Object.values(l.regions).some(r=>!Number.isInteger(r.triangles)||r.triangles<1||
          r.uv.length!==4||!r.uv.every(Number.isFinite)||!Number.isFinite(r.film)||r.film<0||r.film>1||!Number.isFinite(r.light)||r.light<0||r.light>1||r.light!==0&&r.film!==0))throw Error('Invalid channel record')
    }
  }
  for(const f of c.faces){
    const e=f.entry
    if(e.version!==1||e.units!=='mm'||!Number.isInteger(e.revision)||e.revision<1||
      ![f.sourceDigest,f.fontDigest,f.layoutDigest].every(d=>digest.test(d))||e.source.sha256!==f.sourceDigest||
      !families.includes(e.family)||f.layout.sides.length!==(e.reverse?2:1)||
      ['edwin','district','cw-611'].includes(e.family)&&!e.reverse||
      f.layout.sides.some((s,i)=>s.normal!==(i?-1:1)||s.right!==s.normal||!s.runs.length&&!['ontario','profile'].includes(e.family)||
        s.runs.some(r=>!r.literal.trim()||!(r.cap>0)||r.bounds.length!==4||!r.bounds.every(Number.isFinite))))throw Error('Invalid face '+e.id)
  }
  return immutable(c)
}
export function describeFace(c:Catalogue,id:string,revision:number){
  const f=c.faces.find(r=>r.entry.id===id)
  if(!f)throw Error('Unknown face '+id)
  if(f.entry.revision!==revision)throw Error('Stale or unknown revision '+id)
  return f
}
export const root='/assets/things/sign-face-generator/'
export async function manifest(f:Face|Accessory,signal:AbortSignal){
  const response=await fetch(root+f.model+'/manifest.json',{signal})
  if(!response.ok)throw Error('Missing manifest '+f.model)
  const bytes=await response.arrayBuffer()
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
  if(hash!==f.manifestDigest)throw Error('Manifest digest '+f.model)
  const asset=readAsset(JSON.parse(new TextDecoder().decode(bytes)))
  const variant=asset.variants.find(v=>v.id===f.entry.id)
  if(asset.item!=='sign-face-generator'||asset.model!==f.model||!variant||
     variant.outputs.some((name,i)=>asset.files[name].sha256!==f.levels[i].digest))throw Error('Unmatched channels')
  return asset
}

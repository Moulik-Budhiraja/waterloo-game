import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {point} from '../../elevation.mjs'
import {json} from '../placement-data/records.mjs'

export const frozen=JSON.parse(readFileSync(new URL('../../world/findings/spec-campus-building-registry/survey.json',import.meta.url)))
const get=url=>execFileSync('curl',['-fsSL','--max-time','35',url],{encoding:'utf8',maxBuffer:8e6})
const request=url=>JSON.parse(get(url))
export function scan(url,read=request){
 const metadata=()=>read(url+'?f=json').editingInfo.dataLastEditDate
 const edit=metadata(),query=url+'/query?where=1%3D1&'
 const {count}=read(query+'returnCountOnly=true&f=json')
 assert(Number.isInteger(edit)&&count>0)
 const rows=[],ids=new Set()
 const field=url===frozen.parking?'OBJECTID':'ObjectId'
 for(;;){
  const page=read(query+'outFields=*&returnGeometry=true&outSR=4326&orderByFields='+field+(rows.length?'&resultOffset='+rows.length:'')+'&f=json')
  for(const {attributes:a,geometry} of page.features){
   assert(geometry&&a.GlobalID&&!ids.has(a.GlobalID)&&(!rows.length||rows.at(-1)[field]<a[field]))
   ids.add(a.GlobalID)
   rows.push({...a,geometry})
  }
  if(!page.exceededTransferLimit)break
  assert(page.features.length&&rows.length<=count)
 }
 assert.equal(rows.length,count)
 assert.equal(metadata(),edit)
 return {url,edit,count,rows}
}
export function verify({buildings,parking}){
 const names=[...new Set(parking.rows.map(a=>a.LotName).filter(Boolean))].sort()
 for(const [layer,expected,convert] of [
  [buildings,frozen.rows,a=>[a.ObjectId,a.Identifier,a.buildingId,a.buildingCode,a.parentBuildingCode,a.GlobalID,...point(a.geometry.x,a.geometry.y)]],
  [parking,frozen.parkingRows,a=>[a.OBJECTID,a.GlobalID,a.LotName?names.indexOf(a.LotName):null]]
 ]){
  assert.equal(layer.count,expected.length)
  const byId=new Map(expected.map(row=>[row[0],row]))
  for(const a of layer.rows){
   const row=convert(a)
   assert.deepEqual(row,byId.get(row[0]))
   byId.delete(row[0])
  }
  assert.equal(byId.size,0,'missing source page')
 }
}
if(process.argv.includes('--survey')){
 const buildings=scan(frozen.layer),parking=scan(frozen.parking)
 const plans=get(frozen.plans).split('<h2>').slice(1).map(section=>({
  heading:section.split('</h2>')[0].trim(),
  links:Array.from(section.matchAll(/<a [^>]*href="([^"]*pdf_drawings[^"]*)"[^>]*>([^<]+)<\/a>/gi),m=>[m[2],m[1]])
 }))
 assert(plans.length>50)
 const accessURL='https://uwaterloo.ca/accessibility/getting-around/building-accessibility'
 const access=Array.from(get(accessURL).matchAll(/href="([^"]*getting-around\/building-accessibility\/[^"]*)"[^>]*>([^<]+)/g),
  m=>[m[2].trim(),new URL(m[1],accessURL).href])
 assert(access.some(([title])=>title.startsWith('DC ')))
 const old=new URL('directory.json',import.meta.url)
 let previous
 try{previous=JSON.parse(readFileSync(old))}catch(e){if(e.code!=='ENOENT')throw e}
 for(const layer of [buildings,parking]){
  const prior=new Map((layer===buildings?previous?.buildings:previous?.parking)?.rows.map(a=>[a.GlobalID,a]))
  const added=[],edited=[]
  for(const a of layer.rows){
   if(!prior.has(a.GlobalID))added.push(a.GlobalID)
   else if(json(prior.get(a.GlobalID))!==json(a))edited.push(a.GlobalID)
   prior.delete(a.GlobalID)
  }
  console.error(layer.url,layer.count,{added,edited,removed:[...prior.keys()]})
 }
 console.log(JSON.stringify({retrieved:new Date().toISOString().slice(0,10),buildings,parking,plans:plans.filter(p=>p.links.length),accessURL,access},null,1))
}

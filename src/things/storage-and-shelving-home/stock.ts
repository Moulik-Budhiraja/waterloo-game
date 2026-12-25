import type {Definition,Vec} from '../furniture-asset-contract/index.ts'
import {mm} from './catalogue.ts'

export type Assignment='games'|'common'|'reader'|'student'|'media'|'dining'|'storage'|'hobby'|'vacant'
export type Good={key:string,kind:string,size:Vec,mass:number,cents:number,bay:string,center:Vec,pattern:number,cover?:string}
export function plan(def:Definition,line:Assignment,seed=0){
 const rows:Good[]=[],model=def.asset.model
 const stores=def.data.stores
 const anchor=(i:number)=>def.asset.sockets.find(s=>s.id===stores[i].anchor)!.center.map(n=>n*1000)
 function add(kind:string,i:number,size:Vec,mass:number,cents:number,offset:Vec=[0,0,0],cover?:string){
  const bay=stores[i],base=anchor(i)
  const center=mm(base.map((n,j)=>n+offset[j]+(j===1?size[j]/2:0)))
  const n=rows.filter(r=>r.kind===kind).length
  const pattern=(seed+n*5)%(kind==='game'||kind==='keepsake'?4:8)
  const key=kind+'-'+n
  if(!bay.types.includes(kind)||size.some((s,j)=>s+(j===1?offset[j]+5:2*Math.abs(offset[j])+10)>bay.inside[j]))throw Error('No fitted position for '+key)
  rows.push({key,kind,size,mass,cents,bay:bay.id,center,pattern,cover})
 }
 if(line==='vacant')return rows
 if(line==='dining'){
  for(const i of [1,2,4,5])add('saucer',i,[200,190,200],350,0)
 }else if(line==='media'){
  const i=model==='bench'?0:2,x=-stores[i].inside[0]/2+5
  for(let j=0;j<4;j++)add('media',i,[190,15,135],100,3500,[x+95,j*15,-97.5],j<3?'media-'+(j+1):undefined)
  add('paperback',i,[180,25,110],250,1500,[x+285,0,-110])
  add('paperback',i===0?1:i,[180,25,110],250,1500,[i===0?x+90:x+470,0,-110])
  add('hobby',i,[220,80,160],600,3000,[x+305,0,55])
 }else if(line==='storage'||line==='hobby'){
  if(model==='deep')add('tub',0,[560,280,390],1400,1800)
  else if(line==='hobby')add('hobby',0,[220,80,160],600,3000)
 }else if(model==='cube'){
  add('game',0,[280,65,270],1000,3000,[-22.5,0,-45])
  if(line==='games')add('game',2,[280,65,270],1000,3000,[-22.5,0,-45])
  else add('keepsake',2,[100,120,100],300,1000,[-112.5,0,-130])
 }else{
  let x=-stores[0].inside[0]/2+13
  for(let j=0;j<(line==='reader'?12:6);j++){
   const size:Vec=j%2?[30,240,165]:[25,180,110]
   add('book',0,size,j%2?500:250,j%2?3500:1500,[x+size[0]/2,0,stores[0].inside[2]/2-10-size[2]/2])
   x+=size[0]+5
  }
 }
 for(const s of stores){
  const group=rows.filter(r=>r.bay===s.id)
  if(group.length>s.count||group.reduce((a,b)=>a+b.mass,0)*5>s.grams*4||
    group.reduce((a,b)=>a+b.size.reduce((x,y)=>x*y),0)*5>s.volume*3)throw Error('Generated capacity '+s.id)
 }
 return rows
}

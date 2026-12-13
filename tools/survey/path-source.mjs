// Build quarter-metre multispectral samples from three City imagery flights.
// Read the same ground pixel in each year. Work a strip at a time so this
// doesn't require the full three gigapixel images in memory.
import {mkdirSync,existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {Atlas} from '../streets-source.mjs'
import {insideWorld} from '../../src/geo.ts'
import {Cloud} from './cloud.mjs'

export const scale=4, side=1024, cells=side*side, metreSpan=side/scale
// Keep the central tiles' file names stable across survey expansions.
// Add a two-tile skirt west and north. Tile keys must remain distinct
// even for negative samples outside the edge of the survey.
export const tileKey=(i,j)=>(i+2)+16*(j+2)
export function* tiles(){
  for(let i=-2;i<11;i++)for(let j=-2;j<10;j++){
    const x=-1040+i*metreSpan,z=-992+j*metreSpan
    // Test a small grid so no part of a tile touching the lake is skipped.
    let overlaps=false
    for(let u=0;u<=256&&!overlaps;u+=32)for(let v=0;v<=256;v+=32){
      if(insideWorld(x+u,z+v,-48)){overlaps=true;break}
    }
    if(!overlaps)continue
    yield {i,j,x,z,id:i+'_'+j}
  }
}

export const cacheFile=(folder,layer,id)=>join(folder,layer+'_'+id+'.bin')
function save(folder,layer,id,buf){
  const path=cacheFile(folder,layer,id)
  writeFileSync(path+'.tmp',buf)
  renameSync(path+'.tmp',path)
}

async function colour(tile,a,out){
  const {x,z,id}=tile
  if(existsSync(cacheFile(out,a.layer,id)))return
  const {data,width}=await a.crop(x+128,z+128,256,256,0,8)
  const dst=Buffer.alloc(cells*3)
  for(let v=0,k=0;v<side;v++)for(let u=0;u<side;u++){
    for(let i=0;i<3;i++){
      const h=(v*width+u)*8+i
      dst[k++]=(data[h]+data[h+4]+data[h+width*4]+data[h+width*4+4]+2)>>2
    }
  }
  if(!dst.some(v=>v>0&&v<248))throw Error('Missing photographic coverage in '+a.layer+' at '+id)
  save(out,a.layer,id,dst)
}

// The Waterloo acquisition has two groups of overlapping flight strips.
// Keep them disjoint when fitting and evaluating path heights.
export function scanCloud(folder,out,group='laser'){
  const scans=new Cloud(folder,6)
  for(const {x,z,id} of tiles()){
    if(existsSync(cacheFile(out,group,id)))continue
    const height=new Float32Array(cells),weight=new Uint16Array(cells)
    const strength=new Uint32Array(cells),shade=Buffer.alloc(cells),roofs=Buffer.alloc(cells)
    scans.strip(x+128,z+128,256,256,0,(u,v,y,kind,intensity,r,strip)=>{
      if(group==='laser-fit'&&strip>=128||group==='laser-check'&&strip<128)return
      const i=Math.floor((u+128)*scale),j=Math.floor((v+128)*scale)
      if(i===side||j===side||i<0||j<0)return
      const k=i+j*side
      if(kind===6){roofs[k]=255;return}
      if(kind===1&&(r&15)<r>>4)shade[k]=255
      if(kind!==2)return
      height[k]+=y
      strength[k]+=intensity
      weight[k]++
    })
    // 75 cm robust neighbourhood for intensity. Height also gets a finer
    // channel for profiling the edge of an individual curb or stair.
    const dst=Buffer.alloc(cells*8),v=new DataView(dst.buffer,dst.byteOffset)
    for(let k=0;k<cells;k++){
      let s=0,t=0,h=0,r=0,l=0
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
        const p=k+j*side+i
        if(p<0||p>=cells||Math.abs((k&1023)-(p&1023))>1)continue
        const w=(2-Math.abs(i))*(2-Math.abs(j))
        s+=strength[p]*w
        t+=weight[p]*w
        h+=height[p]*w
        r+=roofs[p]*w;l+=shade[p]*w
      }
      v.setInt16(8*k,t?Math.round(h/t*100):-32768,true)
      v.setUint16(8*k+2,t?Math.round(s/t):0,true)
      v.setInt16(8*k+4,weight[k]?Math.round(100*height[k]/weight[k]):-32768,true)
      dst[8*k+6]=Math.round(r/16)
      dst[8*k+7]=Math.round(l/16)
    }
    save(out,group,id,dst)
  }
}
export function samples(dir,id){
  const get=key=>readFileSync(cacheFile(dir,key,id))
  const a=get('laser')
  return {spring:get(42),summer:get(43),fresh:get(44),raw:a,laser:new Int16Array(a.buffer,a.byteOffset,cells*4)}
}

if(import.meta.main){
  const [target,archive,lidar,...selection]=process.argv.slice(2)
  mkdirSync(target,{recursive:true})
  for(const key of selection.length?selection:['laser',44,42,43]){
    if(['laser','laser-fit','laser-check'].includes(key))scanCloud(lidar,target,key)
    else {
      const a=new Atlas(archive,+key,4)
      for(const tile of tiles())await colour(tile,a,target)
    }
    console.log(key,'done')
  }
}

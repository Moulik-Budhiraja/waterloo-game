// Measure each outline on one dated flight of NRCan's High Resolution Digital
// Elevation Model (Open Government Licence - Canada), 1 m surface minus ground.
//   node lidar.mjs <flight> <outline directory> <out>
// Row: [source/id, pixels, covered share, height quantiles 10/25/50/75/90 in cm,
//       eave cm, median slope %, flat share, roof directions along/across share]
import fs from 'node:fs'
import {join} from 'node:path'
import {createInterface} from 'node:readline'
import {fromUrl,getDecoder} from 'geotiff'
import proj4 from 'proj4'
import {point} from '../../elevation.mjs'

const base='https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/'
export const flights={
  '2025':{file:'ON-Upper_Thames_Grand_River_2025-1m',date:'2025-11-14'},
  '2018':{file:'ON-Lake_Erie_2018-1m',date:'2018-05-08'},
  '2017':{file:'ON-Lake_Erie_Fall_2017-1m',date:'2017-12-06'},
  '2014':{file:'VILLE_WATERLOO-VILLE_WATERLOO-1m',date:'2014-11-03'}
}
const atlas=proj4('EPSG:4326','+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs')
const [east,south]=[80920,111110]
const geographic=([x,z])=>[-80.542+x/100/east,43.47-z/100/south]
console.assert(String(point(...geographic([12345,-6789])))==='123.45,-67.89')
const quantile=(list,q)=>list[Math.min(list.length-1,Math.floor(q*list.length))]

export function measure(rings,at,ground,axis){
  let [x0,y0,x1,y1]=[Infinity,Infinity,-Infinity,-Infinity]
  for(const [x,y] of rings[0].concat(...rings.slice(1))){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  const X=Math.floor(x0),Y=Math.floor(y0),w=Math.ceil(x1)-X+1,h=Math.ceil(y1)-Y+1
  const inside=new Uint8Array(w*h)
  for(let j=0;j<h;j++){
    const y=Y+j+.5,hits=[]
    for(const r of rings)for(let i=1;i<r.length;i++){
      const [a,b]=r[i-1],[c,d]=r[i]
      if((b>y)!==(d>y))hits.push(a+(y-b)/(d-b)*(c-a))
    }
    hits.sort((a,b)=>a-b)
    for(let k=0;k+1<hits.length;k+=2)for(let i=Math.max(0,Math.ceil(hits[k]-X-.5));i<w&&X+i+.5<hits[k+1];i++)inside[j*w+i]=1
  }
  const all=[],core=[],floor=[]
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(inside[j*w+i]){
    const s=at(X+i,Y+j),g=ground(X+i,Y+j)
    if(!(s>100&&g>100))continue
    const v=s-g
    all.push(v);floor.push(g)
    const deep=i&&j&&i<w-1&&j<h-1&&inside[j*w+i-1]&&inside[j*w+i+1]&&inside[(j-1)*w+i]&&inside[(j+1)*w+i]
    if(deep)core.push([v,(at(X+i+1,Y+j)-at(X+i-1,Y+j))/2,(at(X+i,Y+j+1)-at(X+i,Y+j-1))/2])
  }
  if(all.length<4)return
  const covered=all.filter(v=>v>=1.8).length/all.length
  const used=(core.length>=6?core.map(c=>c[0]):all).sort((a,b)=>a-b),cm=v=>Math.round(v*100)
  const q=[.1,.25,.5,.75,.9].map(p=>cm(quantile(used,p)))
  // Roof planes need enough interior returns above the eave, away from walls.
  let slope=null,flat=null,along=null,across=null,single=null
  const roof=core.filter(([v,a,b])=>v>=1.8&&Math.hypot(a,b)<1.8)
  if(roof.length>=12){
    const steep=roof.map(([,a,b])=>Math.hypot(a,b)).sort((a,b)=>a-b)
    slope=Math.round(100*quantile(steep,.5))
    flat=Math.round(100*steep.filter(v=>v<.1).length/steep.length)
    const pitched=roof.filter(([,a,b])=>Math.hypot(a,b)>=.16)
    if(pitched.length>=8){
      const bins=[0,0,0,0]
      for(const [,a,b] of pitched)bins[Math.round((Math.atan2(b,a)-axis)/(Math.PI/2)+8)%4]++
      const n=pitched.length
      along=Math.round(100*(bins[0]+bins[2])/n);across=Math.round(100*(bins[1]+bins[3])/n)
      single=Math.round(100*Math.max(...bins)/n)
    }
  }
  // The outer ring of interior pixels sits about 1.5 m in from the wall, so
  // follow the median pitch back down to the eave line.
  const rise=slope!=null&&flat<50?Math.min(.9,slope/100)*1.1:0
  const eave=slope!=null&&flat>=50?q[2]:cm(Math.max(0,quantile(used,.1)-rise))
  return [all.length,Math.round(100*covered),...q,eave,slope,flat,along,across,single]
}
const axisOf=r=>{
  let best=0,angle=0
  for(let i=1;i<r.length;i++){
    const d=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1])
    if(d>best){best=d;angle=Math.atan2(r[i][1]-r[i-1][1],r[i][0]-r[i-1][0])}
  }
  return angle
}
const side=512
// Read whole compressed tiles by byte range. The library's own window reads
// fetch the same bytes a fragment at a time and take ten times as long.
async function raster(url){
  const image=await (await fromUrl(url)).getImage(),fd=image.fileDirectory,decoder=await getDecoder(fd)
  const across=Math.ceil(image.getWidth()/side),cache=new Map()
  async function load(i){
    const n=Number(fd.TileByteCounts[i]),from=Number(fd.TileOffsets[i])
    // An empty tile compresses to a few kilobytes of no-data.
    if(n<12000)return null
    for(let attempt=0;;attempt++)try{
      const r=await fetch(url,{headers:{range:'bytes='+from+'-'+(from+n-1)},signal:AbortSignal.timeout(30000)})
      const bytes=await r.arrayBuffer()
      if(r.status!==206||bytes.byteLength!==n)throw Error('tile '+i+' HTTP '+r.status)
      return new Float32Array(await decoder.decode(fd,bytes))
    }catch(e){if(attempt===4)throw e;await new Promise(go=>setTimeout(go,500*2**attempt))}
  }
  return {image,tile(x,y){
    const i=y*across+x
    let hit=cache.get(i)
    if(hit)cache.delete(i)
    cache.set(i,hit??=load(i))
    if(cache.size>150)cache.delete(cache.keys().next().value)
    return hit
  }}
}
async function main([flight,dir,out]){
  const {file}=flights[flight]
  const [dsm,dtm]=await Promise.all(['dsm','dtm'].map(k=>raster(base+file+'-'+k+'.tif')))
  const [ox,oy]=dsm.image.getOrigin(),W=dsm.image.getWidth(),H=dsm.image.getHeight()
  if(String(dtm.image.getOrigin())!==String([ox,oy,dtm.image.getOrigin()[2]]))throw Error('surface and ground grids differ')
  const blocks=new Map();let total=0
  for(const name of ['kitchener','waterloo','osm'])for await(const line of createInterface({input:fs.createReadStream(join(dir,name+'.ndjson'))})){
    const {id,parts}=JSON.parse(line)
    if(!parts)continue
    // Largest part only. Detached wings of one record are rare and minor.
    const rings=parts[0].map(r=>r.map(p=>{const [x,y]=atlas.forward(geographic(p));return [x-ox,oy-y]}))
    const xs=rings[0].map(p=>p[0]),ys=rings[0].map(p=>p[1]),box=[Math.min(...xs)-2,Math.min(...ys)-2,Math.max(...xs)+2,Math.max(...ys)+2]
    if(box[0]<0||box[1]<0||box[2]>=W||box[3]>=H)continue
    const t=box.map(v=>Math.floor(v/side)),k=t.join()
    if(!blocks.has(k))blocks.set(k,{t,list:[]})
    blocks.get(k).list.push([name+'/'+id,rings]);total++
  }
  const fd=fs.openSync(out,'w'),queue=[...blocks.values()].sort((a,b)=>a.t[1]-b.t[1]||a.t[0]-b.t[0]);let done=0,kept=0,last=0
  async function worker(){
    for(let job;job=queue.shift();){
      const {t:[x0,y0,x1,y1],list}=job,cols=x1-x0+1
      const read=r=>Promise.all(Array.from({length:cols*(y1-y0+1)},(_,i)=>r.tile(x0+i%cols,y0+Math.floor(i/cols))))
      const [top,low]=await Promise.all([read(dsm),read(dtm)])
      const at=tiles=>(x,y)=>{
        const i=Math.floor(x/side)-x0,j=Math.floor(y/side)-y0
        return tiles[j*cols+i]?.[(y%side)*side+x%side]??NaN
      }
      if(low.some(Boolean)){
        const lines=[]
        for(const [id,rings] of list){
          const m=measure(rings,at(top),at(low),axisOf(rings[0]))
          if(m){lines.push(JSON.stringify([id,...m])+'\n');kept++}
        }
        fs.writeSync(fd,lines.join(''))
      }
      done+=list.length
      if(Date.now()-last>5000){last=Date.now();console.log('progress: '+Math.round(100*done/total)+'% '+flight+' flight, '+done+' of '+total+' outlines')}
    }
  }
  await Promise.all(Array.from({length:12},worker))
  fs.closeSync(fd)
  console.log('progress: 100% '+flight+' measured '+kept+' of '+total)
}
if(import.meta.main)await main(process.argv.slice(2))

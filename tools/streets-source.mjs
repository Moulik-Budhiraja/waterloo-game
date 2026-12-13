// Fetch references separately from the map build. Identical world footprints
// across archive dates let us check the result on a second, independent flight.
// node tools/streets-source.mjs <cache directory> [42 43 44 ...]
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {reach,region,regionKey} from './city-region.mjs'
import {east,south,point,center} from './elevation.mjs'

const archive='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer'
const catalog='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/'
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const project=(x,z)=>utm.forward([-80.542+x/east,43.47-z/south])
const metres=384, resolution=10, pixels=metres*resolution
const origin=project(...center)
const tileName=(layer,i,j)=>'ortho-'+layer+'-'+i+'_'+j+'.jpg'
function download(url,path){
  if(existsSync(path))return
  execFileSync('curl',['-fsSL','--max-time','120','--retry','3',url,'-o',path+'.part'])
  renameSync(path+'.part',path)
}
const layers={
  Roads:'STREET_NAME,NUMBER_LANES,FLOW_DIRECTION,MEDIAN,SPEED_ZONE',
  CyclingInfrastructure:'STREET,ASSET_TYPE,LIFECYCLESTATUS',
  Sidewalks:'PATH_TYPE,SURFACE,STATUS',
  Stormwater_Catch_Basins:'ASSET_TYPE,LIFECYCLESTATUS',
  Water_Distribution_Hydrants:'COLOUR_CODE,LIFECYCLESTATUS'
}
export function loadCity(dir,name){
  const key=name in layers?name+'-'+regionKey:name
  const file=join(dir,key+'.geojson')
  const geo=JSON.parse(readFileSync(existsSync(file)?file:join(dir,name+'.geojson')))
  if(!geo.features||geo.properties?.exceededTransferLimit)throw Error('Incomplete City of Waterloo layer '+name)
  return geo.features.flatMap(({geometry:g,properties})=>{
    if(g?.type==='Point')return [{p:[point(...g.coordinates)],...properties}]
    return (g?.type==='LineString'?[g.coordinates]:g?.type==='MultiLineString'?g.coordinates:[])
      .map(line=>({p:line.map(p=>point(...p)),...properties}))
  })
}
export function references(dir,layersToFetch){
  mkdirSync(dir,{recursive:true})
  for(const [name,fields] of Object.entries(layers)){
    const file=join(dir,name+'-'+regionKey+'.geojson')
    if(!existsSync(file)){
      const features=[],pageSize=1000
      for(let i=0;;i++){
        const query=new URLSearchParams({geometryType:'esriGeometryEnvelope',geometry:region,
          inSR:'4326',outSR:'4326',spatialRel:'esriSpatialRelIntersects',outFields:fields,
          resultOffset:features.length,resultRecordCount:pageSize,orderByFields:'OBJECTID ASC',
          returnGeometry:'true',f:'geojson'})
        const cache=file+'.'+i
        download(catalog+name+'/FeatureServer/0/query?'+query,cache)
        const data=JSON.parse(readFileSync(cache))
        if(!data.features)throw Error('Invalid '+name+' response at '+cache)
        features.push(...data.features)
        if(!data.exceededTransferLimit&&!data.properties?.exceededTransferLimit&&data.features.length<pageSize)break
        if(!data.features.length)throw Error('Pagination stopped for '+name)
      }
      writeFileSync(file,JSON.stringify({type:'FeatureCollection',features}))
    }
    console.log(name,loadCity(dir,name).length)
  }
  for(const layer of layersToFetch){
    const tiles=[]
    const radius=Math.ceil((reach+145)/metres)
    for(let i=-radius;i<radius;i++)for(let j=-radius;j<radius;j++){
      const x=(i+.5)*metres,z=(j+.5)*metres
      if(Math.hypot(Math.max(0,Math.abs(x)-metres/2),Math.max(0,Math.abs(z)-metres/2))>reach+145)continue
      tiles.push({i,j,d:Math.hypot(x+340,z+560)})
    }
    for(const {i,j} of tiles.sort((a,b)=>a.d-b.d)){
      const x=origin[0]+i*metres,y=origin[1]-j*metres
      const q=new URLSearchParams({bbox:[x,y-metres,x+metres,y].join(','),bboxSR:'26917',imageSR:'26917',size:pixels+','+pixels,
        layers:'show:'+layer,format:'jpg',f:'image'})
      const file=tileName(layer,i,j)
      download(archive+'/export?'+q,join(dir,file))
      console.log(file)
    }
  }
}
// Coordinates of pixel centres in the projected raster. Linearize locally
// rather than treating geographic degrees as unrotated UTM metres.
export function frame(x,z,yaw=0){
  const [u,v]=project(x,z),a=project(x+10,z),b=project(x,z+10)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const h=(a[0]-u)*c-(b[0]-u)*s,k=(v-a[1])*c-(v-b[1])*s
  const r=(a[0]-u)*s+(b[0]-u)*c,t=(v-a[1])*s+(v-b[1])*c
  const x0=(u-origin[0])*resolution,z0=(origin[1]-v)*resolution
  return (dx,dz)=>[x0+h*dx+r*dz,z0+k*dx+t*dz]
}
export class Atlas {
  constructor(dir,layer=42,capacity=5){this.dir=dir;this.layer=layer;this.capacity=capacity;this.cache=new Map()}
  async tile(i,j){
    const name=tileName(this.layer,i,j)
    if(!this.cache.has(name)){
      const source=await loadImage(readFileSync(join(this.dir,name)))
      if(source.width!==pixels||source.height!==pixels)throw Error('Wrong raster size for '+name)
      if(this.cache.size>=this.capacity)this.cache.delete(this.cache.keys().next().value)
      const canvas=createCanvas(pixels,pixels),g=canvas.getContext('2d')
      g.drawImage(source,0,0)
      this.cache.set(name,g.getImageData(0,0,pixels,pixels).data)
    }
    const image=this.cache.get(name)
    this.cache.delete(name);this.cache.set(name,image)
    return image
  }
  async crop(x,z,w,d,yaw=0,scale=10){
    const project=frame(x,z,yaw)
    const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([i,j])=>project(i*w/2,j*d/2))
    const range=axis=>[Math.floor(Math.min(...corners.map(p=>p[axis]))/pixels),Math.floor(Math.max(...corners.map(p=>p[axis]))/pixels)]
    const [x0,x1]=range(0),[z0,z1]=range(1),tiles={}
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
      const u=Math.max(0,Math.abs(i+.5)-.5)*metres,v=Math.max(0,Math.abs(j+.5)-.5)*metres
      if(Math.hypot(u,v)<=reach+145)tiles[32*i+j]=await this.tile(i,j)
    }
    const width=Math.round(w*scale),height=Math.round(d*scale),c=createCanvas(width,height),g=c.getContext('2d')
    const raw=g.createImageData(width,height),out=new Uint32Array(raw.data.buffer)
    for(let j=0,k=0;j<height;j++)for(let i=0;i<width;i++,k++){
      const [a,b]=project((i+.5-width/2)/scale,(j+.5-height/2)/scale)
      const l=Math.floor(a/pixels),m=Math.floor(b/pixels),tile=tiles[32*l+m]
      if(!tile)continue
      const p=((Math.floor(a)-l*pixels)+(Math.floor(b)-m*pixels)*pixels)*4
      out[k]=tile[p]+(tile[p+1]<<8)+(tile[p+2]<<16)+0xff000000
    }
    g.putImageData(raw,0,0)
    return {canvas:c,ctx:g,data:raw.data,width,height}
  }
}
if(import.meta.main){
  const [dir,...layers]=process.argv.slice(2)
  if(!dir)throw Error('Pass a directory to cache city data and imagery')
  references(dir,layers.length?layers.map(Number):[42,43])
}

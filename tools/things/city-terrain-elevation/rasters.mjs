// Read decoded survey rasters at game positions. raster.py writes them, and
// each keeps the grid its own file declares.
import {readFileSync,readdirSync} from 'node:fs'
import {basename,join} from 'node:path'
import proj4 from 'proj4'
import {bilinear,window} from '../../../src/things/city-terrain-elevation/register.ts'

export const place=(x,z)=>[-80.542+x/80920,43.47-z/111110]
// Accept only the references this project has checked. The name comes from
// the file, and a new one needs its own registration first.
const known={
  NAD_1983_CSRS_UTM_Zone_17N:'+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs',
  'NAD83(CSRS) / Canada Atlas Lambert':'+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs'
}
export function load(path){
  const meta=JSON.parse(readFileSync(path+'.json')),b=readFileSync(path+'.f32')
  const {width,height,origin,step,rotation,name}=meta
  if(!Object.hasOwn(known,name))throw Error('Missing transformation for '+name)
  if(b.length!==width*height*4||rotation[0]||rotation[1]||step[0]<=0||step[1]!==-step[0])throw Error('Unsupported grid '+path)
  const data=new Float32Array(b.buffer,b.byteOffset,width*height)
  return {id:basename(path),name,width,height,origin,cell:step[0],at:(i,j)=>i<0||j<0||i>=width||j>=height?NaN:data[j*width+i]}
}
// Neighbouring files of one flight share a grid, so a window can span two.
// dx and dy shift the sample east and north, in metres.
export function mosaic(files,[dx,dy]=[0,0]){
  const [first]=files,{cell,name}=first,to=proj4('EPSG:4326',known[name])
  const left=Math.min(...files.map(f=>f.origin[0])),top=Math.max(...files.map(f=>f.origin[1]))
  const index=new Map()
  for(const [n,f] of files.entries()){
    const a=(f.origin[0]-left)/cell/first.width,b=(top-f.origin[1])/cell/first.height
    if(f.name!==name||f.cell!==cell||f.width!==first.width||f.height!==first.height||!Number.isInteger(a)||!Number.isInteger(b))throw Error('Files of one flight must share a grid: '+f.id)
    index.set(a+'_'+b,n)
  }
  const file=(i,j)=>index.get(Math.floor(i/first.width)+'_'+Math.floor(j/first.height))
  const at=(i,j)=>{
    const f=files[file(i,j)]
    return f?f.at(i%first.width,j%first.height):NaN
  }
  function read(x,z){
    const [e,n]=to.forward(place(x,z)),w=window({at},(e+dx-left)/cell-.5,(top-n-dy)/cell-.5)
    return {...w,east:e,north:n,file:file(w.column,w.row),H:bilinear(w.cells,w.s,w.t)}
  }
  return {files,read,at:(x,z)=>read(x,z).H}
}
export const folder=dir=>readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>load(join(dir,f.slice(0,-5))))

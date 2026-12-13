// Reproject the Canadian one-metre terrain and surface rasters into the game's
// east/south metre grid. Keep this stage separate so later map edits are cheap.
import { fromFile } from 'geotiff'
import proj4 from 'proj4'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export const HALF = 1824, SIDE = 2 * HALF + 1
export const east = 80920, south = 111110
import {CENTER} from '../src/geo.ts'
export const center = CENTER
export const point = (lon, lat) => [Math.round((lon+80.542)*east*100)/100, Math.round((43.47-lat)*south*100)/100]
export const offset = (x,z) => Math.round(z+HALF)*SIDE + Math.round(x+HALF)

const toAtlas = proj4('EPSG:4326', '+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs')
const project = (x,z) => toAtlas.forward([-80.542+x/east,43.47-z/south])
export async function getElevations(root, type) {
  const path = join(root, type+'-'+SIDE+'.grid')
  if(existsSync(path)) {
    const bytes = readFileSync(path)
    return new Float32Array(bytes.buffer, bytes.byteOffset, SIDE*SIDE)
  }
  const tiff = await fromFile(join(root, type+'.tif'))
  try {
    const image = await tiff.getImage()
    const [ox,oy] = image.getOrigin()
    const [mx,my] = project(0,0)
    const x0 = Math.floor(mx-ox)-2240, z0 = Math.floor(oy-my)-2240
    const stride=4480
    const [raw] = await image.readRasters({window:[x0,z0,x0+stride,z0+stride]})
    const out = new Float32Array(SIDE*SIDE)
    let invalid = 0
    for(let z=-HALF;z<=HALF;z++) {
      // Projection curvature over 96 m is much smaller than the source resolution.
      for(let x=-HALF;x<HALF;x+=96) {
        const [a,b] = project(x,z), [c,d] = project(x+96,z)
        for(let i=0;i<=(x+96===HALF?96:95);i++) {
          const u=(a-ox)+(c-a)*i/96-x0-.5, v=(oy-b)-(d-b)*i/96-z0-.5
          const col=Math.floor(u),row=Math.floor(v), f=u-col,g=v-row, k=col+row*stride
          let h=(raw[k]*(1-f)+raw[k+1]*f)*(1-g)+(raw[k+stride]*(1-f)+raw[k+stride+1]*f)*g
          if (!(h>=280 && h<=525)) { h=330; invalid++ }
          out[offset(x+i,z)]=h
        }
      }
    }
    console.log(type, { invalid, sample:out[offset(...center)] })
    writeFileSync(path,Buffer.from(out.buffer))
    return out
  } finally {await tiff.close()}
}

if(import.meta.main) {
  const root=process.argv[2]
  await getElevations(root,'dtm')
  await getElevations(root,'dsm')
}

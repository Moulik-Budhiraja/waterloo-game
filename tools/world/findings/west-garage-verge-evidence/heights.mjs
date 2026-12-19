// Optional network replay. Read only the intersecting tiles.
import {fromUrl} from 'geotiff'
import proj4 from 'proj4'
import {photo,utm} from './register.mjs'
const atlas=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs')
async function raster(name){
  const url='https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-Lake_Erie_2018-1m-'+name+'.tif'
  const tiff=await fromUrl(url,{allowFullFile:false})
  const image=await tiff.getImage(),[ox,oy]=image.getOrigin(),[dx,dy]=image.getResolution()
  const [x,y]=atlas.forward([536280,4812050])
  const i=Math.floor((x-ox)/dx)-60,j=Math.floor((y-oy)/dy)-60
  const [v]=await image.readRasters({window:[i,j,i+120,j+120]})
  return (e,n)=>v[Math.floor((e-ox)/dx)-i+120*(Math.floor((n-oy)/dy)-j)]
}
const surface=await raster('dsm'),ground=await raster('dtm')
for(const [name,start,end,depth] of [['fringe',2,7,11.5],['middle',11,30,9],['parking',2,7,0]]){
  const heights=[]
  for(let s=start+.5;s<end;s++)for(let t=depth+.5;t<depth+2;t++){
    const q=atlas.forward(utm(photo(s,t)))
    heights.push(surface(...q)-ground(...q))
  }
  console.log(name,heights.map(h=>+h.toFixed(1)),Math.min(...heights),Math.max(...heights))
}

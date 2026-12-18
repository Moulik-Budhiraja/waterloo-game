// Optional network check. Read only tiles intersecting these points, never the entire raster.
import {fromUrl} from 'geotiff'
import proj4 from 'proj4'
import {fountain} from '../../../../src/park-lake-plan.ts'
const atlas=proj4('EPSG:4326','+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs')
for(const id of ['VILLE_WATERLOO-VILLE_WATERLOO-1m','ON-Lake_Erie_2018-1m']){
  const url='https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/'+id+'-dtm.tif'
  const tiff=await fromUrl(url,{allowFullFile:false})
  const image=await tiff.getImage(),[ox,oy]=image.getOrigin()
  const [dx,dy]=image.getResolution()
  console.log(id,dx,dy)
  for(const [u,v] of [[.17,-21.89],[.19,.33],[-11.41,20.02],[9.09,20.02],[.16,26.4],[.16,37.75],[37.44,2.28],[31.53,-3.49],[-8.58,-3.66]]){
    const [x,z]=fountain(u,v)
    const [e,n]=atlas.forward([x/80920-80.542,43.47-z/111110])
    const i=Math.floor((e-ox)/dx),j=Math.floor((n-oy)/dy)
    const [values]=await image.readRasters({window:[i,j,i+1,j+1]})
    console.log(u,v,i,j,values[0]===image.getGDALNoData()?'no data':values[0].toFixed(3))
  }
}

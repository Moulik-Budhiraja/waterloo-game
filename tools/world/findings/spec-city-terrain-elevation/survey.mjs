// Read-only probes, from source. Use --live to refresh the public-service readings.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {point,east,south} from '../../../elevation.mjs'
import {Ground} from '../../../../src/height.ts'
import {insideWorld} from '../../../../src/geo.ts'
import assert from 'node:assert/strict'
import {fromUrl} from 'geotiff'
import proj4 from 'proj4'

const city='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
const limit=city+'Regional_Municipal_Boundary/FeatureServer/0/query'
const water=city+'River_Creeks_Ponds_and_Lakes/FeatureServer/0/query'
const dtm='https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer/getSamples'
const contours=['https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Contours_2014/FeatureServer/0',
 'https://utility.arcgis.com/usrsvcs/servers/fb72d5718655452ab5a1eb6dde262a17/rest/services/OpenData/OpenData/MapServer/10']
function get(url,params){
 const r=JSON.parse(execFileSync('curl',['-fsSL','--retry','1','--max-time','25','--max-filesize','3000000',url+'?'+new URLSearchParams(params)],{maxBuffer:3000000}))
 if(r.error||r.exceededTransferLimit||r.properties?.exceededTransferLimit)throw Error('Incomplete response from '+url)
 return r
}
// Clip each simple city ring to each square. Opposite traversals of a clip line
// cancel in the signed area, including for disconnected intersections.
function cut(p,axis,edge,d){
 const q=[]
 for(let i=0;i<p.length;i++){
  const a=p[(i+p.length-1)%p.length],b=p[i],u=d*(a[axis]-edge),v=d*(b[axis]-edge)
  if((u<0)!==(v<0)){
   const r=[...a]
   r[axis]=edge
   r[1-axis]+=u/(u-v)*(b[1-axis]-a[1-axis])
   q.push(r)
  }
  if(v>=0)q.push(b)
 }
 return q
}
function coverage(p){
 const keys=[]
 const axis=d=>[Math.floor(Math.min(...p.map(v=>v[d]))/256),Math.floor(Math.max(...p.map(v=>v[d]))/256)]
 const [w,e]=axis(0),[n,s]=axis(1)
 for(let i=w;i<=e;i++){
  const col=cut(cut(p,0,i*256,1),0,i*256+256,-1)
  for(let j=n;j<=s;j++){
   const q=cut(cut(col,1,j*256,1),1,j*256+256,-1)
   const twice=q.reduce((sum,[x,z],k)=>{const [u,v]=q[(k+1)%q.length];return sum+x*v-z*u},0)
   if(Math.abs(twice)>1e-7)keys.push(i+'_'+j)
  }
 }
 return keys
}
// Store row spans so the historic cell set stays testable after a boundary update.
function spans(keys){
 const rows=[]
 for(const [x,z] of keys.map(k=>k.split('_').map(Number)).sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
  const last=rows.at(-1)
  if(last&&last[0]===z&&last[2]+1===x)last[2]=x
  else rows.push([z,x,x])
 }
 return rows
}
const live=process.argv.includes('--live')
const snapshot=live?{}:JSON.parse(readFileSync(new URL('readings.json',import.meta.url)))
if(live){
 const rows=get(limit,{where:"MUNICIPALITY IN ('WATERLOO','KITCHENER')",outFields:'OBJECTID,SOURCE_DATE,MUNICIPALITY',outSR:4326,f:'geojson'}).features
 assert.equal(rows.length,2)
 const cities={}
 for(const f of rows){
  assert.equal(f.geometry.type,'Polygon')
  assert.equal(f.geometry.coordinates.length,1)
  const r=f.geometry.coordinates[0].map(p=>point(...p))
  cities[f.properties.MUNICIPALITY]=coverage(r)
 }
 const {WATERLOO:w,KITCHENER:k}=cities
 const keys=new Set([...w,...k])
 const campus=JSON.parse(readFileSync('public/assets/campus.json'))
 const pairs=[...keys].reduce((n,key)=>{
  const [i,j]=key.split('_').map(Number)
  return n+Number(keys.has(i+1+'_'+j))+Number(keys.has(i+'_'+(j+1)))
 },0)
 snapshot.coverage={Waterloo:w.length,Kitchener:k.length,both:w.length+k.length-keys.size,union:keys.size,pairs,legacyInside:campus.tiles.filter(k=>keys.has(k)).length}
 snapshot.rowSpans={Waterloo:spans(w),Kitchener:spans(k)}
 snapshot.pointColumns=['label','east_m','south_m','H_m','tile','startYear','endYear','spacing_m']
 const hydro=get(water,{where:"WATERCOURSE IN ('SCHNEIDER CREEK','STRASBURG CREEK','GRAND RIVER')",outFields:'OBJECTID,WATERCOURSE,SOURCE_DATE,SOURCE',outSR:4326,f:'geojson',maxAllowableOffset:0.000015}).features
 const places=[['Origin',0,0],['Path',57.8,58.1],['Ring',79.829,-300],['Plaza',405.7,-320.32],['Tatham',112.4,152.5],
  ['Moraine',-4900,600],['Westmount',-900,1100],['Uptown',1600,620],['Highland',1800,3100],['Downtown',3900,2222]]
 snapshot.banks={}
 for(const [label,id,lon,lat,dx,dz] of [['Schneider',41,-80.47,43.43,-400,0],['Strasburg',242,-80.476,43.38,-400,0],
  ['Bridgeport',272,-80.48,43.4825,0,-450],['Freeport',272,-80.414,43.4224,0,-450],['Doon',272,-80.412,43.394,0,450]]){
  const a=hydro.find(a=>a.properties.OBJECTID===id)
  const pts=a.geometry.coordinates.flat(a.geometry.type==='MultiPolygon'?2:1)
  const distance=([u,v])=>Math.hypot(u-lon,v-lat)
  const bank=pts.sort((a,b)=>distance(a)-distance(b))[0]
  snapshot.banks[label]=[id,...bank]
  const [x,z]=point(...bank).map(Math.round)
  places.push([label,x,z],[label+' offset',x+dx,z+dz])
 }
 places.push(['Merchant straight',1005.5,664.2],['Merchant bend',1018.442,656.618])
 const degrees=([,x,z])=>[-80.542+x/east,43.47-z/south]
 snapshot.points=[]
 for(let i=0;i<places.length;i+=8){
  const batch=places.slice(i,i+8)
  const {samples}=get(dtm,{geometry:JSON.stringify({points:batch.map(degrees),spatialReference:{wkid:4326}}),geometryType:'esriGeometryMultipoint',returnFirstValueOnly:true,outFields:'*',interpolation:'RSP_BilinearInterpolation',f:'json'})
  assert.equal(samples.length,batch.length)
  for(const [j,p] of batch.entries()){
   const {value,attributes:a}=samples.find(s=>s.locationId===j)
   assert.ok(value&&Number.isFinite(+value)&&a.TileName)
   snapshot.points.push([...p,+value,a.TileName,a.StartYear,a.EndYear,a.Resolution_m])
  }
 }
 // Windowed counterpart of tools/elevation.mjs, at the same five positions.
 const atlas=proj4('EPSG:4326','+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs')
 snapshot.hrDEM={}
 for(const id of ['VILLE_WATERLOO-VILLE_WATERLOO-1m','ON-Lake_Erie_2018-1m']){
  const url='https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/'+id+'-dtm.tif'
  const tiff=await fromUrl(url,{allowFullFile:false,cacheSize:24})
  try{
   const image=await tiff.getImage(),[ox,oy]=image.getOrigin(),[dx,dy]=image.getResolution()
   assert.deepEqual([dx,dy],[1,-1])
   const values=snapshot.hrDEM[id]={}
   for(const p of places.slice(0,5)){
    const [e,n]=atlas.forward(degrees(p)),u=e-ox-.5,v=oy-n-.5
    const i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j
    const [r]=await image.readRasters({window:[i,j,i+2,j+2]})
    if(r.some(h=>h===image.getGDALNoData()||!Number.isFinite(h)))throw Error('NoData')
    values[p[0]]=(r[0]*(1-s)+r[1]*s)*(1-t)+(r[2]*(1-s)+r[3]*s)*t
   }
  }finally{await tiff.close()}
 }
 snapshot.lines={}
 for(const n of [1,9]){
  const [x,z]=degrees(places[n])
  for(const [i,layer] of contours.entries()){
   if(n===9&&!i)continue
   const f=n===9?4:1
   const {features}=get(layer+'/query',{geometry:[x-.0002*f,z-.00015*f,x+.0002*f,z+.00015*f].join(','),geometryType:'esriGeometryEnvelope',inSR:4326,outFields:i?'OBJECTID,Contour':'OBJECTID,CONTOUR',returnGeometry:false,f:'json'})
   snapshot.lines[places[n][0]+(i?' Region':' City')]=features.map(({attributes:a})=>[a.OBJECTID,a.CONTOUR??a.Contour]).sort((a,b)=>a[0]-b[0])
  }
 }
 console.log(JSON.stringify(snapshot,null,2).replace(/\[\s+(-?\d+),\s+(-?\d+),\s+(-?\d+)\s+\]/g,'[$1, $2, $3]'))
}else{
 const union=new Set()
 for(const [city,rows] of Object.entries(snapshot.rowSpans)){
  let count=0
  for(const [z,first,last] of rows)for(let x=first;x<=last;x++){union.add(x+'_'+z);count++}
  assert.equal(count,snapshot.coverage[city])
 }
 assert.equal(union.size,snapshot.coverage.union)
 const b=readFileSync('public/assets/ground.bin')
 const g=new Ground(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 console.log(snapshot.coverage,snapshot.lines,snapshot.hrDEM)
 for(const [label,x,z,h,tile] of snapshot.points){
  const game=insideWorld(x,z)?g.raw(x,z)+330:null
  console.log(label,x,z,tile,h.toFixed(3),game?.toFixed(3)??'outside',game===null?'':(game-h).toFixed(3))
 }
}

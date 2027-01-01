// The rules that turn a survey height into a game height. The importer and
// the loopback fault controls share them, and nothing here changes the game.
export const ORIGIN=330,SPACING=2,REACH=2
export type Observation={H:number,units:string,vertical:string,horizontal:string,transform?:string}
export type Raster={at(column:number,row:number):number}
export type Span=[number,number,number,number]
const REFERENCE='CGVD2013',PROJECTION='NAD83(CSRS) UTM 17N'

// Centimetres above the origin. Exact halves round toward positive infinity,
// and a separate mask marks missing ground, so both endpoints stay usable.
export function encode(H:number){
  const cm=Math.round(100*(H-ORIGIN))
  if(!Number.isFinite(cm))throw RangeError('Nonfinite height')
  if(cm<-32768||cm>32767)throw RangeError('Height outside the stored range: '+H)
  return cm
}
export function accept({H,units,vertical,horizontal,transform}:Observation){
  if(units!=='metre')throw Error('Unknown vertical units')
  if((vertical!==REFERENCE||horizontal!==PROJECTION)&&!transform)throw Error('Missing transformation to '+REFERENCE)
  return encode(H)
}
// West to east in each row, then north to south. A missing cell counts only
// where it carries weight.
export function bilinear([a,b,c,d]:ArrayLike<number>&Iterable<number>,s:number,t:number){
  const row=(a:number,b:number)=>s===0?a:s===1?b:(1-s)*a+s*b
  const north=t===1?0:row(a,b),south=t===0?0:row(c,d)
  return t===0?north:t===1?south:(1-t)*north+t*south
}
// u and v count source cells from the centre of the first one.
export function window(raster:Raster,u:number,v:number){
  const i=Math.floor(u),j=Math.floor(v)
  return {column:i,row:j,s:u-i,t:v-j,cells:[raster.at(i,j),raster.at(i+1,j),raster.at(i,j+1),raster.at(i+1,j+1)]}
}
const side=(a:number,b:number,c:number,d:number,x:number,y:number)=>Math.sign((c-a)*(y-b)-(d-b)*(x-a))
function crosses(a:number,b:number,c:number,d:number,[x,z,u,v]:Span){
  return side(a,b,c,d,x,z)*side(a,b,c,d,u,v)<=0&&side(x,z,u,v,a,b)*side(x,z,u,v,c,d)<=0
}
// A dry hole takes the nearest valid nodes on both sides of it along each
// axis, within four metres, and averages the axes. Hard edges stop a ray.
export function bridge(value:(i:number,j:number)=>number,i:number,j:number,edges:readonly Span[]=[]){
  const estimates:number[]=[]
  let span=0
  for(const [di,dj] of [[1,0],[0,1]]){
    const ends=[-1,1].map(way=>{
      for(let n=1;n<=REACH;n++){
        const u=i+di*n*way,v=j+dj*n*way,y=value(u,v)
        if(Number.isFinite(y))return edges.some(e=>crosses(i,j,u,v,e))?undefined:{n,y}
      }
    })
    const [a,b]=ends
    if(!a||!b)continue
    estimates.push((a.y*b.n+b.y*a.n)/(a.n+b.n))
    span=Math.max(span,(a.n+b.n)*SPACING)
  }
  if(!estimates.length)return {status:'unavailable' as const,reason:'No valid ground on both sides'}
  return {status:'inferred' as const,H:estimates.reduce((a,b)=>a+b)/estimates.length,span}
}
// Signed median, 95th percentile of the absolute difference by nearest rank,
// and the largest difference.
export function overlap(differences:number[]){
  const n=differences.length
  if(!n)return null
  const sorted=[...differences].sort((a,b)=>a-b),size=sorted.map(Math.abs).sort((a,b)=>a-b),m=n>>1
  return {n,median:n%2?sorted[m]:(sorted[m-1]+sorted[m])/2,p95:size[Math.ceil(.95*n)-1],max:size[n-1]}
}
export type Ranked={id:string,kind:'breakline'|'points'|'dtm'|'national'|'legacy',acquired:readonly [string,string],spacing:number,accuracy:{metres:number}|null}
const tier={breakline:0,points:1,dtm:1,national:2,legacy:3}
// Dated breaklines first, then a regional flight, the national mosaic and the
// legacy grid. Within a tier the later flight wins. Flights on overlapping
// dates compare points against a raster, spacing, uncertainty and source ID.
export function preferred(a:Ranked,b:Ranked){
  const [from,to]=a.acquired,[start,end]=b.acquired
  return tier[a.kind]-tier[b.kind]||(from>end?-1:start>to?1:0)||
    Number(b.kind==='points')-Number(a.kind==='points')||a.spacing-b.spacing||
    (a.accuracy?.metres??1e9)-(b.accuracy?.metres??1e9)||(a.id<b.id?-1:Number(a.id>b.id))
}

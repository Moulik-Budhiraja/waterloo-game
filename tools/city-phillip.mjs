// The 1m ground raster captured the open excavation at 330 Phillip. Today
// the garage roof supports a parking courtyard. Interpolate the surviving
// Phillip sidewalk, north and south approaches and eastern access drive.
import {clamp,local} from '../src/geo.ts'

const yaw=.494,west=-29,east=54,north=-73,south=77
const world=(u,v)=>local(260,-682,yaw,u,v)

export function phillipGrade(field,ix,height,layouts){
  const tower=layouts.find(l=>l.b.id===553423731)
  if(!tower)return
  const lerp=(a,b,t)=>a+(b-a)*t
  function edge(a,b,n){
    const profile=Array.from({length:n+1},(_,i)=>height(...world(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n))))
    return t=>{
      const i=Math.min(n-1,Math.floor(t*n))
      return lerp(profile[i],profile[i+1],t*n-i)
    }
  }
  const left=edge([west,north],[west,south],23),right=edge([east,north],[east,south],23)
  const top=edge([west,north],[east,north],18),bottom=edge([west,south],[east,south],18)
  // Transfinite interpolation. Subtract the bilinear corner patch once
  // because both edge pairs include its end heights.
  for(let i=94;i<=173;i++)for(let j=-392;j<=-290;j++){
    const [u,v]=local(0,0,-yaw,i*2-260,j*2+682)
    const s=(u-west)/(east-west),t=(v-north)/(south-north)
    if(s<0||s>1||t<0||t>1)continue
    const d=Math.min(u-west,east-u,v-north,south-v)
    const baseline=lerp(lerp(left(0),right(0),s),lerp(left(1),right(1),s),t)
    const target=lerp(left(t),right(t),s)+lerp(top(s),bottom(s),t)-baseline
    const k=ix(i,j)
    field[k]+=clamp(d/2.82,0,1)*(target-field[k])
  }
  const {b}=tower
  if(!b.lifted&&b.city?.front)b.base=+(height(...b.city.front)+.046).toFixed(2)
}

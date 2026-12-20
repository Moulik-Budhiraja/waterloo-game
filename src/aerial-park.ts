import type {Pt,Ring} from './geo.ts'
import {line} from './hud.ts'
import {basketball,diamonds,skate,soccer,tennis,tennisCourts} from './park-plan.ts'
import {coves,eastLakeside,fountain,lakeCrossings,loop,lowerPath,lowerPool,millPier,millWalk,pier,plazaRing,upperPath,upperPool,westLakeside} from './park-lake-plan.ts'
import {parasols} from './park-beaches.ts'

// Surveyed features built over the base land cover must also be visible
// before the street meshes fade in. Use the same footprints as the walk.
export function paintPark(g:CanvasRenderingContext2D,resolved=false){
  const fill=(p:Ring,color:string)=>{line(g,p,true);g.fillStyle=color;g.fill()}
  const stroke=(p:Ring,w:number,color:string,closed=false)=>{
    line(g,p,closed);g.lineWidth=w;g.strokeStyle=color;g.stroke()
  }
  const disc=([x,z]:Pt,r:number,color:string)=>{
    g.beginPath();g.arc(x,z,r,0,2*Math.PI);g.fillStyle=color;g.fill()
  }
  const stripe='#e7e8ce',walk='#bfb9ac'
  for(const {skin,home,line:outfield} of diamonds){
    fill(skin,'#d6c3a6')
    stroke([outfield[0],home,outfield.at(-2)!],.18,stripe)
  }
  fill(tennis.p,'#707f69')
  for(const {at,p} of tennisCourts){
    stroke(p,.21,stripe,true)
    for(const side of [-1,1]){
      stroke([at(4.115*side,-11.885),at(4.115*side,11.885)],.18,stripe)
      stroke([at(-4.115,side*6.401),at(4.115,side*6.401)],.18,stripe)
    }
    stroke([at(-6.2,0),at(6.2,0)],.42,'#303631')
  }
  fill(skate,'#acaca2')
  fill(basketball.p,'#898886')
  for(const {p,at,length,width} of [...soccer,basketball]){
    stroke(p,.22,stripe,true)
    stroke([at(0,-width/2),at(0,width/2)],.22,stripe)
    const area=Math.min(16.5,length*.19),half=Math.min(20.16,width*.3)
    for(const side of [-1,1]){
      const a=side*length/2,b=a-side*area
      stroke([at(a,-half),at(b,-half),at(b,half),at(a,half)],.22,stripe)
    }
  }
  if(!resolved)for(const path of [upperPath,lowerPath,loop,westLakeside,eastLakeside,millWalk])stroke(path,3.55,walk)
  for(const {p,w} of lakeCrossings){
    stroke(p,w+.62,'#625d56');stroke(p,w,'#ad9d86')
  }
  fill(millPier,'#ad9d86')
  for(const strip of coves){
    const wall=strip.map(([u,v])=>fountain(u,v))
    fill([...wall,...strip.map(([u,,v])=>fountain(u,v)).reverse()],'#d9b98c')
    stroke(wall,.54,'#8e867c')
  }
  if(!resolved)stroke([fountain(.16,-31),fountain(.16,37.75)],5.1,walk)
  fill(plazaRing(pier),'#a69c91')
  for(const [uv,r] of [[upperPool,1.894],[lowerPool,2.967]] as const){
    const centre=fountain(...uv)
    disc(centre,r+3.7,walk);disc(centre,r+.51,'#69665f');disc(centre,r,'#588394')
  }
  for(const [u,v] of parasols){
    const [x,z]=fountain(u,v)
    disc([x-.82,z+.62],1.42,'#7d725f');disc([x,z],1.41,'#305184')
  }
}

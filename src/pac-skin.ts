import {type Batch,BRICK,GLASS,LIGHT,STEEL,STONE} from './mesh.ts'
import {strips,type Layout} from './layout.ts'
import {aperture} from './aperture.ts'
import type {Graphics} from './graphics.ts'
import {pacAt} from './union-plan.ts'
import {pacRoof,waterEaves,westEaves,wingEaves} from './pac-roof.ts'

const iron=0x363330,light=0xc1bfb6,clay=0x7c5946,glass=0x334148
// The two banks of doors are recessed behind projecting corner stair
// towers. Red enamel at push-bar height remains visible from Ring Road.
function exitBank(m:Batch,c:number,width:number,n:number,red:boolean,near:boolean){
  m.box(c,6.194,.09,width,2.568,.124,iron,STEEL)
  const pitch=width/n
  for(let j=0;j<n;j++){
    const x=c+(j+.5-.5*n)*pitch
    m.box(x,6.121,.156,pitch-.048,2.236,.066,glass,GLASS)
    m.box(x,6.058,.192,pitch-.071,.383,.023,red?0xa6232e:0x235884,STEEL)
    m.box(x-pitch*.5,6.122,.205,.063,2.327,.051,light,STEEL)
    if(near){
      m.box(x,6.111,.221,pitch-.168,.033,.043,light,STEEL)
      m.box(x,7.213,.188,pitch*.61,.073,.083,light,STEEL)
    }
  }
  for(const y of [5.006,7.244])m.box(c,y,.183,width+.091,.069,.103,light,STEEL)
}
function shade(m:Batch,c:number,w:number,d:number,near:boolean){
  m.box(c,7.493,d*.5,w,.21,d,iron,STEEL)
  m.box(c,7.945,d-.112,w,.947,.271,0x9c7968,53)
  m.box(c,8.437,d-.076,w+.133,.114,.307,iron,STEEL)
  if(near)for(let j=0;j<Math.round(w/.142);j++)m.box(c-w/2+.057+j*.142,7.945,d+.044,.037,.881,.074,0xb89a85,STEEL)
  for(let j=-1;j<=1;j++)m.box(c+w*j*.317,7.357,.631,.727,.06,.313,0xffefd0,LIGHT)
}

export function pacSkin(m:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {origin,yaw}=l,outer=l.b.p.map(p=>pacAt(...p))
  m.frame(origin[0],0,origin[1],yaw,()=>pacRoof(m,outer,near))
  for(const [i,e] of l.edges.entries()){
    // The three walls adjoining the expansion are present in its shell.
    // Stop the PAC façade at either end of the shared portion.
    if(i===3||i===4)continue
    const start=m.indices.length,w=e.length
    const H=i>=8&&i<=10?waterEaves:i>=24&&i<=26?westEaves:i===18?11.18:wingEaves
    const c=i<=5&&i!==1&&i!==2?0x795540:clay
    m.frame(e.x,0,e.z,e.yaw,()=>{
      const panel=(x:number,span:number,b:number,t:number,col=c,k=BRICK,v=0,d=.186)=>{
        m.box(x,(b+t)/2,v,span+.008,t-b,d,col,k)
      }
      const entry=e.door?e.door.t-w*.5:NaN
      const low=i===5?w*.5-7.725:-w*.5
      const extent=w*.5-low
      if(i===22||i===27||i===23||i===0){
        panel(0,w,-.381,H)
        const west=i===22||i===23,main=i===27||i===22
        const door=main?west?-1.507:-2.128:i===0?-1.918:2.624
        const width=main?6.696:i===0?2.865:5.718
        exitBank(m,door,width,Math.round(width/.904),!west||i===22,near)
        shade(m,main?door-.261:door,main?9.419:width+.314,main?1.621:1.451,near)
        if(main){
          const x=door+4.961
          m.box(x,6.404,.144,2.24,3.898,.396,clay,BRICK)
          m.box(door-4.439,6.121,.391,.539,2.543,.841,0x825b46,BRICK)
          if(near)gfx.poster.sign(m,i===27?'PAC   /   RED SOUTH':'PAC   /   WEST',door,7.079,.235,2.374,.277,0,0x542526,0xefece4)
        }
      }else if(i===2){
        panel(0,w,-.322,H)
        // The squash block has a high ribbon of inset windows facing the court.
        for(let j=0;j<10;j++){
          const x=-16.908+j*3.061
          panel(x,2.907,5.718,7.851,iron,STEEL,.106,.081)
          for(const s of [-1,1])panel(x+.71*s,1.347,5.79,7.765,glass,GLASS,.156,.028)
          panel(x,3.033,5.589,5.746,light,STONE,.175,.289)
        }
        panel(-3.145,31.028,7.849,8.338,0x54463e,53,.111,.134)
      }else{
        for(const [u,v] of strips(e)){
          const left=Math.max(low,u-w/2),right=v-w/2
          if(right<=left)continue
          const x=(left+right)/2,s=right-left
          panel(x,s,-.331,H)
          if(i===9)panel(x,s,8.574,8.804,0x69594a,STEEL,.12,.282)
          if(i===25)panel(x,s,2.133,2.291,0x846452,STONE,.114,.194)
          if(i===18)panel(x,s,8.857,9.098,iron,STEEL,.092,.308)
        }
        if(e.door){
          panel(entry,e.door.w,-.432,4.957)
          panel(entry,e.door.w,7.841,H)
          panel(entry,5.457,8.021,8.593,iron,STEEL,1.212,2.607)
          panel(entry,5.556,8.583,8.679,0xc1c6c7,STEEL,1.227,2.639)
          for(let j=0;j<4;j++)m.box(entry,7.956,1.035+j*.342,3.891,.051,.082,0xffeed0,LIGHT)
          if(near)gfx.poster.sign(m,'PAC EAST',entry,8.343,2.529,2.45,.415,0,iron,0xf0efed)
        }
      }
      m.box((w/2+low)/2,H-.058,.039,extent+.044,.145,.288,iron,STEEL)
    })
    if(e.link)aperture(m,start,e.link)
  }
}

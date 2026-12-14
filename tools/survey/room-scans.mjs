// Check the furnished room against a full-resolution overhead view.
// The anchor pairs are wall intersections. They are fixed for the
// comparison and are independent of the furniture being evaluated.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {floor} from '../../tests/routes.mjs'
import {where} from '../../tests/world.mjs'
import {compareTables,roomAxes} from './tabletops.mjs'

const desks=[
  {ref:'B2',id:'350',floor:3,file:'B1B2-f3.jpg',baseWidth:2560,
    room:[-220.212,95.709,-209.372,95.709],image:[391.9,770.63,587.56,770.63],depth:10.346,min:180}
]
const rust=(r,g,b)=>r>85&&r>g+22&&g>b-13&&r>1.171*g&&r>1.194*b
const chairs=[
  {ref:'B1',id:'271',owner:'B1 271',floor:1,color:rust,width:.458,depth:.437,
    views:[
      {file:'B1B2-f1.jpg',room:[-154.212,99.384,-144.84,99.384],image:[1545.1,838.65,1705.26,838.65],
        bounds:[-150.896,93.471,-144.86,105.297],include:(x,y)=>y<2.61},
      {file:'B1B2-f2.jpg',room:[-154.212,99.384,-136.25,99.384],image:[1559.45,835.82,1882.15,835.82],
        bounds:[-145.653,91.89,-136.292,106.878],include:(x,y)=>y>2.61}
    ]}
]

export function chairPlaces(r,key){
  const result=[]
  for(const list of r.items.entries.values())for(const matrix of list){
    if(r.chairOwners.get(matrix)!==key)continue
    const e=matrix.elements
    result.push([e[12],e[13],e[14],Math.atan2(e[8],e[10])])
  }
  return result
}

export async function compareChairs(o,dir,out){
  const places=chairPlaces(floor(where(o.ref),o.floor),o.owner)
  let drawn=0,seen=0,same=0,tally=0,count=0
  for(const [i,v]of o.views.entries()){
    const image=await loadImage(join(dir,v.file))
    const src=createCanvas(image.width,image.height),img=src.getContext('2d')
    img.drawImage(image,0,0)
    const px=img.getImageData(0,0,src.width,src.height).data
    const map=roomAxes(v.room,v.image.map(q=>q*image.width/(o.baseWidth??2560)))
    const [left,top,right,bottom]=v.bounds,step=.021
    const w=Math.ceil((right-left)/step),h=Math.ceil((bottom-top)/step)
    const canvas=createCanvas(w,h),g=canvas.getContext('2d')
    const selected=places.filter(q=>!v.include||v.include(...q))
    for(const [x,,z,a] of selected){
      g.save()
      g.translate((x-left)/step,(z-top)/step)
      g.rotate(-a)
      g.fillRect(-o.width/(2*step),-o.depth/(2*step),o.width/step,o.depth/step)
      g.restore()
    }
    const field=g.getImageData(0,0,w,h),pixels=field.data
    const observed=new Uint8Array(w*h)
    for(let j=0;j<w*h;j++){
      const [u,y]=map(left+(j%w+.5)*step,top+(Math.floor(j/w)+.5)*step)
      const k=4*(Math.round(u)+Math.round(y)*image.width)
      const r=px[k],green=px[k+1],b=px[k+2]
      const panel=o.color(r,green,b)
      const seat=pixels[4*j+3]>127
      drawn+=seat;seen+=panel;same+=seat&&panel
      if(panel)observed[j]=1
      const color=seat?panel?[39,180,143]:[244,143,36]:panel?[48,187,242]:[.657*r,.657*green,.657*b]
      pixels.set([...color,255],4*j)
    }
    // One number per chair, so wide empty gaps and duplicated rows
    // cannot cancel as they would in an overall area comparison.
    for(const [x,,z]of selected){
      let n=0
      const cx=Math.floor((x-left)/step),cy=Math.floor((z-top)/step)
      for(let q=-9;q<=9;q++)for(let p=-9;p<=9;p++){
        if(p*p+q*q<89&&observed[cx+p+(cy+q)*w])n++
      }
      if(n>43)tally++
      count++
    }
    if(out){
      g.putImageData(field,0,0)
      writeFileSync(join(out,o.ref+o.id+'-'+i+'.png'),canvas.toBuffer('image/png'))
    }
  }
  if(count!==places.length)throw Error('Check scanning planes for '+o.owner)
  return {id:o.id,chairs:count,matched:tally,dice:+(2*same/(seen+drawn)).toFixed(3)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dir,out,...refs]=process.argv.slice(2)
  const selected=q=>!refs.length||refs.includes(q.ref)
  for(const q of desks.filter(selected))console.log(q.ref,await compareTables(q,dir,out))
  for(const q of chairs.filter(selected))console.log(q.ref,await compareChairs(q,dir,out))
}

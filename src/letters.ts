import {ExtrudeGeometry} from 'three'
import {FontLoader,type FontData} from 'three/examples/jsm/loaders/FontLoader.js'
import data from 'three/examples/fonts/helvetiker_bold.typeface.json' with {type:'json'}
import {Batch,type Color,type V} from './mesh.ts'
const font=new FontLoader().parse(data as unknown as FontData)
const alphabet=new Map<string,{position:ArrayLike<number>,width:number,left:number}>()
function letter(char:string){
  const cached=alphabet.get(char)
  if(cached)return cached
  const shape=font.generateShapes(char,1)
  const g=new ExtrudeGeometry(shape,{depth:1,curveSegments:4,bevelEnabled:true,bevelSegments:1,bevelThickness:.044,bevelSize:.009})
  g.computeBoundingBox()
  const box=g.boundingBox!
  const value={position:g.attributes.position.array,width:box.max.x-box.min.x,left:box.min.x}
  alphabet.set(char,value)
  g.dispose()
  return value
}
// Group letters into the same draw call as the fascia. The depth is independent
// of the cap height so the side returns are visible from a grazing angle.
export function letters(b:Batch,text:string,x:number,y:number,z:number,w:number,h:number,depth:number,color:Color,a=0,kind=0,spacing=.118){
  const glyphs=Array.from(text,ch=>ch===' '?null:letter(ch))
  const span=glyphs.reduce((total,q)=>total+(q?.width??.385)+spacing,-spacing)
  const factor=w/span
  let left=-w/2
  b.frame(x,y,z,a,()=>{
    for(const q of glyphs){
      if(q){
        const v=q.position
        const point=(i:number):V=>[left+(v[i]-q.left)*factor,h*(v[i+1]-.504),v[i+2]*depth]
        for(let i=0;i<v.length;i+=9)b.tri(point(i),point(i+3),point(i+6),color,kind)
      }
      left+=((q?.width??.385)+spacing)*factor
    }
  })
}

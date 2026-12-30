import {Color,Float32BufferAttribute,Mesh,type Object3D} from 'three'
import {draw} from './planning.ts'

export function appearance(id:string){
  const f=draw(id+'/finish'),w=draw(id+'/wear')
  return {finish:f<50?0:f<85?1:2,wear:w<20?0:w<85?1:2}
}
const paints=[0xe4e1d6,0x969fa2,0xd2c4ab].map(n=>new Color(n))
// Each level lease owns its buffers. Leave trim, LCD segments and glass alone.
export function finish(root:Object3D,id:string,style=appearance(id)){
  root.traverse(o=>{
    if(!(o instanceof Mesh)||o.material.name!=='coat')return
    const g=o.geometry,p=g.getAttribute('position'),a=g.getAttribute('color_1')??g.getAttribute('color')
    const colors=new Float32BufferAttribute(new Float32Array(p.count*3),3),c=new Color()
    // Plant exports carry absolute paint in COLOR_1, the panel uses a multiplicative mask.
    const absolute=g.hasAttribute('color_1')&&o.material.color.r>.79
    const tint=new Color()
    for(let i=0;i<p.count;i++){
      if(absolute)c.set(0xffffff)
      else c.copy(o.material.color)
      if(a)c.multiply(tint.setRGB(a.getX(i),a.getY(i),a.getZ(i)))
      if(paints.some(t=>Math.abs(c.r-t.r)+Math.abs(c.g-t.g)+Math.abs(c.b-t.b)<.04))c.copy(paints[style.finish])
      else if(c.r>.45&&Math.abs(c.r-c.b)<.1)c.lerp(paints[style.finish],.42)
      // A mottled surface on used enamel, isolated exposed metal on worn corners.
      if(style.wear&&c.r>.04){
        const x=Math.round(p.getX(i)*1000),y=Math.round(p.getY(i)*1000),z=Math.round(p.getZ(i)*1000)
        const mask=Math.abs(13*x+19*y+37*z)%97
        c.multiplyScalar(1-style.wear*(.035+.065*mask/97))
        if(style.wear===2&&mask<4)c.lerp(new Color(0x786354),.48)
      }
      colors.setXYZ(i,c.r,c.g,c.b)
    }
    g.setAttribute('color',colors)
    o.material.color.set(0xffffff);o.material.vertexColors=true;o.material.roughness=.48
  })
}

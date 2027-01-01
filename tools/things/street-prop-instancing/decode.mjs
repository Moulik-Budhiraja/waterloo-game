import {Color,Euler,Matrix3,Matrix4,Vector3} from 'three'
import {Batch} from '../../../src/mesh.ts'
import {bonnet,drain,hydrant} from '../../../src/streets.ts'
import {families} from '../../../src/things/street-prop-instancing/families.ts'

const f=Math.fround
// Do the vertex shader's arithmetic on the buffers that the game uploads.
// The result for one instance is its world positions, normals and colours.
export function decode(mesh,table,i){
  const g=mesh.geometry,{position,normal,color,uv,propPart,propState}=g.attributes
  const m=mesh.instanceMatrix.array.subarray(16*i,16*i+16)
  const [seed,word,marks,at]=propState.array.subarray(4*i,4*i+4)
  const data=table.uniform.value.image.data,texel=i=>data.subarray(4*i,4*i+4)
  const out={seed,wear:word>>>16,palette:word&65535,marks,at,positions:[],normals:[],colors:[],uvs:[]}
  for(let v=0;v<position.count;v++){
    const role=propPart.getX(v)
    if(role>1.5){
      const face=at+5*(v>>2),c=v&3
      out.positions.push(...texel(face+c).subarray(0,3))
      out.normals.push(...texel(face+4).subarray(0,3))
      out.uvs.push(c===1||c===2?texel(face)[3]:0,c>1?texel(face+1)[3]:0)
    }else{
      const p=[position.getX(v),position.getY(v),position.getZ(v)],n=[normal.getX(v),normal.getY(v),normal.getZ(v)]
      const turn=(a,k)=>f(f(f(m[k]*a[0])+f(m[4+k]*a[1]))+f(m[8+k]*a[2])),low=texel(at)
      for(let k=0;k<3;k++){
        out.positions.push(f(m[12+k]+f(low[k]+turn(p,k))))
        out.normals.push(turn(n,k))
      }
      out.uvs.push(uv.getX(v),uv.getY(v))
    }
    const tint=role===1?texel(texel(at)[3]+out.palette):[1,1,1]
    out.colors.push(f(color.getX(v)*tint[0]),f(color.getY(v)*tint[1]),f(color.getZ(v)*tint[2]))
  }
  return out
}
// The batch that the unchanged street callback draws for the same row.
export function callback({post:[,,a,kind,label],p:[x,y,z]},ground){
  const m=new Batch()
  if(kind==='drain')drain(m,ground,x,z,a,label==='double')
  else m.frame(x,y,z,a-Math.PI/2,()=>hydrant(m,bonnet(label)))
  return m
}
export function compare(drawn,original){
  const worst=(a,b)=>{
    if(a.length!==b.length)throw Error('Different vertex count')
    return a.reduce((w,v,i)=>Math.max(w,Math.abs(v-b[i])),0)
  }
  let moved=0
  for(let i=0;i<drawn.positions.length;i++)if(drawn.positions[i]!==f(original.positions[i]))moved++
  return {position:worst(drawn.positions,original.positions),normal:worst(drawn.normals,original.normals),
    color:worst(drawn.colors,original.colors),uv:worst(drawn.uvs,original.uvs),moved,components:drawn.positions.length}
}
// The original hydrant, leaned about its mount and coloured here instead of
// in the game, packed so that the page can draw it.
export function leaning([,,a],[x,y,z],[tx,tz],palette){
  const m=new Batch()
  hydrant(m,new Color(families[0].palette[palette]))
  const frame=new Matrix4().makeTranslation(x,y,z).multiply(new Matrix4().makeRotationY(a-Math.PI/2))
    .multiply(new Matrix4().makeRotationFromEuler(new Euler(tx,0,tz)))
  const turn=new Matrix3().setFromMatrix4(frame),each=(list,fn)=>{
    for(let i=0;i<list.length;i+=3){const v=fn(new Vector3(...list.slice(i,i+3)));list[i]=v.x;list[i+1]=v.y;list[i+2]=v.z}
  }
  each(m.positions,v=>v.applyMatrix4(frame));each(m.normals,v=>v.applyMatrix3(turn))
  const pack=a=>({type:a.array.constructor.name,data:Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength).toString('base64'),width:a.itemSize,normalized:a.normalized})
  const g=m.geometry()
  return {index:pack(g.index),attributes:Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,pack(v)]))}
}

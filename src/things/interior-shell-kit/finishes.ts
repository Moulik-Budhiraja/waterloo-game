import type {Materials} from '../material-library/resources.ts'
import * as T from 'three'
import {bind,registerFinish,describe,hash,type Descriptor} from '../material-library/index.ts'
import type {Bill} from './plan.ts'
import type {Part} from './fit.ts'
const recipes:Record<string,[string,string,number]>={
 hardwood:['wood','a57850',.52],carpet:['fabric','998a78',.89],vinyl:['plastics','968f86',.39],
 linoleum:['plastics','a59b7e',.48],ceramic:['concrete','d8d4c9',.28],concrete:['concrete','b1ada4',.8],
 smooth:['concrete','f1efe7',.72],popcorn:['concrete','f1efe7',.87],chalk:['concrete','e9e6dd',.85],
 tee:['metals','d8d8d4',.46],metal:['metals','c1c5c8',.33],timber:['wood','b58757',.57],
 trim0:['wood','865938',.55],trim1:['wood','b58757',.51],trim2:['wood','e8e0d0',.49],trim3:['wood','f1efea',.45]
}
for(const s of ['plaster','drywall']){
 const plaster=s==='plaster'
 for(const [c,hex] of Object.entries({neutral:plaster?'e2dbca':'edebe3',sage:'acb9a7',clay:'c79d87',paper:'e7ddc9'}))
  recipes[s+c]=[c==='paper'?'fabric':'concrete',hex,c==='paper'?.72:plaster?.78:.68]
}
let users=0
const unregister:(()=>void)[]=[]
export function acquire(){
 if(!users++)for(const [k,[family,,roughness]] of Object.entries(recipes))
  unregister.push(registerFinish('shell-'+k,family,{roughness,metalness:k==='metal'?1:0,layout:k}))
 return ()=>{if(!--users)unregister.splice(0).forEach(f=>f())}
}
function pattern(k:string){
 if(k==='vinyl'||k==='hardwood')return `
 float row=floor(p.y/${k==='vinyl'?'203.2':'76.2'});
 vec2 pitch=vec2(1219.2,${k==='vinyl'?'203.2':'76.2'});
 vec2 course=vec2(p.x-mod(row,${k==='vinyl'?'2.)*609.6':'3.)*304.8'},p.y)/pitch;
 vec2 ends=abs(fract(course+.5)-.5)*pitch;
 float seam=1.-smoothstep(0.,${k==='vinyl'?'0.6':'1.'}+aa,min(ends.x,ends.y));
 float board=mlNoise(floor(course)*3.);
 float grain=mlNoise(vec2(.012*p.x,.44*p.y+board*4.));
 ml.colour*=(.80+.29*board+.11*grain)*(1.-seam*min(.65,1.5/aa));
 ml.slope.y+=.17*seam*sign(fract(course.y)-.5);
 ${k==='vinyl'?'ml.rough+=ml.wear*.15*smoothstep(.7,.9,mlNoise(p*vec2(.02,.7)));':''}`
 if(k==='ceramic')return `
 vec2 edge=abs(fract(p/304.8+.5)-.5)*304.8;
 float gap=1.-smoothstep(1.5-aa,1.5+aa,min(edge.x,edge.y)-ml.wear*mlNoise(p*.35)*4.);
 ml.colour=mix(ml.colour,vec3(.22,.205,.178),gap);
 ml.rough=mix(ml.rough,.84,gap);ml.slope*=.16+gap;`
 if(k==='carpet')return `ml.slope*=mix(1.+.25*sin(p.y*1.571),.18,contact);ml.rough-=.13*contact;ml.colour*=1.-.12*contact;`
 if(k==='linoleum')return `ml.colour*=.78+.42*mlNoise(p*.022+mlNoise(p*.05)*2.);
 ml.colour*=1.-.42*(1.-smoothstep(.75-aa,.75+aa,abs(p.x-2000.)));`
 if(k.endsWith('paper'))return `
 vec2 diamond=abs(fract(p/vec2(132.5,265.))-.5);
 float line=abs(diamond.x+diamond.y-.5)*118.51;
 ml.colour=mix(ml.colour,vec3(.122,.191,.254),1.-smoothstep(1.-aa,1.+aa,line));
 ml.colour=mix(ml.colour,${k.startsWith('plaster')?'vec3(.761,.708,.59)':'vec3(.847,.831,.768)'},smoothstep(.64,.75,mlNoise(p*.025))*ml.wear);
 ml.slope*=.28;`
 if(k==='popcorn')return `vec2 granule=floor(p/5.);
 float size=1.+1.5*mlNoise(granule);
 vec2 dir=mod(p,5.)-2.5;
 float bump=1.-smoothstep(0.,size,length(dir));
 ml.slope+=dir*bump*min(1.,3./aa);ml.colour*=.87+.22*bump;`
 if(k==='chalk')return `ml.colour*=1.-.45*smoothstep(.68,.81,mlNoise(p*vec2(.125,1.)))-.16*contact*ml.wear;`
 if(k.startsWith('trim'))return `ml.colour=mix(ml.colour,vec3(.36,.2,.095),ml.wear*.32*mlNoise(p*vec2(.014,.36)));`
 if(/^(plaster|drywall|smooth)/.test(k))return `ml.slope*=${k.startsWith('plaster')?'.22':'.09'};ml.colour=mix(mlTint*mlMean,ml.colour,.32);`
 return ''
}
export function batch(b:Bill,pieces:Part[],materials:Materials,group:T.Group,cleanup:(()=>void)[]){
 const records=new Map<string,{mesh:T.Mesh,descriptor:Descriptor}>()
 const sets=new Map<string,Part[]>()
 for(const part of pieces){if(!sets.has(part.finish))sets.set(part.finish,[]);sets.get(part.finish)!.push(part)}
 for(const [k,parts] of sets){
  const [parent,hex,roughness]=recipes[k],mean=describe(parent).colour
  const wall=/^(plaster|drywall)/.test(k),trim=k.startsWith('trim'),vertical=wall||trim||k==='timber'
  const ceiling=['chalk','tee','smooth','popcorn'].includes(k)
  const vertices:number[]=[],uv:number[]=[],contact:number[]=[],ids:string[]=[]
  const [x,y]=b.datum,centre=(b.openings[0]?.x??0)*1000
  const [a,c]=b.p.traffic??[[centre/1000,0],[centre/1000,1]]
  const traffic=new T.Line3(new T.Vector3(a[0]*1000,0,a[1]*1000),new T.Vector3(c[0]*1000,0,c[1]*1000))
  for(const part of parts)for(const f of part.hull){
   for(let i=2;i<f.length;i++){
    ids.push(part.id)
    for(const v of [f[0],f[i-1],f[i]]){
     vertices.push(v.x/1000,v.y/1000,v.z/1000)
     const upright=trim&&(part.id.startsWith('jamb/')||part.id.includes('/casing/')&&part.id.includes('/0@'))
     const u=(wall&&part.id.startsWith('-')?-v.x:v.x)-x,w=vertical?v.y:v.z-y
     const chart=wall?[u,b.p.height*1000-w]:upright?[w,u]:[u,w]
     if(!wall){
      const n=f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0])).normalize()
      if(vertical&&Math.abs(n.x)>.99)chart.splice(0,2,...(upright?[w,v.z]:[v.z,w]))
      if(vertical&&Math.abs(n.y)>.99)chart[1]=v.z
      if(!vertical&&Math.abs(n.y)<.01)chart.splice(0,2,Math.abs(n.x)>.99?v.z:v.x,v.y)
     }
     uv.push(chart[0]/1000,chart[1]/1000)
     const r=trim?b.trim.find(r=>part.id.startsWith(r.id+'@')):undefined
     const along=r?(v.x-r.start[0])*r.along[0]+(v.y-r.start[1])*r.along[1]:0
     contact.push(r?Math.min(along,r.length-along):Math.min(w,Math.abs(b.p.height*1000-w)))
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('metric',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('edgeDistance',new T.Float32BufferAttribute(contact,1))
  g.computeVertexNormals()
  const material=new T.MeshStandardMaterial({color:'#'+hex,roughness})
  const mesh=new T.Mesh(g,material)
  mesh.name=k;mesh.userData.ids=ids;mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  cleanup.push(()=>{g.dispose();material.dispose()})
  const run=b.owner+'/'+k
  const descriptor:Descriptor={owner:b.owner,part:k,family:'shell-'+k,colour:[material.color.r,material.color.g,material.color.b],run,seed:hash(run,b.p.seed),wear:b.p.wear,
   frame:{origin:[0,0,0],u:[1,0,0],v:vertical?[0,1,0]:[0,0,1]}}
  records.set(k,{mesh,descriptor})
  if(!materials.pack)continue
  material.color.setRGB(mean[0],mean[1],mean[2])
  const handle=bind(mesh,descriptor,materials)
  cleanup.push(handle.release)
  const compile=material.onBeforeCompile
  const contactGL=wall?'1.-step(150.,'+(b.p.height*1000).toFixed(4)+'-p.y)':trim?'1.-step(50.,shellEdge)':ceiling?
   '1.-step(60.,min(abs(mod(p.x+304.8,609.6)-304.8),abs(mod(p.y+grid*.5,grid)-grid*.5)))':
   '1.-step(300.,length(p-walkStart-walkDir*dot(p-walkStart,walkDir)))'
  material.onBeforeCompile=(shader,renderer)=>{
   compile.call(material,shader,renderer)
   shader.uniforms.mlWeather.value=[0,0,0,0]
   shader.uniforms.walkStart={value:[traffic.start.x-x,traffic.start.z-y]}
   shader.uniforms.walkDir={value:new T.Vector2(c[0]-a[0],c[1]-a[1]).normalize()}
   shader.uniforms.grid={value:b.p.ceiling==='rect'?1219.2:609.6}
   shader.vertexShader='attribute vec2 metric; attribute float edgeDistance; varying float shellEdge;\n'+shader.vertexShader.replace('#include <project_vertex>','mlRest=vec3(metric,0.); shellEdge=edgeDistance;\n#include <project_vertex>')
   shader.fragmentShader='varying float shellEdge;uniform vec2 walkStart,walkDir;uniform float grid;float shellContact;\n'+shader.fragmentShader
    .replace('mlMasks.x*.16','shellContact*mlRecipe.w*2.')
    .replace('Finish ml=mlSample',`vec2 p=mlUV*1000.;float aa=max(.15,.5*length(fwidth(p)));float contact=${contactGL};shellContact=contact;Finish ml=mlSample`)
    .replace('diffuseColor.rgb*=mix(ml.colour',pattern(k)+'\ndiffuseColor.rgb*=mix(ml.colour')
  }
  material.customProgramCacheKey=()=> 'shell-'+k
 }
 return records
}

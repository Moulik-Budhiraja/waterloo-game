import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {loadLevel} from '../asset-pipeline/index.ts'
import {bind,wearStates} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'

const palette='484A4D 676C71 878B8F ADAFAE D7CAB2 BA9E78 9B754F B46E51 9E5153 7B3847 C78F96 C2A055 807D4A 5F7459 42665B 316567 40637B 334258 6F637D 806254 362C28 613B2D 955C37 242427'.split(' ').map(hex=>new T.Color('#'+hex))
export const grounds=['plain','basket','twill','cord','chenille','velvet','leather']
export const motifs=['solid','stripe','check','floral']
export const pressure=['left-lip','right-lip','middle-lip','rear','left-arm','right-arm','ridge','centre']
export type Cover={recipe:number,colour:number,wear:number}
export function cover({recipe,colour,wear}:Cover){
 if(![recipe,colour,wear].every(Number.isInteger)||recipe<0||recipe>24||colour<0||colour>23||wear<0||wear>23)throw RangeError('cover')
 const index=Math.floor(recipe/4),grade=Math.floor(wear/8),cut=wear%8
 return {index,ground:grounds[index],motif:motifs[recipe%4],grade:wearStates[grade],cut,focus:pressure[cut],
  pitch:[1,2,3,5,4,2,3][index],roughness:[.89,.84,.80,.86,.91,.72,.48][index],slope:[9,12,10,16,14,6,5][index],
  tint:palette[colour],accent:palette[(colour+1)%24],sag:[0,6,15][grade]}
}
const header=`
varying vec3 restP,restN;
varying float surface;
uniform vec3 tint,accent;
uniform vec4 weave;
uniform vec3 wearCut;
float oval(vec2 p,vec2 radii,float aa){
 return 1.-smoothstep(1.-aa,1.+aa,length(p/radii));
}
vec3 panel(vec2 p,float aa){
 float pattern=0.,leaf=0.;
 if(weave.y==1.)pattern=1.-smoothstep(9.-aa,9.+aa,abs(mod(p.x,90.)-45.));
 if(weave.y==2.)pattern=mod(dot(floor(p/55.),vec2(1.)),2.);
 if(weave.y==3.){
  float row=floor(p.y/320.);
  p.x+=160.*mod(row,2.);
  float a=.610865*mod(row+floor(p.x/320.),2.);
  vec2 q=mod(p,320.)-160.;
  q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
  for(int i=0;i<5;i++){
   pattern=max(pattern,oval(q-vec2(0.,27.),vec2(11.,19.),aa/14.));
   q=mat2(.309017,.951057,-.951057,.309017)*q;
  }
  leaf=oval(q-vec2(58.,-32.),vec2(32.5,11.),aa/14.)+oval(q+vec2(15.,61.),vec2(11.,32.5),aa/14.);
  pattern=max(pattern,oval(q,vec2(10.),aa/10.));
 }
 return mix(tint,accent,(.45*pattern+.25*leaf)*(1.-smoothstep(12.,60.,aa)));
}`
// One batch retains part-space coordinates even when unloaded pads sag.
export function upholster(level:Awaited<ReturnType<typeof loadLevel>>,materials:Materials,initial:Cover){
 const pieces:T.BufferGeometry[]=[],ids:string[]=[]
 level.scene.updateMatrixWorld(true)
 for(const [id,obj] of level.parts){
  const mesh=obj as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
  const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  for(const key of Object.keys(g.attributes))if(!['position','normal'].includes(key))g.deleteAttribute(key)
  const slot=mesh.material.name
  const value=slot==='steel'?2:slot==='wood'?1:id==='west'?3:id==='east'?4:id.startsWith('welt')||id.includes('stitch')||id.includes('pleat')?5:0
  g.setAttribute('surfaceId',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(value),1))
  g.computeBoundingBox()
  pieces.push(g);ids.push(id)
 }
 const geometry=mergeGeometries(pieces),material=new T.MeshStandardMaterial()
 const mesh=new T.Mesh(geometry,material)
 const rest=geometry.attributes.position.clone()
 geometry.setAttribute('uncut',rest)
 const uniforms={tint:{value:new T.Color()},accent:{value:new T.Color()},weave:{value:new T.Vector4()},wearCut:{value:new T.Vector3()}}
 const handle=bind(mesh,{owner:'sofas-and-armchairs',part:'cover',family:'fabric',seed:0,wear:'clean'},materials)
 const before=material.onBeforeCompile
 material.customProgramCacheKey=()=> 'soft-seat-v1'
 material.onBeforeCompile=(shader,r)=>{
  before.call(material,shader,r)
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='attribute float surfaceId;attribute vec3 uncut;varying vec3 restP,restN;varying float surface;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   restP=uncut;restN=normal;surface=surfaceId;`)
  shader.fragmentShader=header+shader.fragmentShader.replace('vec2 mlUV=mlRest.xy;',`
   vec3 weights=abs(restN);
   vec2 mlUV=weights.y>max(weights.x,weights.z)?restP.xz:weights.x>weights.z?restP.zy:restP.xy;
   mlUV.x+=.017*wearCut.x;`).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 aN=abs(restN);
   vec2 fp=(aN.y>max(aN.x,aN.z)?restP.xz:aN.x>aN.z?restP.zy:restP.xy)*1000.;
   fp.x+=17.*wearCut.x;
   float aa=max(.01,length(fwidth(fp)));
   bool timber=surface==1.,metal=surface==2.,hide=weave.x==6.;
   vec2 thread=fp*6.283185/weave.z;
   float relief=sin(thread.x)*cos(thread.y);
   if(weave.x==1.)relief=sin(thread.x*.5)*cos(thread.y*.5);
   if(weave.x==2.)relief=sin(thread.x+floor(thread.y/6.283185)*2.);
   if(weave.x==3.)relief=sin(thread.x);
   if(weave.x==4.)relief*=sin(thread.y*.7+thread.x*.31);
   if(weave.x==5.)relief=cos(thread.y);
   if(hide)relief=sin(thread.x+sin(thread.y))*cos(thread.y+sin(thread.x));
   relief*=1.-smoothstep(.3,1.,aa/weave.z);
   vec3 cloth=panel(fp,aa)*(surface==5.?.68:1.);
   float polish=0.;
   if(wearCut.y==2.){
    vec2 patchUV=mod(fp+vec2(17.*wearCut.x,39.),vec2(237.,183.))-vec2(118.5,91.5);
    float line=abs(patchUV.y-1.4*sin(.28*patchUV.x));
    float strand=(1.-smoothstep(.3,.6+aa,line))*(1.-smoothstep(11.,13.,abs(patchUV.x)));
    if(!hide)cloth=mix(cloth,accent,strand);
    else polish=(1.-smoothstep(.4,1.7+aa,line))*(1.-smoothstep(25.,70.,abs(patchUV.x)));
   }
   if(hide&&wearCut.y==2.&&surface==wearCut.x-1.&&abs(restP.y-.65)<.06&&abs(restP.z)<.0225)cloth=vec3(.235,.227,.202);
   diffuseColor.rgb=timber?vec3(.3185,.1529,.0595):metal?vec3(.0561,.063,.0685):cloth*(hide?vec3(1.):diffuseColor.rgb);
   roughnessFactor=timber?.57:metal?.33:mix(wearCut.z,.32,polish);`).replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   metalnessFactor=metal?.86:0.;`).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   if(!metal&&!timber)normal=normalize(normal+vec3(relief*weave.w,0.,0.));`)
 }
 function update(input:Cover){
  const c=cover(input)
  uniforms.tint.value.copy(c.tint);uniforms.accent.value.copy(c.accent)
  uniforms.weave.value.set(c.index,input.recipe%4,c.pitch,Math.tan(c.slope*Math.PI/180))
  uniforms.wearCut.value.set(c.cut,Math.floor(input.wear/8),c.roughness)
  handle.update({family:c.index===6?'soft-leather':'fabric',wear:c.grade,seed:c.cut,roughness:c.roughness})
  const pads=ids.filter(k=>k.startsWith('pad')).sort()
  const pad=pads[c.cut===0||c.cut===4?0:c.cut===1||c.cut===5?pads.length-1:Math.floor(pads.length/2)]
  let start=0
  pieces.forEach((g,i)=>{
   const lower=ids[i]===pad||ids[i]===pad.replace('pad','welt')
   for(let j=0;j<g.attributes.position.count;j++,start++){
    const y=rest.getY(start)
    const top=ids[i].startsWith('welt')?1:T.MathUtils.smoothstep(y,g.boundingBox!.min.y,g.boundingBox!.max.y-.028)
    geometry.attributes.position.setY(start,y-(lower?top*c.sag/1000:0))
   }
  })
  geometry.attributes.position.needsUpdate=true
  return {...c,pad}
 }
 update(initial)
 return {mesh,update,release(){handle.release();material.dispose();geometry.dispose();pieces.forEach(g=>g.dispose())}}
}

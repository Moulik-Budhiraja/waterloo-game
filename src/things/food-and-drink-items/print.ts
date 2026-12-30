import {CanvasTexture,LinearFilter,type MeshStandardMaterial} from 'three'
import type {Recipe} from './catalogue.ts'

// One print page for the complete alphabet. No separate decal surfaces.
// Four transparent pixels surround every 24 x 56 ink box at native scale.
let sheet:CanvasTexture|undefined,users=0
function alphabet(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const c=canvas.getContext('2d')!
 // Original condensed monoline capitals in a 24 x 56 design grid.
 const caps=[
  'M3 53L10 3H14L21 53M5 36H19','M3 3V53H14Q21 53 21 42V36Q21 27 12 27H3M3 3H14Q21 3 21 12V18Q21 27 12 27',
  'M21 15Q21 3 12 3Q3 3 3 15V41Q3 53 12 53Q21 53 21 41','M3 3V53H11Q21 53 21 39V17Q21 3 11 3Z',
  'M21 3H3V53H21M3 27H17','M21 3H3V53M3 27H17',
  'M21 14Q21 3 12 3Q3 3 3 15V41Q3 53 12 53Q21 53 21 41V30H14','M3 3V53M21 3V53M3 27H21',
  'M4 3H20M12 3V53M4 53H20','M21 3V42Q21 53 12 53Q3 53 3 42',
  'M3 3V53M21 3L3 31M9 23L21 53','M3 3V53H21','M3 53V3L12 29L21 3V53','M3 53V3L21 53V3',
  'M3 15V41Q3 53 12 53Q21 53 21 41V15Q21 3 12 3Q3 3 3 15Z',
  'M3 53V3H13Q21 3 21 14V20Q21 30 13 30H3',
  'M3 15V41Q3 53 12 53Q21 53 21 41V15Q21 3 12 3Q3 3 3 15ZM13 40L21 53',
  'M3 53V3H13Q21 3 21 14V20Q21 30 13 30H3M12 30L21 53',
  'M21 14Q21 3 12 3Q3 3 3 15Q3 23 12 28Q21 33 21 41Q21 53 12 53Q3 53 3 42',
  'M3 3H21M12 3V53','M3 3V41Q3 53 12 53Q21 53 21 41V3','M3 3L12 53L21 3',
  'M3 3L5 53L12 28L19 53L21 3','M3 3L21 53M3 53L21 3','M3 3L12 28L21 3M12 28V53','M3 3H21L3 53H21']
 c.strokeStyle='white';c.lineCap=c.lineJoin='round';c.lineWidth=5.5
 caps.forEach((path,k)=>{
  const i=k+65
  c.save();c.translate(i%16*32+4,Math.floor(i/16)*64+4)
  c.stroke(new Path2D(path));c.restore()
 })
 const t=new CanvasTexture(canvas)
 t.generateMipmaps=false;t.minFilter=LinearFilter;t.flipY=false
 return t
}
export function page(){
 const map=sheet??=alphabet()
 users++
 let active=true
 return {map,release(){
  if(!active)return
  active=false
  if(!--users){sheet=undefined;map.dispose()}
 }}
}

export function printOn(m:MeshStandardMaterial,r:Recipe,map:CanvasTexture){
 const chars=Array.from({length:8},(_,i)=>r.print.charCodeAt(i)||32)
 const body={value:[0,0,0,0]},arc={value:1}
 const key=m.customProgramCacheKey(),compile=m.onBeforeCompile
 m.customProgramCacheKey=()=>key+'-serving-print'
 m.onBeforeCompile=(s,renderer)=>{
  compile.call(m,s,renderer)
  Object.assign(s.uniforms,{letters:{value:chars},inkPage:{value:map},layoutInk:body,arcInk:arc,nChars:{value:r.print.length}})
  s.vertexShader='attribute vec3 _food; varying vec3 packagePos; varying float inkFace;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\npackagePos=position;inkFace=_food.z;')
  s.fragmentShader=`
   varying vec3 packagePos; varying float inkFace;
   uniform sampler2D inkPage;
   uniform float letters[8], nChars, arcInk;
   uniform vec4 layoutInk;
   float glyph(vec2 st){
    vec2 p=vec2(st.x*nChars,st.y);
    int j=int(clamp(floor(p.x),0.,nChars-1.));
    float code=letters[j];
    vec2 cell=vec2(mod(code,16.)*32.,floor(code/16.)*64.);
    return texture2D(inkPage,(cell+vec2(3.,2.)+vec2(fract(p.x),p.y)*vec2(26.,60.))/512.).a;
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(inkFace>.5 && (packagePos.z>0. || inkFace>2.5)){
    float u=inkFace<1.5?atan(packagePos.x,packagePos.z)/arcInk:packagePos.x/layoutInk.x;
    vec2 st=vec2(u,(layoutInk.y-packagePos.y)/layoutInk.z);
    float ribbon=abs(st.y+0.085*sin(u*6.));
    if(inkFace<1.5){
     float k=sin(16.*u+st.y*1.6);
     if(abs(st.y)>.86 && abs(st.y)<1.28 && k>.3)
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.79,.33),.26);
     vec2 centre=vec2((abs(u)-.66)*1.6,st.y);
     float dotRadius=length(centre);
     if(dotRadius<.113 || (dotRadius>.15 && dotRadius<.19))diffuseColor.rgb=vec3(1.,.83,.44);
    }
    if(abs(u)<.54 && ribbon<.79 && ribbon>.70)diffuseColor.rgb=vec3(1.,.65,.12);
    if(abs(u)<.5 && abs(st.y)<.5){
     float ink=glyph(st+.5);
     diffuseColor.rgb=mix(diffuseColor.rgb,layoutInk.w>.5?vec3(.008,.08,.23):vec3(1.,.955,.8),ink);
    }
   }
  `)
 }
 return (width:number,mid:number,height:number,dark:boolean)=>{
  arc.value=Math.min(1.62,width/r.radius)
  body.value=[width/1000,mid/1000,height/1000,Number(dark)]
 }
}

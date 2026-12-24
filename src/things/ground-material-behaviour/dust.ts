import * as T from 'three'
import type {Air} from '../../horizon.ts'
import {random} from '../../geo.ts'
import {receiver} from '../night-light-rendering/material.ts'
import {roles} from '../surface-weather-layer/shader.ts'
import {capacity,place,type Drawn,type Pool} from './pool.ts'

// Draws the pool in two calls: all the specks, then all the puffs. Both are
// camera-facing quads lit like level ground, so a fleck has the brightness of
// the surface it came from. They receive shadow, fog and street light, and
// cast no shadow.
const side=256,cell=side/2
// Below this many pixels across, a speck is left out.
export const least=.15
// The narrowest a speck is drawn, in pixels, so a small one near the camera
// does not fall between two. Below `thin` it fades with its true area.
const narrow=3,thin=1.1

// Four soft shapes, two by two: a broken chip, a blade, a drop and a cloud.
// Only the opacity of a shape matters. Its colour is white throughout.
export function shapePixels(){
  const data=new Uint8Array(side*side*4).fill(255),rng=random(20270115)
  const soft=(edge:number,d:number)=>Math.min(1,Math.max(0,(edge-d)/.08+.5))
  const corners=Array.from({length:7},()=>.68+.24*rng()),waves=Array.from({length:9},()=>[1+4*rng(),1+4*rng(),6.28*rng()])
  const shape=[
    (u:number,v:number)=>{
      const a=(Math.atan2(v,u)/Math.PI+1)*3.5,i=Math.floor(a)%7,t=a-Math.floor(a)
      return soft(corners[i]*(1-t)+corners[(i+1)%7]*t,Math.hypot(u,v))
    },
    (u:number,v:number)=>soft(.26*(1-(v/.95)**2),Math.abs(u+.12*v*v))*soft(.93,Math.abs(v)),
    (u:number,v:number)=>soft(.86,Math.hypot(u,v)),
    (u:number,v:number)=>{
      const n=waves.reduce((s,[a,b,c])=>s+Math.sin(a*u*3+b*v*3+c),0)/9,d=Math.hypot(u,v)
      return Math.max(0,1-(d/.96)**2)**1.2*(.95+.6*n)
    }
  ]
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
    const k=(i>=cell?1:0)+(j>=cell?2:0),u=((i%cell)+.5)/cell*2-1,v=((j%cell)+.5)/cell*2-1
    data[4*(j*side+i)+3]=Math.round(255*Math.min(1,Math.max(0,shape[k](u,v))))
  }
  return data
}
function shapeTexture(){
  const map=new T.DataTexture(shapePixels(),side,side)
  map.name='Thrown shapes'
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  return map
}

const vertex=`
attribute vec4 spot;
attribute vec4 tint;
attribute vec4 looks;
uniform vec4 frame;
varying vec4 vTint;
varying vec3 vCloud;
varying vec2 vShape;
`
const place3=`
vec4 seen=viewMatrix*vec4(spot.xyz,1.);
// Pixels per metre at this distance, for whatever camera draws it.
float dots=.5*frame.x*projectionMatrix[1][1]/max(.05,-seen.z),across=spot.w*dots;
float grow=max(1.,frame.z/max(across,.001));
float keep=looks.w>.5||across>=frame.y?1.:0.;
float c0=cos(looks.y),s0=sin(looks.y);
vec2 corner=keep*(looks.w>.5?1.:grow)*spot.w*.5*(mat2(c0,s0,-s0,c0)*position.xy);
vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
vec3 above=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
vec3 transformed=spot.xyz+right*corner.x+above*corner.y;
vTint=tint;
if(looks.w<.5){float part=min(1.,across/frame.w);vTint.a*=part*part;}
// Height above the support, so a cloud thins out before it meets the ground.
vCloud=vec3(looks.w,transformed.y-looks.z,spot.w);
vShape=(position.xy*.5+.5+vec2(mod(floor(looks.x),2.),floor(looks.x*.5)))*.5;
`
const colour=`
#include <color_fragment>
float mask=texture2D(shapes,vShape).a;
// A speck a few pixels wide reads a blurred shape. Give it its edge back.
if(vCloud.x<.5)mask=smoothstep(.12,.55,mask);
else mask*=smoothstep(0.,.16*vCloud.z,vCloud.y);
diffuseColor.a=abs(vTint.a)*mask;
diffuseColor.rgb=vTint.rgb;
`

function quads(count:number,name:string,puff:boolean,frame:{value:T.Vector4},shapes:T.Texture,air:Air){
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
  geo.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3))
  geo.setIndex([0,1,2,2,1,3])
  geo.instanceCount=0
  const [spot,tint,looks]=['spot','tint','looks'].map(name=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(4*count),4).setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name,a)
    return a
  })
  const material=new T.MeshLambertMaterial({transparent:true,depthWrite:false})
  // Rain and snow already show in the colour of what is thrown.
  roles.set(material,'ignore')
  material.customProgramCacheKey=()=>'ground-throws'
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{frame,shapes:{value:shapes},throwSky:air.lowSky})
    s.vertexShader=vertex+s.vertexShader.replace('#include <begin_vertex>',place3)
    s.fragmentShader='uniform sampler2D shapes;\nuniform vec3 throwSky;\nvarying vec4 vTint;\nvarying vec3 vCloud;\nvarying vec2 vShape;\n'+
      s.fragmentShader.replace('#include <color_fragment>',colour)
        // Water shows the sky, which already has its own brightness.
        .replace('#include <opaque_fragment>','if(vTint.a<0.)outgoingLight=throwSky;\n#include <opaque_fragment>')
  }
  receiver(air,material,'flight')
  const mesh=new T.Mesh(geo,material)
  mesh.name=name
  // The scene is searched for walls, glass and coatings by drawn mesh. The
  // empty mesh stays visible so its program is ready before the first step.
  mesh.frustumCulled=false;mesh.receiveShadow=true
  mesh.renderOrder=puff?4:3
  return {mesh,geo,material,spot,tint,looks,puff}
}

export function createDust(pool:Pool,air:Air,height:()=>number){
  const shapes=shapeTexture(),frame={value:new T.Vector4(600,least,narrow,thin)}
  const group=new T.Group()
  group.name='Thrown from the ground'
  const sets=[quads(capacity.specks,'Specks',false,frame,shapes,air),quads(capacity.puffs,'Puffs',true,frame,shapes,air)]
  for(const s of sets)group.add(s.mesh)
  const at:Drawn={x:0,y:0,z:0,size:0,opacity:0,floor:0}
  return {
    group,
    draw(){
      frame.value.x=height()
      for(const {geo,spot,tint,looks,puff} of sets){
        let n=0
        pool.each(puff,(e,age)=>{
          place(e,age,at)
          const k=4*n++
          spot.array[k]=at.x;spot.array[k+1]=at.y;spot.array[k+2]=at.z;spot.array[k+3]=at.size
          tint.array[k]=e.colour[0];tint.array[k+1]=e.colour[1];tint.array[k+2]=e.colour[2]
          // A negative opacity marks the colour of the sky.
          tint.array[k+3]=e.sky?-at.opacity:at.opacity
          looks.array[k]=e.shape;looks.array[k+1]=e.turn;looks.array[k+2]=at.floor;looks.array[k+3]=+puff
        })
        geo.instanceCount=n
        if(!n)continue
        for(const a of [spot,tint,looks]){a.clearUpdateRanges();a.addUpdateRange(0,4*n);a.needsUpdate=true}
      }
    },
    // Smallest width drawn, in pixels. Zero draws every speck, for a check.
    detail(pixels=least){frame.value.y=pixels},
    dispose(){
      group.removeFromParent();shapes.dispose()
      for(const {geo,material} of sets){geo.dispose();material.dispose()}
    }
  }
}

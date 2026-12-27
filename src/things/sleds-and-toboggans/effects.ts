import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Quaternion,Vector3,DoubleSide,type Scene} from 'three'
import type {AudioService,Handle} from '../audio-system/index.ts'
import {layer,plan} from '../ground-material-behaviour/steps.ts'
import {combine} from '../ground-material-behaviour/feel.ts'
import {issuer,type Form} from './model.ts'
import type {Frame} from './motion.ts'

// Stagger grains across the loop seam. No shoe attack or landing sample.
function noise(c:AudioContext,input:AudioNode,t:number){
  const feel={...combine('snow',{snowDepthM:.05,wetness:0,ice:0}),kind:'snow',source:'forced',part:null,ready:true,revision:1,normal:null,code:null} as const
  const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<20;i++){
    const grains=layer(plan(feel,138+i).sounds,138+i,c.sampleRate)!
    for(let j=0;j<grains.length;j++)data[(Math.floor(i*data.length/20)+j)%data.length]+=grains[j]*.32
  }
  const source=c.createBufferSource()
  source.buffer=buffer;source.loop=true;source.connect(input);source.start(t)
  return {stop:()=>{source.stop();source.disconnect()},ended:new Promise<void>(resolve=>source.onended=()=>resolve())}
}
export function effects(scene:Scene,audio:AudioService,id:string,form:Form){
  const tracks=form==='wood'?[-.16,.16]:form==='toboggan'?[-.15,.15]:[0]
  const width={wood:.012,toboggan:.018,carpet:.44,saucer:.36}[form]
  const geometry=new BufferGeometry(),positions=new Float32BufferAttribute(new Float32Array(96*tracks.length*18),3)
  geometry.setAttribute('position',positions)
  const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0x61829e,side:DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
  // Clip the mark at the trailing edge, even when the sled turns or
  // runs backwards. The thin carpet cannot hide a raised decal by depth.
  const centre=new Vector3(),across=new Vector3(),along=new Vector3()
  const [halfWidth,halfLength]={saucer:[.25,.25],wood:[.23,.58],carpet:[.27,.52],toboggan:[.32,.64]}[form]
  mesh.material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{centre:{value:centre},across:{value:across},along:{value:along}})
    shader.vertexShader='varying vec3 mark;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmark=position;')
    shader.fragmentShader='varying vec3 mark; uniform vec3 centre,across,along;\n'+shader.fragmentShader.replace('void main() {',
      'void main() { vec3 d=mark-centre; if(abs(dot(d,across))<1.0 && abs(dot(d,along))<1.0)discard;')
  }
  mesh.frustumCulled=false
  let voice:Handle|undefined,last:Vector3[]|undefined,count=0
  const scrapes=new Set<string>()
  function scrape(key:string,active:boolean){
    if(active){scrapes.add(key);voice?.stop()}
    else scrapes.delete(key)
  }
  function update(f:Frame){
    const [x,y,z]=f.position
    const q=new Quaternion(...f.q)
    centre.set(x,y,z)
    across.set(1/halfWidth,0,0).applyQuaternion(q)
    along.set(0,0,1/halfLength).applyQuaternion(q)
    if(f.gain&&!scrapes.size){
      voice??=audio.register(issuer,id,{kind:'snow-slide',point:{x,y,z},asset:{instrument:noise},gain:0})
      voice.move({x,y,z});voice.setGain(f.gain);voice.start({loop:true})
    }else voice?.stop()
    mesh.material.opacity=.54*f.strength
    if(!f.strength){mesh.removeFromParent();count=0}
    if(!f.snow||!f.support||f.slip<.5){last=undefined;return}
    const edges=tracks.flatMap(dx=>[-1,1].map(sign=>new Vector3(dx+sign*width/2,.002,0).applyQuaternion(q).add(new Vector3(x,y,z))))
    if(last){
      if(last[0].distanceTo(edges[0])<.045)return
      for(let i=0;i<edges.length;i+=2){
        for(const p of [last[i],edges[i],edges[i+1],last[i],edges[i+1],last[i+1]]){
          positions.setXYZ(count++%positions.count,p.x,p.y,p.z)
        }
      }
      positions.needsUpdate=true;geometry.setDrawRange(0,Math.min(count,positions.count))
      if(!mesh.parent)scene.add(mesh)
    }
    last=edges
  }
  return {update,scrape,dispose(){voice?.dispose();mesh.removeFromParent();geometry.dispose();mesh.material.dispose()}}
}

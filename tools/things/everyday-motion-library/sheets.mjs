// Compact technical contact sheets for the complete set. The formal-sized
// two-panel Cycles sequence lives in compare.mjs.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {poses,skin} from './matrix.mjs'
import {checked,read,sha,write} from './manifest.mjs'

const out=resolve(process.argv[2])
if(out.startsWith(process.cwd()+'/'))throw Error('output must be external')
mkdirSync(out)
const root='public/assets/things/everyday-motion-library/typing'
const entries=await checked(read(root+'/manifest.json'),root)
const student=await skin()
const source=await build({stdin:{contents:`
  import * as T from 'three'
  import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
  window.init=async data=>{
    const {scene:model}=await new GLTFLoader().parseAsync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer,'')
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-.68,.68,.68,-.68,.1,12)
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    renderer.setSize(256,256)
    scene.background=new T.Color(.18,.18,.18)
    scene.add(model,new T.HemisphereLight(0xffffff,0xd3d3d3,1.1))
    for(const [x,y,z,w] of [[-3,5,-4,2],[4,3,-2,1],[0,4,3,1.25]]){
      const light=new T.DirectionalLight(0xffffff,w)
      light.position.set(x,y,z);scene.add(light)
    }
    window.sheet=panels=>{
      const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
      canvas.width=13*256;canvas.height=4*256
      c.fillStyle='#1b1c20';c.fillRect(0,0,canvas.width,canvas.height)
      for(const [row,{frames,inverse,label}] of panels.entries()){
        model.traverse(o=>{
          if(o.isSkinnedMesh)o.skeleton.bones.forEach((b,i)=>o.skeleton.boneInverses[i].fromArray(inverse[b.name]))
        })
        for(const [i,{pose}] of frames.entries()){
          for(const [name,m] of Object.entries(pose)){
            const bone=model.getObjectByName(name)
            const local=new T.Matrix4().fromArray(m)
            if(pose[bone.parent.name])local.premultiply(new T.Matrix4().fromArray(pose[bone.parent.name]).invert())
            local.decompose(bone.position,bone.quaternion,bone.scale)
          }
          for(const side of [0,1]){
            camera.position.set(side?5:0,1.29,side?0:-5);camera.lookAt(0,1.29,0)
            renderer.render(scene,camera)
            c.drawImage(renderer.domElement,i*256,(side*2+row)*256)
          }
        }
      }
      return canvas.toDataURL('image/jpeg',.95).split(',')[1]
    }
  }`,resolveDir:process.cwd()},write:false,bundle:true})
const browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--mute-audio','--enable-gpu','--use-angle=metal']})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:source.outputFiles[0].text})
  await page.evaluate(b=>init(b),readFileSync('public/assets/student.glb','base64'))
  const records=[]
  for(const e of entries){
    const inferred=await skin(undefined,e.variant.id.split('-')[1])
    const panels=[inferred,student].map((h,i)=>{
      const {frames,error,angle}=poses(e,h)
      const inverse=Object.fromEntries(Object.entries(h.description.rest).map(([n,m])=>[n,m.map((x,j)=>j>=12&&j<15?-x:x)]))
      return {inverse,frames,label:[e.row.key,i?'student':'inferred', 'v1 seed 37 • 0–0.40 s • 30 Hz • technical only',error.toExponential(2)+' m',angle.toExponential(2)+' rad'].join('   ')}
    })
    const bytes=Buffer.from(await page.evaluate(p=>sheet(p),panels),'base64')
    writeFileSync(out+'/'+e.variant.id+'.jpg',bytes)
    records.push({key:e.row.key,sha256:sha(bytes),panels:panels.map(p=>p.label)})
  }
  write(out+'/review.json',records)
}finally{await browser.close()}

import {readFileSync} from 'node:fs'
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Bindings} from '../../../src/things/character-animation/rig.ts'
import {Station,tracks} from '../../../src/things/gym-equipment/station.ts'
import {mechanism} from '../../../src/things/gym-equipment/mechanism.ts'
async function load(name){
  const b=readFileSync('public/assets/'+name+'.glb')
  return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}
for(const kind of Object.keys(tracks)){
  const s=new Station(kind),model=await load('things/gym-equipment/'+kind),rig=mechanism(model,s)
  const student=await load('student'),group=new Group()
  group.add(student)
  const body=new Bindings().attach('player',1,student,7),actor={body,group,bones:body.bones}
  s.begin('player')
  if(kind==='bike')console.log('Rig dimensions',Object.fromEntries(Object.entries(body.bones).map(([n,b])=>[n,b.getWorldPosition(new Vector3()).toArray().map(v=>Math.round(v*1000))])))
  const worst={},end=s.S+(tracks[kind][7]||1240)+(kind==='treadmill'?900:0)
  for(let t=s.contact;t<=end;t+=10){
    s.advanceTo(t)
    if(kind==='punching-bag'&&t===700)s.punch()
    for(const {patch,mm,angle} of rig.draw(actor,'rack-2-4',()=>true)){
      if(!worst[patch]||mm>worst[patch].mm)worst[patch]={t,mm:Math.round(mm*1000)/1000,angle}
      if(mm>5||angle>.05236||!Number.isFinite(mm))process.exitCode=1
    }
  }
  console.log(kind,JSON.stringify(worst))
}

import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,rmSync,existsSync,copyFileSync,cpSync,truncateSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import {AnimationMixer,AnimationClip,NumberKeyframeTrack,Group,OrthographicCamera,LoopOnce} from 'three'
import {reference,review,render,samples,validateRecord} from './review.mjs'
import {sha} from './measure.mjs'
import {key,bench} from './fixtures.mjs'

export function rotation(){
  const group=new Group(),mixer=new AnimationMixer(group)
  const clip=new AnimationClip('turn',1,[new NumberKeyframeTrack('.rotation[y]',[0,1],[0,Math.PI/2])])
  const action=mixer.clipAction(clip).setLoop(LoopOnce,1)
  action.clampWhenFinished=true
  action.play()
  const cameras=[new OrthographicCamera(),new OrthographicCamera()]
  cameras[0].position.z=5;cameras[1].position.x=5
  for(const c of cameras){c.lookAt(0,0,0);c.updateMatrixWorld()}
  const poses=samples(clip.duration).map(([t,referenceTime])=>{
    mixer.setTime(t)
    return {t,referenceTime,angle:group.rotation.y*180/Math.PI,cameras:cameras.map(c=>c.matrixWorld.toArray())}
  })
  assert.equal(poses.length,31)
  for(const i of [0,15,30])assert(Math.abs(poses[i].angle-i*3)<.00001)
  for(const p of poses)assert.deepEqual(p.cameras,poses[0].cameras)
  return poses
}
async function failures(out,from,record,signal){
  const base=dirname(from),asset=bench(),key=asset.reference
  const path=join(out,'fixture.jpg')
  const photo={...record.photo,path}
  copyFileSync(join(base,'court.jpg'),path)
  const glb={path:join(base,'check/set/yellow-l0.glb'),sha256:record.inputs['check/set/yellow-l0.glb']}
  const fixture={key,glb,photo,pose:'rest',dimensions:asset.levels[0].bounds,variant:'yellow',tint:asset.variants[0].tint,testOnly:true}
  assert.throws(()=>reference([],key),{code:'ENOENT'})
  assert.throws(()=>reference([fixture],key),{code:'ENOENT'})
  const resolved=reference([fixture],key,true)
  assert.equal(resolved.approved,false)
  const bad=readFileSync(path)
  bad[100]^=1
  writeFileSync(path,bad)
  assert.throws(()=>reference([fixture],key,true),/digest/)
  copyFileSync(join(base,'court.jpg'),path)
  assert.throws(()=>reference([{...fixture,withdrawn:true}],key,true),{code:'ENOENT'})
  const corrupt=join(out,'corrupt')
  try{
    mkdirSync(corrupt)
    for(const name of Object.keys(record.inputs)){
      mkdirSync(dirname(join(corrupt,name)),{recursive:true})
      copyFileSync(join(base,name),join(corrupt,name))
    }
    for(const l of record.levels){
      mkdirSync(join(corrupt,l.dir))
      for(const f of Object.keys(l.frames))copyFileSync(join(base,l.dir,f),join(corrupt,l.dir,f))
    }
    const broken=join(corrupt,'record.json')
    copyFileSync(from,broken)
    const last=join(corrupt,record.levels.at(-1).dir,'23.png')
    truncateSync(last,100)
    await assert.rejects(validateRecord(broken))
    assert(!existsSync(join(corrupt,'complete.json')))
  }finally{rmSync(corrupt,{recursive:true,force:true})}
  const worker=new AbortController(),partial=join(out,'interrupted')
  let stopped=-1
  try{
    const config={file:glb.path,out:partial,tint:fixture.tint}
    await assert.rejects(render(config,AbortSignal.any([worker.signal,signal]),i=>{
      if(i===6){stopped=i;worker.abort()}
    }),{name:'AbortError'})
    signal.throwIfAborted()
    assert.equal(stopped,6)
    assert(existsSync(join(partial,'06.png'))&&!existsSync(join(partial,'07.png'))&&!existsSync(join(partial,'complete.json')))
  }finally{rmSync(partial,{recursive:true,force:true})}
  const poses=rotation()
  assert.equal(sha(readFileSync(path)),photo.sha256)
  writeFileSync(join(out,'rejections.json'),JSON.stringify({empty:2,changedPhoto:true,withdrawn:true,truncated:true,stopped,poses,reference:resolved}))
}
export async function compareCourt(out,n,signal,capture){
  const dir=join(out,'review')
  let from=process.env.WALK_COURT_RECORD
  if(!from){
    mkdirSync(dir)
    await review(key,dir,{signal,calibration:true})
    from=join(dir,'complete.json')
  }
  from=resolve(from)
  const record=await validateRecord(from)
  assert(record.calibration&&!record.approved&&record.status==='Calibration only')
  assert.deepEqual(record.levels.map(l=>l.dir),['yellow-l0','yellow-l1','yellow-l2'])
  assert.deepEqual(bench().sockets.map(s=>s.center[0]),[-.6,0,.6])
  for(const l of record.levels){
    assert.equal(Object.keys(l.frames).filter(f=>/^\d\d.png$/.test(f)&&parseInt(f)<24).length,24)
    assert.equal(Object.keys(l.frames).filter(f=>f==='23.png').length,1)
  }
  if(n===5){
    await failures(out,from,record,signal)
    await capture('failure','C');await capture('failure','W')
  }
  const replay=join(out,'replay')
  mkdirSync(replay)
  await review(key,replay,{signal,from})
  assert.deepEqual(await validateRecord(join(replay,'complete.json')),record)
  await capture('after','W')
}

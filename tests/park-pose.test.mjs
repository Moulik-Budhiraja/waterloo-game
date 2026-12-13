import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import test from 'node:test'
import {PerspectiveCamera,Vector3} from 'three'
import {fitPose,project,ray} from '../tools/survey/pose.mjs'
import {lakeCheck} from '../tools/park-lake-survey.mjs'

// Known locations in the view frustum, at different depths and elevations.
// All expected pixel measurements come from a separate projection.
const samples=[[-.73,.19,16],[.47,.82,24],[-.31,-.59,41],[.36,-.54,19],
  [.76,.25,72],[-.03,.11,13],[-.17,.78,57],[.12,-.87,39],
  [.92,.69,24],[-.85,-.81,45],[.41,-.15,64],[-.51,.63,17]]
function rig(width=1400,height=820,pitch=.098,k1=0){
  const fov=53.78,focal=height*.5/Math.tan(fov*Math.PI/360)
  const yaw=-2.771,roll=.319,eye=[1084.625,-1.92,371.902]
  const cam=new PerspectiveCamera(fov,width/height,.1,1000)
  cam.position.fromArray(eye)
  cam.rotation.set(-pitch,yaw,-roll,'YXZ')
  cam.updateMatrixWorld()
  const pixels=samples.map(([a,b,d])=>{
    const q=new Vector3(a*width*d/(2*focal),b*height*d/(2*focal),-d).applyMatrix4(cam.matrixWorld)
    const px=q.clone().project(cam)
    const u=px.x*width*.5,v=-px.y*height*.5,s=1+k1*(u*u+v*v)/(focal*focal)
    return [...q.toArray(),width*.5+u*s,height*.5+v*s]
  })
  return {width,height,focal,yaw,pitch,roll,eye,k1,pixels}
}
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))

test('a four-point pose reproduces independent Three.js views even close to nadir',()=>{
  for(const lens of [rig(),rig(390,844,1.566),rig(1024,1024,-.351)]){
    const {width,height,focal,pixels}=lens
    const points=pixels.slice(0,4),heldOut=pixels.slice(4)
    for(const fixedFocal of [undefined,focal]){
      const pose=fitPose({width,height,points,heldOut,fixedFocal})
      assert.ok(distance(pose.eye,lens.eye)<1e-5)
      assert.ok(Math.abs(focal-pose.focal)<1e-5)
      assert.ok(pose.rms<1e-5&&pose.heldRms<1e-5)
      assert.equal(pose.heldResiduals.length,heldOut.length)
      for(const q of pixels){
        const [u,v,d]=project(pose,q)
        assert.ok(d>0&&Math.hypot(u-q[3],v-q[4])<1e-5)
        const dir=new Vector3().fromArray(q).sub(new Vector3().fromArray(pose.eye)).normalize()
        assert.ok(distance(ray(pose,q.slice(3)),dir.toArray())<1e-7)
      }
    }
  }
})

test('five controls recover radial distortion in both directions',()=>{
  for(const k1 of [-.128,.196]){
    const {width,height,pixels}=rig(1235,781,.87,k1)
    const fit=fitPose({width,height,points:pixels.slice(0,5),heldOut:pixels.slice(5),radial:true})
    assert.ok(Math.abs(fit.k1-k1)<1e-6&&fit.heldRms<1e-5)
    for(const q of pixels){
      const dir=ray(fit,q.slice(3))
      const target=fit.eye.map((x,i)=>x+dir[i])
      assert.ok(distance(project(fit,target).slice(0,2),q.slice(3))<1e-5)
    }
  }
})

test('pixel noise and outlying validation points do not leak into the camera solve',()=>{
  const {width,height,pixels}=rig()
  const points=pixels.slice(0,8).map(([x,y,z,u,v])=>[x,y,z,Math.round(u),Math.round(v)])
  const heldOut=pixels.slice(8)
  const input={width,height,points,heldOut}
  const pose=fitPose(input)
  assert.ok(pose.rms>.03&&pose.rms<.58&&pose.heldRms<1.1)
  heldOut[0][3]+=61.41
  const error=fitPose(input)
  assert.deepEqual(error.residuals,pose.residuals)
  assert.ok(error.heldRms>30)
  assert.ok(Math.abs(error.heldResiduals[0][0]-pose.heldResiduals[0][0]+61.41)<1e-6)
  const result=spawnSync(process.execPath,[fileURLToPath(new URL('../tools/survey/pose.mjs',import.meta.url))],{
    encoding:'utf8',input:JSON.stringify(input)
  })
  assert.equal(result.status,0,result.stderr)
  assert.equal(JSON.parse(result.stdout).heldRms,error.heldRms)
})

test('the fitter reports bad controls and ambiguous lines explicitly',()=>{
  const {width,height,pixels}=rig()
  const survey=points=>({width,height,points})
  assert.throws(()=>fitPose(survey(pixels.slice(0,3))),/at least 4/)
  assert.throws(()=>fitPose({...survey(pixels.slice(0,4)),radial:true}),/at least 5/)
  assert.throws(()=>fitPose(survey([pixels[0],pixels[1],pixels[2],[1,2,3,NaN,5]])),/Survey points/)
  assert.throws(()=>fitPose(survey(pixels.map(([,,,u,v],i)=>[1,i,2,u,v]))),/non-collinear/)
  assert.throws(()=>fitPose({...survey(pixels),fixedFocal:-1}),/fixedFocal/)
  assert.throws(()=>fitPose({...survey(pixels),width:0}),/dimensions/)
})

test('the rebuilt cascade predicts ten withheld parasols in the oblique photograph',()=>{
  const {pose,misses}=lakeCheck()
  assert.equal(pose.residuals.length,22)
  assert.equal(misses.length,10)
  assert.ok(pose.rms<5&&pose.heldRms<7)
  assert.ok(Math.max(...misses)<1.23)
  assert.ok(misses.reduce((a,b)=>a+b,0)/misses.length<.58)
})

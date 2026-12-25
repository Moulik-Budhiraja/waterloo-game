import assert from 'node:assert/strict'
import {venues,interior,where,plan,site} from '../../../tests/world.mjs'
import {rowRoutes,actions} from '../../../tests/activity.mjs'
import {checkNuri} from '../../nuri-photos.mjs'
import {stations,fitSurvey} from '../../../src/things/restaurant-seating/survey.ts'
for(const [id,total,available] of [[39606059,48,41],[39606026,58,46],[39606016,36,28],[0,16,16]]){
  const r=id?interior(venues.find(l=>l.b.id===id),1):undefined
  const points=r?actions(r):[...site.points.cells.values()].flat()
  if(r){
    const seats=rowRoutes(r,points).filter(q=>q.point.seat!==undefined)
    assert.equal(seats.length,available)
    assert.ok(seats.every(q=>q.positions.length))
    console.log(id,seats.length,'reachable',seats.filter(q=>q.via.length).length,'via row')
  }
  const a=stations(points,r)
  if(id===39606016){assert.equal(a.length,total);continue}
  const groups=fitSurvey(id,a)
  const places=groups.flatMap(g=>g.places)
  assert.equal(places.length,total)
  assert.equal(places.filter(p=>!p.occupied).length,available)
  if(id===39606059){
    assert.deepEqual(['pair','booth','shared'].map(k=>groups.filter(g=>g.kind===k).length),[3,7,1])
    assert.equal(groups.reduce((n,g)=>n+g.benches,0),14)
    const {x,z,width,height}=groups[0]
    assert.deepEqual([x,z,width,height],[.491,4.36,4.648,.991])
  }else if(id){
    assert.deepEqual([2,4,6,8].map(n=>groups.filter(g=>g.kind==='grill'&&g.count===n).length),[5,7,1,1])
    assert.equal(groups.find(g=>g.kind==='ledge').count,6)
  }
  const copy=a.filter(p=>p.x!==places[0].x||p.z!==places[0].z)
  assert.equal(copy.length,a.length-1)
  assert.throws(()=>fitSurvey(id,copy),/Missing/)
  assert.deepEqual(fitSurvey(id,a),groups)
}
const {fit,error}=checkNuri(where,plan)
assert.ok(fit.err<5&&fit.held<7.5&&error<7.2)
console.log('Nuri RMS',fit.err,fit.held,error)

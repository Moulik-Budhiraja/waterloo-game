import test from 'node:test'
import assert from 'node:assert/strict'
import {openContact} from './contacts.mjs'
import {shape} from '../placement-data/geometry.mjs'

// December 29 native register responses in game centimetres, OBJECTIDs
// Waterloo 27436 and Kitchener 95928. Each recess touches at one vertex.
const examples=[[27436,[[[511299,-353676],[512008,-354848],[512100,-354793],[512083,-354865],[512008,-354848],[511922,-355218],[511746,-355177],[511549,-356027],[511823,-356090],[511774,-356302],[512083,-356374],[512073,-356415],[512480,-356509],[512486,-356482],[513091,-356623],[513227,-356040],[513386,-356077],[513678,-354818],[513545,-354787],[513628,-354433],[513192,-354332],[513280,-353953],[512359,-353740],[512046,-353224],[511299,-353676]]]],[95928,[[[449854,-130889],[449855,-130887],[449685,-130864],[449610,-131253],[450521,-131395],[450585,-131002],[451301,-131113],[451351,-130790],[451579,-130825],[451650,-130369],[451437,-130336],[451489,-129999],[451467,-129995],[451064,-129933],[451069,-129901],[450946,-129882],[450310,-129784],[450306,-129808],[450279,-129984],[450210,-129973],[450001,-129941],[449855,-130887],[449869,-130891],[449854,-130889]]]]]
const area=r=>Math.abs(r.slice(1).reduce((s,[x,y],i)=>s+x*r[i][1]-y*r[i][0],0))/2
for(const [oid,rings] of examples)test('pin contact correction to outline '+oid,()=>{
 const original=structuredClone(rings)
 const raw={type:'Polygon',coordinates:rings.map(r=>r.map(p=>p.map(n=>n/100)))}
 assert.throws(()=>shape(raw,'game',null,raw.coordinates[0][0]),/ring crossing/)
 const {geometry,dx,dz}=openContact(oid,rings)
 assert.equal(Math.hypot(dx,dz),1)
 assert.equal(area(rings[0])-area(geometry.coordinates[0]),oid===27436?80.5:12.5)
 assert.deepEqual(rings,original)
 const changed=structuredClone(rings)
 changed[0][3][0]++
 assert.equal(openContact(oid,changed),undefined)
})

import {overlap} from './reconcile.mjs'
import {square} from './survey.mjs'
test('shared area includes all municipal components without filling the gap',()=>{
 const pair={type:'MultiPolygon',coordinates:[square(0,0).coordinates,square(20,0).coordinates]}
 assert.deepEqual(overlap(pair,square(0,0)),[.5,1])
 assert.deepEqual(overlap(square(10,0),pair),[0,0])
})

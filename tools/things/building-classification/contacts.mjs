// These outlines trace a triangular recess back to the exact same native
// vertex. Preserve the recess with a one-centimetre opening at that contact.
// Pin the decision to the original coordinates so edits force fresh review.
import {hash} from '../placement-data/records.mjs'
import {shape} from '../placement-data/geometry.mjs'
const decisions={
 27436:['9c43d0c1880f8b85dc7fb8393959ef42ef220b9c2deda9ffdf0b04dee937fb38',4,0,-1],
 95928:['738f5e763ac19deac057f0f12f1856e7b462a98ebe9289990e86b9f386713d5f',1,-1,0]
}
export function openContact(oid,rings){
 const rule=decisions[oid]
 if(!rule||hash(JSON.stringify(rings))!==rule[0])return
 const [,vertex,dx,dz]=rule
 const fit=structuredClone(rings)
 fit[0][vertex][0]+=dx
 fit[0][vertex][1]+=dz
 const geometry={type:'Polygon',coordinates:fit.map(r=>r.map(p=>p.map(n=>n/100)))}
 return {geometry:shape(geometry,'game',null,geometry.coordinates[0][0]).geometry,
  repair:'Interpreted 1 cm opening at self-contact',vertex,dx,dz}
}

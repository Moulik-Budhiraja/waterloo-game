// Bound the largest QA carrier, the live bench and their standing areas in E5.
import assert from 'node:assert/strict'
import {floor} from '../../../../tests/routes.mjs'
import {where} from '../../../../tests/world.mjs'
const room=floor(where('E5'),1)
for(const [name,z,width,depth] of [
 ['bench',61.8,1.80,.80],['south-stance',60.6,.90,1.10],
 ['carrier',50.825,2.10,1.75],['north-stance',52.5,.90,1.10]
]){
 const x=-20.759
 assert.equal(room.at(...room.world(x,z)),'Sedra Student Design Centre')
 assert.ok(room.fits(x,z,width,depth,0,0),name)
 // 36 mm discs cover each 50 mm square corner to centre (35.36 mm).
 const cols=Math.round(width*20),rows=Math.round(depth*20)
 for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
  const [a,b]=room.world(x-width/2+i/20,z-depth/2+j/20)
  assert.equal(room.barriers.blocked(a,room.y,b,.036,2.10),false,name+' '+i+','+j)
 }
 console.log(name,room.world(x,z),(cols+1)*(rows+1),'clear samples')
}

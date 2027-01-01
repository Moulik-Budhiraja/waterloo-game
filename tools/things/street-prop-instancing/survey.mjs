// The fixtures each pose should load, worked out from the survey alone.
import {readFileSync} from 'node:fs'
import {Ground} from '../../../src/height.ts'
import {universityDrain} from '../../../src/streets-data.ts'
import {key as square,select} from '../../../src/things/world-streaming/index.ts'
import {families} from '../../../src/things/street-prop-instancing/families.ts'
import {poses} from '../../../src/things/street-prop-instancing/fixtures.ts'
import {adopted} from './rows.mjs'

export const campus=JSON.parse(readFileSync('public/assets/campus.json'))
const bytes=p=>{const b=readFileSync(p);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
export const ground=new Ground(bytes('public/assets/ground.bin'),bytes('public/assets/cover.bin'))
const {posts}=campus.streetPlan
// Row 873 stands inside a building. Every other row is in the game.
export const source=universityDrain(posts).map((post,i)=>({id:i<posts.length?'posts:'+i:'university-west-drain',post}))
  .filter(({id,post})=>adopted(post)&&id!=='posts:873')
  .map(r=>({...r,family:r.post[3]==='drain'&&r.post[4]==='double'?'drain-double':r.post[3]}))
const triangles={hydrant:396,drain:26,'drain-double':46}
export const idOf=key=>JSON.parse(key)[2]
export function expected(pose){
  const [x,z]=poses[pose].go,keys=select(x,z).filter(k=>campus.tiles.includes(k)),home=({post})=>square(post[0],post[1])
  const rows=source.filter(r=>keys.includes(home(r))),count=list=>families.map(f=>list.filter(r=>r.family===f.id).length)
  return {keys,ids:rows.map(r=>r.id).sort(),window:count(rows),home:count(rows.filter(r=>home(r)===square(x,z))),
    triangles:rows.reduce((n,r)=>n+triangles[r.family],0)}
}

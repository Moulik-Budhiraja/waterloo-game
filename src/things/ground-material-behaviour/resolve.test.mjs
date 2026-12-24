import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {data,ground,phys} from '../../../tests/world.mjs'
import {Terrain} from '../../terrain.ts'
import {Surfaces} from '../ground-surfaces/index.ts'
import {Atlas} from '../ground-surfaces/atlas.ts'
import {parkFloor} from '../../park-plan.ts'
import {createResolver} from './resolve.ts'
import {kinds,fromTag,fromCode} from './kinds.ts'

const ring=(x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]
function fixture(weather){
 const faces={},campus={
  streets:[{p:[[0,0],[10,0]],w:2,type:'foot',surface:'gravel'},{p:[[0,20],[10,20]],w:2,type:'foot',surface:'metal',bridge:true}],
  areas:[{p:ring(50,50,10),type:'parking',surface:'asphalt'},{p:ring(80,50,10),type:'pitch',surface:'sand'},
   {p:ring(110,50,10),type:'garden',surface:''},{p:ring(80,50,40),type:'pitch',surface:'grass'}],
  streetPlan:{patches:[{p:ring(5,5,1),surface:'paved'}]}}
 let deck=null,surface=()=>3
 const reports=[]
 const face=(part,code,y=0,more={})=>({part,code,y,level:'ground',revision:1,...more})
 const index={revision:1,groundAt:(x,z)=>faces[x+','+z]??null,deck:()=>deck,
  contactAt(x,z,y){const f=deck&&Math.abs(deck.y-y)<.001?deck:faces[x+','+z];return f&&Math.abs(f.y-y)<.001?f:null}}
 const r=createResolver({index,surface:(x,z)=>surface(x,z),floor:()=>0,data:()=>campus,weather,report:m=>reports.push(m)})
 return {r,face,index,campus,reports,put:(x,z,...f)=>{faces[x+','+z]=face(...f)},deck:d=>{deck=d},surface:f=>{surface=f}}
}
const brief=f=>[f.kind,f.source]
const named=({kind,source,part,revision,ready})=>({kind,source,part,revision,ready})

test('tags count only where they agree with the painted ground',()=>{
 for(const [tag,code,kind] of [['asphalt',3,'asphalt'],['asphalt',4,'asphalt'],['asphalt',7,'asphalt'],['parking',5,'asphalt'],
  ['concrete:plates',3,'concrete'],['concrete',5],['paving_stones',4,'pavers'],['sett',4,'pavers'],['paving_stones',5],
  ['paved',4],['paved',5],['gravel',2,'gravel'],['pebblestone',5,'gravel'],['gravel',3,'gravel'],['compacted',5,'stoneDust'],
  ['fine_gravel',3,'stoneDust'],['dirt',2,'dirt'],['unpaved',3],['ground',4],['mud',3],['mud',5],['mud',2,'mud'],['grass',1,'grass'],
  ['grass',5],['grass',4],['sand',2,'sand'],['sand',7,'sand'],['sand',3],['wood',3,'wood'],['wood',7,'wood'],['boardwalk',undefined,'wood'],
  ['metal',4,'pavers'],['metal',5,'steel'],['metal',undefined,'steel'],['artificial_turf',7,'turf'],['garden',2,'dirt'],
  ['asphalt',2],['concrete',1],['toString',3],['',1],[undefined,5]])
  assert.equal(fromTag(tag,code),kind,tag+' on '+code)
 assert.deepEqual([0,1,2,3,4,5,6,7,8,99].map(n=>fromCode(n)),['concrete','grass','litter','concrete','pavers','asphalt','bed','grass','tile','concrete'])
 assert.equal(kinds.length,18)
})
test('the first rule that answers wins',()=>{
 const f=fixture(),{r}=f
 f.put(5,0,'line-0',5)
 const c={x:5,y:0,z:0}
 assert.deepEqual(named(r.at(c)),{kind:'gravel',source:'row',part:'line-0',revision:1,ready:true})
 assert.ok(Object.isFrozen(r.at(c)))
 assert.deepEqual(brief(r.at({...c,material:'wood'})),['wood','face'])
 assert.deepEqual(brief(r.at({...c,material:'rubber'})),['gravel','row'])
 assert.deepEqual(brief(r.at({...c,room:{l:{b:{ref:'LIB'}}}})),['carpet','room'])
 assert.deepEqual(brief(r.at({...c,room:{l:{b:{ref:'DC'}}}})),['tile','room'])
 assert.deepEqual(brief(r.at({...c,room:{l:{b:{}}},material:'wood'})),['wood','face'])
 const drop=r.refine('b-item',1,()=>({kind:'dirt'}))
 r.refine('a-item',1,()=>({kind:'mud'}))
 r.refine('c-item',2,()=>undefined)
 assert.throws(()=>r.refine('c-item',2,()=>undefined))
 assert.deepEqual(brief(r.at({...c,room:{l:{b:{}}}})),['mud','refined'])
 r.refine('d-item',3,()=>{throw Error('broken')})
 assert.equal(r.at(c).kind,'mud');assert.equal(r.at(c).kind,'mud')
 assert.deepEqual(f.reports,['Removed ground reader d-item'])
 r.force('ice');assert.deepEqual(brief(r.at(c)),['ice','forced'])
 r.force();drop();r.stop()
 assert.deepEqual(brief(r.at(c)),['gravel','row'])
})
test('survey parts, gardens and untagged rows fall through in order',()=>{
 const f=fixture(),{r}=f
 f.put(80,50,'survey-1',2);assert.deepEqual(brief(r.at({x:80,y:0,z:50})),['sand','area'])
 f.put(50,50,'survey-2',3);assert.deepEqual(brief(r.at({x:50,y:0,z:50})),['concrete','code'])
 f.put(51,50,'survey-2',1);assert.deepEqual(brief(r.at({x:51,y:0,z:50})),['grass','code'],'a lawn island in a car park')
 f.put(110,50,'survey-3',2);assert.deepEqual(brief(r.at({x:110,y:0,z:50})),['grass','area'])
 f.put(130,130,'survey-3',2);assert.deepEqual(brief(r.at({x:130,y:0,z:130})),['litter','code'])
 f.put(5,5,'patch-0',4);assert.deepEqual(brief(r.at({x:5,y:0,z:5})),['pavers','code'])
 f.put(114,44,'area-2',2);assert.deepEqual(brief(r.at({x:114,y:0,z:44})),['dirt','code'])
})
test('bridges, decks and lost contacts never report the ground below',()=>{
 const f=fixture(),{r}=f
 assert.deepEqual(named(r.at({x:5,y:0,z:20.9})),{kind:'steel',source:'bridge',part:null,revision:1,ready:true})
 assert.equal(r.at({x:5,y:0,z:21.1}).source,'code')
 f.put(5,20,'lawn',1);assert.equal(r.at({x:5,y:0,z:20}).kind,'steel')
 f.put(5,20,'lawn',1,-2);assert.equal(r.at({x:5,y:-2,z:20}).kind,'grass','the bank under the deck')
 f.put(30,30,'line-0',2,-1)
 f.deck(f.face('deck-0',3,0,{level:'deck-0',material:'wood'}))
 assert.deepEqual(brief(r.at({x:30,y:0,z:30})),['wood','face'])
 assert.deepEqual(brief(r.at({x:30,y:.1,z:30})),['wood','face'])
 assert.deepEqual(brief(r.at({x:30,y:-1,z:30})),['gravel','row'])
 f.deck(null)
 // Between two planks the deck answer stands, but not for another material.
 const walker={},over=(x,time)=>r.at({x,y:0,z:20,body:walker,time,moving:true})
 for(const [material,source] of [['steel','face'],['wood','bridge']]){
  f.deck(f.face('deck-0',3,0,{material}));assert.equal(over(7,2).source,'face')
  f.deck(null);assert.deepEqual(brief(over(7.1,2.05)),['steel',source])
  r.stop()
 }
 const body={}
 f.put(1,0,'line-0',5);f.surface(()=>6)
 assert.equal(r.at({x:1,y:0,z:0,body,time:1,moving:true}).kind,'gravel')
 assert.equal(r.at({x:2,y:0,z:0,body,time:1.09,moving:true}).kind,'gravel','held')
 assert.equal(r.at({x:2,y:0,z:0,body,time:1.11,moving:true}).kind,'bed','no longer held')
 f.put(1,0,'line-0',5,.131)
 assert.deepEqual(brief(r.at({x:1,y:0,z:0})),['gravel','row'],'a floor just off the drawn face')
})
test('a missing page or bad point answers concrete without throwing',()=>{
 const f=fixture(),{r}=f
 f.surface(()=>{throw Error('Missing cover query')})
 for(const c of [{x:300,y:0,z:300},{x:300,z:300},{x:NaN,z:0},{x:99999}])
  assert.deepEqual(named(r.at(c)),{kind:'concrete',source:'code',part:null,revision:1,ready:false})
 assert.deepEqual([r.at({x:80,y:0,z:50}).kind,r.at({x:80,y:0,z:50}).ready],['sand',false])
})
test('weather is read where the foot really is, and its failure means dry',()=>{
 const asked=[],rain={wetness:1,snowDepthM:.05,ice:0}
 let answer=()=>rain
 const f=fixture(p=>{asked.push(p);return answer(p)}),{r}=f
 const at=c=>[r.at(c),asked.at(-1)]
 f.put(5,0,'line-0',5,0,{normal:{x:0,y:1,z:0}})
 let [feel,p]=at({x:5,y:0,z:0})
 assert.deepEqual([feel.wetness,feel.cover,feel.slush,feel.tyre,feel.ready],[1,1,1,.38,true])
 assert.ok(Object.isFrozen(feel)&&Object.isFrozen(feel.throws))
 assert.deepEqual([p.level,p.part,p.code],['ground','line-0',5])
 ;[,p]=at({x:5,z:0});assert.equal(p.y,0,'height filled in from the face')
 ;[,p]=at({x:5,y:0,z:20});assert.deepEqual([p.level,p.part],['bridge',undefined])
 f.put(30,30,'line-0',2,-4)
 ;[,p]=at({x:30,y:0,z:30});assert.deepEqual([p.level,p.part],['raised',undefined])
 f.deck(f.face('deck-0',3,0,{level:'deck-0',material:'wood'}))
 ;[,p]=at({x:30,y:0,z:30});assert.deepEqual([p.level,p.part],['deck-0','deck-0'])
 f.deck(null)
 const room={l:{b:{ref:'DC'}}}
 ;[,p]=at({x:5,y:0,z:0,room});assert.deepEqual([p.level,p.room],['room',room])
 // Open water is wet ground with no snow on it. Ice closes it over.
 f.surface(()=>6)
 ;[feel]=at({x:200,y:0,z:200});assert.deepEqual([feel.kind,feel.wetness,feel.cover],['bed',1,0])
 answer=()=>({wetness:0,snowDepthM:.05,ice:0});assert.deepEqual([r.at({x:200,y:0,z:200}).wetness,r.at({x:200,y:0,z:200}).cover],[1,0])
 answer=()=>({wetness:0,snowDepthM:.05,ice:1});assert.deepEqual([r.at({x:200,y:0,z:200}).wetness,r.at({x:200,y:0,z:200}).cover],[0,1])
 for(const bad of [()=>null,()=>({wetness:NaN,snowDepthM:0,ice:0}),()=>{throw Error('gone')}]){
  answer=bad;feel=r.at({x:5,y:0,z:0})
  assert.deepEqual([feel.kind,feel.tyre,feel.wetness,feel.ready],['gravel',.65,0,false])
 }
 r.at({x:5,y:0,z:0});assert.deepEqual(f.reports,['No weather at the ground'],'said once')
 answer=()=>rain;assert.equal(r.at({x:5,y:0,z:0}).ready,true)
 const n=asked.length;r.at({x:NaN,z:0});assert.equal(asked.length,n)
})
test('an item may replace the softness or drag and leave the kind to the map',()=>{
 const f=fixture(()=>({wetness:0,snowDepthM:0,ice:0})),{r}=f,c={x:5,y:0,z:0}
 f.put(5,0,'line-0',5)
 const off=r.refine('wetland-ground',5,()=>({drag:.3,soft:.4}))
 r.refine('lower',1,()=>({kind:'mud',soft:.9}))
 let feel=r.at(c)
 assert.deepEqual([feel.kind,feel.source,feel.drag,feel.soft],['gravel','row',.3,.4],'one row wins whole')
 r.force('sand');feel=r.at(c);assert.deepEqual([feel.kind,feel.drag,feel.soft],['sand',.138,0]);r.force()
 off();feel=r.at(c)
 assert.deepEqual([feel.kind,feel.source,feel.soft,feel.part],['mud','refined',.9,'line-0'])
 r.stop()
 // Unusable values, a late answer and nothing at all count as no answer.
 for(const [i,v] of [{soft:2},{drag:-1},{drag:NaN},{kind:'lava'},{soft:'1'},Promise.resolve({kind:'mud'}),null,{}].entries())r.refine('bad-'+i,9-i,()=>v)
 feel=r.at(c);assert.deepEqual([feel.kind,feel.source,feel.drag,feel.soft],['gravel','row',.018,0])
 assert.deepEqual(f.reports,[])
 r.refine('wet',0,()=>({kind:'mud',soft:1,drag:0}));feel=r.at(c)
 assert.deepEqual([feel.kind,feel.tyre,feel.foot,feel.drag,feel.cap],['mud',.35,.3,0,5.8-1.6])
})
test('the compiled map gives the named places their real ground',t=>{
 const index=ground.surfaces=new Surfaces(data,ground),terrain=new Terrain(data,ground,{}),meshes=new Map()
 t.after(()=>{for(const g of meshes.values())g.dispose();ground.surfaces=undefined})
 const base=new URL('../../../public/assets/things/ground-surfaces/',import.meta.url)
 const manifest=JSON.parse(readFileSync(new URL('manifest.json',base)))
 const load=(x,z)=>{
  const i=Math.floor(x/256),j=Math.floor(z/256),key=i+'_'+j
  if(meshes.has(key))return
  const b=readFileSync(new URL(key+'.bin',base))
  index.pages.set(key,new Atlas(key,b.buffer.slice(b.byteOffset,b.byteOffset+b.length),manifest.splits?.[key]))
  meshes.set(key,terrain.shape(i*256,j*256))
 }
 const r=createResolver({index,surface:(x,z)=>ground.surface(x,z),data:()=>data,floor:(x,z,y)=>parkFloor(x,z,phys.plan.floor(x,z),y)})
 for(const [x,z,kind,source,part] of [[-20,-952,'asphalt','row','area-301'],[244,-482,'gravel','row','area-176'],
  [-706,-525.5,'sand','area','survey-10719'],[-718,-540,'sand','area','survey-10719'],[1006.8,473.7,'wood','face','deck-0'],
  [391,355.9,'dirt','row','line-2433'],[21,-21,'pavers','row','line-1154'],[375.8,379.5,'steel','bridge',null],
  [588.2,172.3,'grass','code','survey-10502'],[-100,-344,'asphalt','code','line-3854'],
  [165.0124,-371.311,'pavers','row','line-2296'],[-625,-479,'turf','row','area-159']]){
  load(x,z)
  const {kind:k,source:s,part:p,ready}=r.at({x,y:phys.height(x,z),z})
  assert.deepEqual([k,s,p,ready],[kind,source,part,true],String([x,z]))
  assert.deepEqual([r.at({x,z}).kind,r.at({x,z}).source],[kind,source],'without a height '+[x,z])
 }
 const parts={}
 for(let i=0;i<17;i++)for(let j=0;j<17;j++){
  const f=r.at({x:236+i,z:-490+j})
  assert.equal(f.kind,'gravel');parts[f.part]=(parts[f.part]??0)+1
 }
 assert.deepEqual(parts,{'area-176':146,'line-1049':143})
 assert.equal(r.at({x:99999,y:0,z:0}).kind,'concrete')
})

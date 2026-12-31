import test from 'node:test'
import assert from 'node:assert/strict'
import {Bounds} from '../src/physics.ts'
import {Optics} from '../src/things/night-light-rendering/occlusion.ts'
import {source} from '../src/things/night-light-rendering/photometry.ts'
import {pack,coarse} from '../src/things/night-light-rendering/field.ts'
import {directions} from '../src/things/night-light-rendering/rays.ts'
import {refine} from '../src/things/night-light-rendering/cells.ts'

test('neighbouring lamps share grid candidates but keep individual wall distances and page revisions',()=>{
 const physics={walls:new Bounds(),outdoor:new Bounds(),headers:new Bounds()},optics=new Optics()
 physics.walls.line([6,-60],[6,60],.1,0,10)
 const fixture=x=>source('room',{position:{x,y:2,z:0},world:'waterloo',level:1,id:'item/'+x,key:'room/'+x,
  kind:'point',candela:12,rangeM:3,kelvin:3000,evidence:{position:'test'}},1)
 const list=[2.5,3.2,4.5,6,9.4,-10].map(fixture)
 const count=(lamps)=>pack(lamps,physics,undefined,optics)
 const one=list.map(s=>count([s]).links)
 assert.deepEqual(one,[0,1,1,0,0,0])
 const together=count(list)
 assert.equal(together.barriers,1)
 assert.deepEqual(list.map((_,i)=>together.data[i*16+14]),one)
 physics.walls.grid.cells.clear()
 assert.equal(count(list).links,0)
})

test('direction list packing preserves the order of overlapping and negative references, even at capacity',()=>{
 const p={x:0,y:1,z:0}
 const barriers=new Map(),refs=[]
 for(let i=0;i<14;i++){
  barriers.set({a:[1,-1],b:[1,1],base:0,top:2,r:.02},i)
  refs.push(i%2?i:~i)
 }
 const samples=[{p,start:0,count:14},{p,start:0,count:12}]
 const build=(n,reserve)=>directions(samples,barriers,refs,300,10,n,undefined,reserve)
 const all=build(100000)
 assert.equal(all.offsets.size,2)
 const first=all.offsets.get(0)-10
 const offset=all.data[first+2*8+4]-10
 assert.equal(all.data[offset],14)
 assert.deepEqual(Array.from(all.data.subarray(offset+1,offset+15)),refs.map((r,i)=>(r<0?-1:1)*(300+2*i)))
 assert.deepEqual(build(10+all.data.length),all)
 const short=build(10+all.data.length-1)
 assert.equal(short.offsets.size,1)
 assert.deepEqual(short.data,all.data.subarray(0,short.data.length))
 assert.equal(build(10+129).data.length,0)
 // A prior survey can reserve scratch space, never extra texture rows.
 const warm=build(100000,8192)
 assert.deepEqual(warm,all)
 assert.equal(warm.data.buffer.byteLength,8192*4)
 const clipped=build(10+all.data.length-1,8192)
 assert.deepEqual(clipped,short)
 assert.ok(clipped.data.buffer.byteLength<all.data.byteLength)
})

test('dense pages fall back intact at a full index and keep the day list in original order',()=>{
 const samples=Array.from({length:24},(_,i)=>({p:{x:5,y:1,z:5},s:{gate:i%3?'owner':'automatic',rangeM:4,effectiveCandela:1}}))
 const list=samples.map((_,i)=>4*i),bins=new Map([[0,list]])
 const build=(n,reserve)=>refine(bins,samples,0,0,1,10,100,n,undefined,reserve)
 const all=build(10000)
 assert.equal(all.cells.size,1)
 const row=4*(1+(-all.extra[0]*4+2)*4+2)
 const [full,n,day,m]=all.extra.slice(row,row+4)
 const values=(at,k)=>Array.from(all.extra.slice((at-100)*4,(at-100)*4+k))
 assert.deepEqual(values(full,n),list)
 assert.deepEqual(values(day,m),list.filter((_,i)=>i%3))
 assert.deepEqual(build(100+all.extra.length/4),all)
 assert.equal(build(99+all.extra.length/4).cells.size,0)
 const warm=build(10000,8192)
 assert.deepEqual(warm,all)
 assert.equal(warm.extra.buffer.byteLength,8192*4)
 const clipped=build(100+all.extra.length/4,8192)
 assert.deepEqual(clipped,all)
 assert.equal(clipped.extra.buffer.byteLength,all.extra.byteLength)
 assert.equal(build(99+all.extra.length/4,8192).cells.size,0)
})

test('shared ray lists verify every signed barrier before using a previous address',()=>{
 const p={x:0,y:1,z:0},barriers=new Map(),refs=[]
 for(let i=0;i<12;i++){
  barriers.set({a:[1,-1],b:[1,1],base:0,top:2,r:.02},i)
  refs.push(i)
 }
 // The last address, ±8192, lands in the same slot with either sign.
 // A negative address tests an entire floor.
 const samples=[0,0,12].map(start=>({p,start,count:12}))
 const {data,offsets}=directions(samples,barriers,[...refs,...refs.slice(0,-1),~11],8170,10000,20000)
 const address=i=>data[offsets.get(i)-10000+4]-10000
 const row=i=>Array.from(data.subarray(address(i)+1,address(i)+1+data[address(i)]))
 assert.equal(offsets.size,3)
 assert.equal(address(0),address(1))
 assert.notEqual(address(0),address(2))
 const positive=refs.map(i=>8170+2*i)
 assert.deepEqual(row(0),positive)
 assert.deepEqual(row(2),[...positive.slice(0,-1),-positive.at(-1)])
})

test('a directional row preserves repeats and signed wall indices across every 32-bit boundary',()=>{
 const p={x:0,y:1,z:0},walls=new Map()
 for(let i=0;i<70;i++)walls.set({a:[1,-1],b:[1,1],base:0,top:2,r:.02},i)
 for(const count of [31,32,33,64,65,1024]){
  const refs=Array.from({length:count},(_,i)=>i%3?i%70:~(i%70))
  const expected=refs.map(v=>v<0?-(70+2*~v):70+2*v)
  const {data,offsets}=directions([{p,start:0,count}],walls,refs,70,256,100000)
  const k=offsets.get(0)-256
  for(const j of [4,12,20,28]){
   const at=data[k+j]-256
   assert.equal(data[at],count)
   assert.deepEqual(Array.from(data.subarray(at+1,at+count+1)),expected)
  }
 }
})

test('dense lamp columns keep the exact vertical range and daylight order on both sides of zero',()=>{
 const start=700,cell=10,pad=.005+257*cell*1e-6
 const samples=Array.from({length:80},(_,i)=>({
  p:{x:i*3%14-2,y:i*11%51-25,z:i*7%13-1},
  s:{rangeM:3+i%9,gate:i%3?'owner':'automatic',effectiveCandela:i%4}
 }))
 const list=samples.map((_,i)=>4*i).reverse()
 const {extra,cells}=refine(new Map([[0,list]]),samples,0,0,1,cell,start,50000)
 assert.equal(cells.get(0),start)
 const [bottom,height,across]=extra,stride=cell/across
 for(let y=bottom;y<bottom+height;y++)for(let z=0;z<across;z++)for(let x=0;x<across;x++){
  const row=4*(1+((y-bottom)*across+z)*across+x)
  const expected=list.filter(k=>{
   const {s,p}=samples[k/4],r=Math.max(5,s.rangeM)+pad
   const d=(i,w,u)=>Math.max(0,i*w-u,u-(i+1)*w)
   return d(x,stride,p.x)**2<=r*r-d(y,4,p.y)**2-d(z,stride,p.z)**2
  })
  const read=j=>Array.from(extra.subarray((extra[j]-start)*4,(extra[j]-start)*4+extra[j+1]))
  assert.deepEqual(read(row),expected)
  assert.deepEqual(read(row+2),expected.filter(k=>{
   const {s}=samples[k/4]
   return s.gate==='owner'&&s.effectiveCandela>0
  }))
 }
})

test('static cells keep the first encounter, padding and signed wall links when a survey grows',()=>{
 const physics={walls:new Bounds(),outdoor:new Bounds(),headers:new Bounds()},optics=new Optics()
 for(let i=0;i<13;i++)physics.walls.line([.25+i/10,-1],[.25+i/10,1],.02,0,3)
 const slab=[[[-5,-5],[5,-5],[5,5],[-5,5]]]
 optics.slabs.addBox({slab,a:[-5,-5],b:[5,5],base:1,top:1,r:0,camera:false},[-5,-5,5,5])
 const centres=[20,...Array(17).fill(0),10,40]
 const lamps=centres.map((x,i)=>source('test',{id:String(i),key:String(i),world:'waterloo',level:0,
   position:{x,y:2,z:0},kind:'point',gate:i===1?'owner':'automatic',candela:80,rangeM:3,
   kelvin:3000,evidence:{position:'survey'}},1))
 const field=pack(lamps,physics,undefined,optics)
 const {data,headers,grid}=field
 assert.deepEqual(grid,[-3,-3,5,1])
 assert.equal(field.links,17*14)
 let address=headers+5
 for(const key of [2,0,1,4]){
   const list=centres.flatMap((x,i)=>x===key*10?[4*i]:[])
   const h=4*(headers+key)
   assert.equal(data[h],address)
   assert.equal(data[h+1],list.length)
   assert.equal(data[h+2]>0,key===0)
   assert.equal(data[h+3],Number(key===0))
   while(list.length%4)list.push(0)
   assert.deepEqual(Array.from(data.subarray(4*address,4*address+list.length)),list)
   address+=list.length/4
 }
 coarse(field)
 for(let i=1;i<=17;i++){
   const start=Math.abs(data[i*16+13])
   assert.equal(data[i*16+14],14)
   assert.equal(Math.trunc(data[start]),-address)
   for(let j=1;j<=13;j++)assert.equal(Math.trunc(data[start+j]),address+2*j)
 }
})

test('daylight reuses a consecutive run without losing any channel at the end of the texture',()=>{
 const list=Array.from({length:23},(_,i)=>4*i),bins=new Map([[0,list]])
 const limit=16384*256
 for(const separate of [false,true]){
   const lit=i=>separate?i%2===1:i>=3&&i<14
   const samples=list.map((_,i)=>({p:{x:5,y:1,z:5},
     s:{rangeM:6,effectiveCandela:1,gate:lit(i)?'owner':'automatic'}}))
   const values=list.filter((_,i)=>lit(i))
   const build=start=>refine(bins,samples,0,0,1,10,start,limit)
   const start=limit-build(100).extra.length/4
   const {extra,cells}=build(start)
   assert.equal(cells.get(0),start)
   assert.equal(extra.length,4*(limit-start))
   assert.equal(build(start+1).cells.size,0)
   const channels=new Set()
   let tail=4*(1+extra[1]*extra[2]**2)
   for(let row=4;row<4*(1+extra[1]*extra[2]**2);row+=4){
     if(!extra[row+1])continue
     const [full,n,day,d]=extra.subarray(row,row+4)
     const offset=address=>Math.fround(address*4)-start*4
     assert.equal(offset(full),tail)
     assert.equal(offset(day),tail+(separate?n:3))
     assert.deepEqual(Array.from(extra.subarray(tail,tail+n)),list)
     assert.deepEqual(Array.from(extra.subarray(offset(day),offset(day)+d)),values)
     channels.add(offset(day)%4)
     tail+=n+(separate?d:0)
   }
   assert.equal(Math.ceil(tail/4)*4,extra.length)
   if(!separate)assert.equal(channels.size,4)
 }
})

test('a crowded day tile can use finer cells away from the player',()=>{
 const samples=Array.from({length:340},(_,i)=>({p:{x:i%15,y:2,z:i*11%17},
   s:{rangeM:6,effectiveCandela:1,gate:'owner'}}))
 const list=samples.map((_,i)=>i*4),start=15000
 const build=x=>refine(new Map([[0,list]]),samples,0,0,1,17,start,start+65536,{x,z:8})
 const {extra}=build(65)
 assert.equal(extra[2],4)
 assert.equal(build(100).extra[2],2)
 const row=4*(1+((0-extra[0])*4+1)*4+2)
 const at=(extra[row+2]-start)*4
 const inside=k=>Math.hypot(samples[k/4].p.x-9,samples[k/4].p.z-5)<6
 assert.deepEqual(Array.from(extra.subarray(at,at+extra[row+3])).filter(inside),list.filter(inside))
})

test('short window rows index the lit side without dropping repeated panes or floor references',()=>{
 const base=300,walls=64,p={x:0,y:1,z:0}
 const panes=new Map()
 for(let i=0;i<6;i++){
  const x=i%2?-2:2
  panes.set({a:[x,-.5],b:[x,.5],base:0,top:3,r:.05},i)
 }
 panes.set({a:[-4,-4],b:[4,4],base:2,top:2,slab:[],r:0},6)
 const refs=[0,1,2,3,~6,0,4,5,2,4,3]
 const samples=[7,8,9,10,11].map(count=>({p,start:0,count}))
 const {data,offsets}=directions(samples,panes,refs,walls,base,base+8192)
 assert.deepEqual([...offsets.keys()],[1,2,3,4])
 for(const [i,offset] of offsets){
  const read=row=>{
   const start=data[offset-base+row]-base
   assert.ok(start>=0)
   return [...data.subarray(start+1,start+1+data[start])]
  }
  assert.equal(data[offset-base-1],samples[i].count)
  const east=read(2*8+4),west=read((4+2)*8+4)
  const all=refs.slice(0,samples[i].count)
  assert.deepEqual(east.filter(k=>k>0),all.filter(r=>r>=0&&r%2===0).map(r=>walls+2*r))
  assert.deepEqual(west.filter(k=>k>0),all.filter(r=>r>0&&r%2===1).map(r=>walls+2*r))
  assert.ok(read(2*8+7).includes(-(walls+12)))
 }
 assert.equal(directions(samples,panes,refs,walls,base,base+128).offsets.size,0)
})

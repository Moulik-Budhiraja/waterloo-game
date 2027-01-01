import test from 'node:test'
import assert from 'node:assert/strict'
import {around,clearOf,frame,misses,project,field,room} from './frame.ts'
import {at,corners} from './patch.ts'
import {Views} from '../third-person-camera/views.ts'
import {createResolver} from '../interaction-arbitration/index.ts'
import {createActivity} from '../player-activity-state/index.ts'

const close=(a,b,e=1e-9)=>assert(Math.abs(a-b)<=e,a+' is not '+b)
const patch=x=>({corner:{x,y:1,z:0},across:{x:.24,y:0,z:0},away:{x:0,y:0,z:-.24}})
const own=patch(-.12),other=patch(.766)
const whole=around([own,other]),full={left:-1,right:1,bottom:-1,top:1}
const sight=o=>({aspect:16/9,near:.052,safe:full,reach:()=>9,clear:()=>true,...o})

test('one rectangle covers both players from the first one’s side',()=>{
  close(whole.across.x,1.126);assert.deepEqual(whole.corner,{x:-.12,y:1,z:0})
  const left=around([other,own]);close(left.corner.x,-.12);close(left.across.x,1.126)
})
test('the view is the nearest one that keeps every corner in the middle 84 percent',()=>{
  const v=frame(whole,own,sight())
  close(v.pitch,1.1);assert.equal(v.field,field)
  const edge=view=>Math.max(...corners(whole).flatMap(p=>{const q=project(view,16/9,p);return [Math.abs(q.x),Math.abs(q.y)]}))
  assert(edge(v)<=.84)
  const d=v.distance-.05,c=at(whole,.5,.5)
  assert(edge({...v,eye:{x:c.x,y:c.y+Math.sin(1.1)*d,z:c.z+Math.cos(1.1)*d}})>.84)
  const middle=project(v,16/9,c);close(middle.x,0);close(middle.y,0);close(middle.depth,v.distance)
})
test('a head in the way is looked over, then only the player’s part is shown, then the game is refused',()=>{
  const steep=frame(whole,own,sight({clear:eye=>Math.atan2(eye.y-1,eye.z+.12)>1.2}))
  close(steep.pitch,1.35)
  const near=frame(whole,own,sight({clear:eye=>Math.abs(eye.x)<.1}))
  close(near.eye.x,0)
  assert.equal(frame(whole,own,sight({clear:()=>false})),undefined)
  assert.equal(frame(whole,own,sight({reach:()=>0})),undefined)
})
test('a tall phone keeps the player’s part clear of its controls',()=>{
  const safe=clearOf([{x:12,y:640,width:366,height:180},{x:250,y:12,width:128,height:90}],390,844)
  assert(safe.bottom>-.53&&safe.top<1)
  const v=frame(whole,own,sight({aspect:390/844,safe,reach:()=>1.3}))
  close(v.eye.x,0)
  for(const p of corners(own)){const q=project(v,390/844,p);assert(q.y>=safe.bottom&&q.y<=safe.top&&Math.abs(q.x)<=.84)}
})
test('a breathing head cannot lose a view that was chosen clear of it',()=>{
  const eye={x:0,y:2,z:0},point={x:0,y:1,z:0},head=x=>[{x,y:1.5,z:0}]
  assert(!misses(head(.15),room.choose,eye,point));assert(misses(head(.18),room.choose,eye,point))
  assert(misses(head(.15),room.keep,eye,point));assert(!misses(head(.12),room.keep,eye,point))
  // Behind the lens or past the surface is no obstacle.
  assert(misses([{x:0,y:2.2,z:0},{x:0,y:.8,z:0}],room.choose,eye,point))
})
test('a panel costs only its cheapest edge',()=>{
  assert.deepEqual(clearOf([],960,540),full)
  close(clearOf([{x:0,y:0,width:100,height:20}],960,540).top,1-2*20/540)
  close(clearOf([{x:800,y:0,width:160,height:540}],960,540).right,2*800/960-1)
})

const pose={yaw:1,pitch:1.1,distance:1,side:0,field:52},eye={x:10,y:3,z:0}
const mine={x:0,y:1,z:0,yaw:.5,pitch:.1,field:72}
test('a fixed eye eases in over half a second and back in a fifth',()=>{
  const v=new Views()
  assert.equal(v.place(mine,.1,false),mine)
  const lease=v.request('game','seated',pose,1,eye)
  close(v.place(mine,.25,false).x,5);const end=v.place(mine,.25,false)
  close(end.x,10);close(end.pitch,1.1);close(end.field,52)
  lease.release()
  const back=v.place(mine,.1,false);close(back.x,5);close(back.yaw,.75)
  assert.equal(v.place(mine,.1,false),mine);assert.equal(v.fixed,false)
})
test('leaving during the way in starts back from where the lens had got to',()=>{
  const v=new Views(),lease=v.request('game','seated',pose,1,eye)
  v.place(mine,.25,false);lease.release()
  close(v.place(mine,0,false).x,5)
  // A new view starts from the last one shown, not from the player’s own.
  const next=v.request('game','seated',pose,2,{...eye,x:20})
  close(v.place(mine,0,false).x,5);close(v.place(mine,.5,false).x,20);next.release()
})
test('reduced motion and a blocked path cut, and a reset drops the view at once',()=>{
  const v=new Views()
  v.request('game','seated',pose,1,eye);close(v.place(mine,0,true).x,10)
  v.reset();assert.equal(v.place(mine,.1,false),mine)
  v.request('game','seated',pose,1,{...eye,cut:true});close(v.place(mine,0,false).x,10)
  assert.equal(v.request('game','seated',pose,2,{...eye,x:NaN}),undefined)
})
test('a fixed eye leaves the follow view composing as before',()=>{
  const v=new Views(),base=()=>({yaw:0,pitch:.2,distance:4,side:.4,field:55})
  const lease=v.request('game','seated',pose,1,eye)
  assert.deepEqual(v.compose(base(),.1,false),base());lease.release();assert.deepEqual(v.compose(base(),.1,false),base())
  const old=v.request('reader','close',pose,2);assert.equal(v.compose(base(),.1,false).field,52);old.release()
  const half=v.compose(base(),.1,false).field;assert(half>52&&half<55)
})

test('an offer to cancel may end the press that began the action, and no other may',()=>{
  const activity=createActivity(),log=[]
  activity.register('life',{sit:0});activity.register('game',{use:0})
  let token,offer
  const r=createResolver(activity)
  const view={serial:1,time:0,actor:'player',item:'fists',revision:0,feet:{x:0,y:0,z:0},lens:{x:0,y:1,z:0},ray:{x:0,y:0,z:1},
    matrix:Array(16).fill(0),yaw:0,fov:55,width:960,height:540,device:'keyboard',clear:()=>true}
  const base={id:'seat',generation:1,revision:1,slot:'interact',priority:240,label:'x',kind:'x',self:'me',continuation:true}
  const sit={...base,verb:'sit',intent:'sit',context:{owner:'life',target:'stool'}}
  r.register({id:'p',query:()=>[offer],begin(h,o){
    log.push(o.verb)
    if(o.verb!=='sit')return true
    token=activity.begin('sit',{owner:'life',target:'stool'});return 'pending'
  },cancel:()=>log.push('cancelled')})
  const press=()=>{r.present({...view,revision:activity.read().revision});r.input({slot:'interact',down:true,device:'k',control:'E'});r.input({slot:'interact',down:false,device:'k',control:'E'})}
  offer=sit;press();assert.deepEqual(log,['sit'])
  offer={...base,verb:'wave',intent:'use',context:{owner:'game'}};press();assert.deepEqual(log,['sit'])
  offer={...base,verb:'leave',intent:'cancel',context:{owner:'life',target:'stool',token:'1/99'}};press();assert.deepEqual(log,['sit'])
  offer={...base,verb:'leave',intent:'cancel',context:{owner:'life',target:'stool',token}};press();assert.deepEqual(log,['sit','leave'])
})

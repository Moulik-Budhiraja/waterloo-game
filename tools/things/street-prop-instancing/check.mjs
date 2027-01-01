// node tools/things/street-prop-instancing/check.mjs --through N --out DIR
// Runs the acceptance checks of milestones 1 to N in the running game and
// writes the images, traces and costs to a new folder. A check that fails or
// does not exist yet ends the run with a nonzero status.
// --build DIR reuses a finished build, --only desktop or --only phone-staging
// repeats part of a run.
import {parseArgs} from 'node:util'
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {withStagedViews} from '../../build.mjs'
import {cases} from '../performance-budget/cases.mjs'
import {game} from '../performance-budget/session.mjs'
import {families,model} from '../../../src/things/street-prop-instancing/families.ts'
import {poses,steps,subject} from '../../../src/things/street-prop-instancing/fixtures.ts'
import {callback,compare,decode,leaning} from './decode.mjs'
import {coverage,decodeImage,difference,paint,same} from './images.mjs'
import {campus,expected,ground,idOf,source} from './survey.mjs'
import {insideWorld} from '../../../src/geo.ts'
import {install} from './probe.mjs'

const {values:{through,out,build,only='',limit='10'}}=parseArgs({options:Object.fromEntries(['through','out','build','only','limit'].map(k=>[k,{type:'string'}]))})
const last=Number(through)
if(![1,2,3].includes(last)||!out)throw Error('Usage: check.mjs --through 1|2|3 --out DIR [--build DIR] [--only desktop]')
if(existsSync(out))throw Error('Choose a new folder, '+out+' exists')
mkdirSync(out,{recursive:true})
setTimeout(()=>{
  console.error('The checks ran for '+limit+' minutes')
  process.kill(process.pid,'SIGTERM');setTimeout(()=>process.exit(3),5000)
},limit*6e4).unref()

const results=[]
function check(name,ok,found){
  results.push({name,ok:!!ok,found})
  console.log(ok?'pass':'FAIL',name,JSON.stringify(found)??'')
}
const equal=(name,found,want)=>{
  const ok=JSON.stringify(found)===JSON.stringify(want)
  check(name,ok,ok?found:{found,want})
}
const near=(a,b,e)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<=e)
const circles=ids=>ids.filter(id=>id.startsWith('posts:')&&campus.streetPlan.posts[id.slice(6)][3]==='hydrant').length
// The palette codes in their source order.
const caps=['Blue','Green','Red']

async function go(s,pose){
  return s.gate(s.page.evaluate(pose=>propCheck.go(pose),poses[pose].go))
}
// Lossless exposures of the normal view and one fixed camera, both from the
// same frozen moment. Each name picks what draws the fixtures.
const shoot=(s,camera,names,views)=>s.gate(s.page.evaluate(a=>propCheck.shoot(...a),[camera,names,views]))
async function keep(shots,prefix){
  const decoded={}
  for(const [name,{png}] of Object.entries(shots)){
    writeFileSync(join(out,prefix+'-'+name+'.png'),Buffer.from(png,'base64'))
    decoded[name]=await decodeImage(png)
  }
  return decoded
}
const take=async(s,label,camera,names,views)=>keep(await shoot(s,camera,names,views),label)
async function pair(s,label,pose){
  const i=await take(s,label,poses[pose],['props','reference','again','none'])
  for(const view of ['close','wide']){
    const again=difference(i['props-'+view],i['again-'+view]),d=difference(i['props-'+view],i['reference-'+view])
    check(label+' '+view+' repeats exactly',!again.changed,again)
    check(label+' '+view+' matches the original batches',same(d),d)
    // The student at X and H looks past the fixtures. S is there for its STOP.
    const seen=difference(i['props-'+view],i['none-'+view]).over
    if(pose==='U'||view==='wide'&&pose!=='S')check(label+' '+view+' shows its fixtures',seen>20,{pixels:seen})
  }
}
const stateOf=s=>s.gate(s.page.evaluate(()=>propCheck.state()))

// The buffers on their way to the graphics card, worked through in Node.
async function vertices(s,label){
  const sent=await s.gate(s.page.evaluate(()=>propCheck.buffers()))
  const unpack=(s,Type)=>{const b=Buffer.from(s,'base64');return new Type(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}
  const data=unpack(sent.table,Float32Array),table={uniform:{value:{image:{data}}}},rows=new Map(source.map(r=>[r.id,r]))
  const worst={position:0,normal:0,color:0,uv:0}
  let copies=0,first
  for(const m of sent.meshes){
    const geometry=model(families.find(f=>f.id===m.name))
    geometry.attributes.propState={array:unpack(m.state,Uint32Array)}
    const mesh={geometry,instanceMatrix:{array:unpack(m.matrix,Float32Array)}}
    for(let i=0;i<m.count;i++,copies++){
      const {post}=rows.get(idOf(m.order[i])),original=callback({post,p:[post[0],ground.at(post[0],post[1]),post[1]]},ground)
      const d=compare(decode(mesh,table,i),original)
      for(const k in worst)worst[k]=Math.max(worst[k],d[k])
      if(m.name==='drain')first??={mesh,original}
    }
  }
  check(label+' every vertex is within 1 mm of the original',copies===expected('U').ids.length&&worst.position<1e-3,{copies,worst})
  // The same comparison has to notice one drain corner that moved 2 mm.
  data[4*first.mesh.geometry.attributes.propState.array[3]+1]+=.002
  const moved=compare(decode(first.mesh,table,0),first.original).position
  check(label+' a changed drain corner is caught',moved>1e-3,moved)
}

async function fixtures(s,profile){
  const at=await go(s,'U'),want=expected('U'),state=await stateOf(s)
  check(profile+' stands on dry open ground at U',near(at.at,[1391,-5.75,588],1e-3)&&!at.blocked&&!at.wet,at)
  if(profile==='desktop'){
    const plan=campus.streetPlan
    equal('the source has five ION approaches and three signals offset by 58',
      [campus.drives.filter(r=>r.stops.some(([,g,t])=>g===-2&&t===11)).length,plan.signals.filter(r=>r.offset===58).length],[5,3])
    equal('the source keeps 719 placements',[source.length,...families.map(f=>source.filter(r=>r.family===f.id).length)],[719,174,474,71])
    equal('fifteen of them stand outside the walk',source.filter(({post})=>!insideWorld(post[0],post[1])).length,15)
  }
  equal(profile+' traffic and people match the original',[at.traffic,at.people],profile==='desktop'?[25,13]:[25,10])
  equal(profile+' loads the 19 pages of U',[state.keys.length,state.keys.toSorted()],[19,want.keys.toSorted()])
  equal(profile+' home square and window',[want.home,want.window],[[4,5,7],[29,56,23]])
  equal(profile+' exact fixture IDs at U',state.ids.map(idOf).sort(),want.ids)
  check(profile+' counts references apart from fixtures',state.resident===108&&state.leases>=108,{fixtures:state.resident,references:state.leases})
  equal(profile+' one circle for each hydrant',[state.colliders,state.circles],[29,29])
  equal(profile+' keeps 131 stop faces',state.stopFaces,131)
  await vertices(s,profile)
  // One corner of every fixture is enough to find a second copy of it.
  const corners=source.filter(r=>want.ids.includes(r.id)).map(({post})=>callback({post,p:[post[0],ground.at(post[0],post[1]),post[1]]},ground).positions.slice(0,3))
  const copies=await s.gate(s.page.evaluate(c=>propCheck.copies(c),corners))
  equal(profile+' no old copy is left in the scenery',copies,{found:0,hidden:108,circles:29,second:30,after:29})
  await pair(s,profile+'-U','U')
  const full=await s.gate(s.page.evaluate(c=>propCheck.everything(c),poses.U)),[width,height]=full.size
  const image=name=>({width,height,data:new Uint8ClampedArray(Buffer.from(full.images[name],'base64'))})
  const props=image('props'),original=image('reference')
  equal(profile+' a full pass draws 13,998 triangles in three draws',
    [full.draws.reduce((n,d)=>n+d.triangles,0),full.draws.map(d=>d.copies).sort((a,b)=>a-b)],[want.triangles,[23,29,56]])
  const mask=coverage(props,original),colour=difference(props,original)
  check(profile+' a full pass covers the same pixels',mask.covered>100&&!mask.wrong,mask)
  check(profile+' a full pass has the same colours',same(colour),colour)
  // Both comparisons have to reject the smallest fault they exist to find.
  const covered=Math.floor(props.data.findIndex((v,i)=>i%4===3&&v)/4)
  const bit=paint(props,d=>{d[4*covered+3]^=255}),two=paint(props,d=>{d[4*covered]+=d[4*covered]>100?-2:2}),step=paint(props,d=>{d[4*covered]+=d[4*covered]>100?-1:1})
  equal(profile+' one wrong pixel or two colour steps fail',[coverage(props,bit).wrong,same(difference(props,bit)),same(difference(props,two)),same(difference(props,step))],[1,false,false,true])
  for(const pose of ['X','H','S']){
    await go(s,pose)
    equal(profile+' exact fixture IDs at '+pose,(await stateOf(s)).ids.map(idOf).sort(),expected(pose).ids)
    await pair(s,profile+'-'+pose,pose)
  }
}

// Where a point lands in an image from a fixed camera, in pixels.
function project(p,{eye,target},{width,height}){
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),unit=a=>a.map(v=>v/Math.hypot(...a))
  const z=unit(sub(eye,target)),x=unit([z[2],0,-z[0]]),y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]]
  const d=sub(p,eye),f=height/2/Math.tan(28*Math.PI/180)
  return [width/2+f*dot(d,x)/-dot(d,z),height/2-f*dot(d,y)/-dot(d,z)]
}
async function variation(s,profile){
  await go(s,'U')
  const label=profile+'-variation',start=await stateOf(s),original=await take(s,label+'-before',poses.H,['props'])
  const {key,camera,normal,p,yaw}=await s.gate(s.page.evaluate(()=>propCheck.vary()))
  const others=await s.gate(s.page.evaluate(k=>propCheck.others(k),key))
  const copy=await take(s,label+'-copy',poses.H,['props'])
  for(const view of ['close','wide']){
    const d=difference(original['props-'+view],copy['props-'+view])
    check(label+' an isolated copy looks the same '+view,same(d),d)
  }
  const post=source.find(r=>r.id===subject).post,wear=['clean','used','worn'],linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
  const revise=(patch,name)=>s.gate(s.page.evaluate(a=>propCheck.revise(...a),[key,patch,name]))
  const close=async(name,names)=>take(s,label+'-'+name,camera,names,['mark']),shares=[]
  for(let n=0;n<3;n++){
    const {palette,tilt,marks,seed}=steps[n],at=label+' second '+n
    // Lean and colour first, against the original callback on a leaned frame.
    const plain=await revise({palette,tilt,seed,marks:'',wear:'clean'},'plain'+n)
    await s.gate(s.page.evaluate(g=>propCheck.lean(g),leaning(post,p,tilt,palette)))
    const bare=await close('plain'+n,['props','leaning','none']),d=difference(bare['props-mark'],bare['leaning-mark'])
    check(at+' leans and colours like the original callback',plain.result.ok&&same(d),d)
    const r=await revise({wear:wear[n],marks},'step'+n)
    equal(at+' has its wear, colour and lean',[r.result.ok,r.look.wear,r.look.palette,r.look.marks,r.look.tilt,r.bucket],[true,wear[n],n,marks,[...tilt],wear[n]])
    const hex=families[0].palette[n],cap=[16,8,0].map(b=>linear((hex>>b&255)/255))
    check(at+' sends the '+caps[n]+' cap colour',near(r.colour.slice(0,3),cap,1e-6),r.colour)
    // A socket or mark at this height, leaned about the mount.
    const lean=(x,y,z)=>{
      const v=y*Math.cos(tilt[0])-z*Math.sin(tilt[0]),w=y*Math.sin(tilt[0])+z*Math.cos(tilt[0])
      return [p[0]+x*Math.cos(yaw)+w*Math.sin(yaw),p[1]+v,p[2]+w*Math.cos(yaw)-x*Math.sin(yaw)]
    }
    const top=families[0].sockets.body.top
    check(at+' carries its sockets',near(r.socket.position,lean(...top),1e-6),r.socket.position)
    equal(at+' leaves the neighbours alone',await s.gate(s.page.evaluate(k=>propCheck.others(k),key))===others,true)
    const worn=await close('second'+n,['props']),body=difference(bare['props-mark'],bare['none-mark']).over
    await take(s,label+'-second'+n,poses.H,['props'])
    if(marks){
      const without=await revise({marks:''},'bare'+n).then(()=>close('unmarked'+n,['props']))
      const {over,box}=difference(worn['props-mark'],without['props-mark']),height=marks==='A'?.3:.34
      const centre=project(lean(.099*normal[0],height,.099*normal[2]),camera,worn['props-mark'])
      const found=[(box[0]+box[2]+1)/2,(box[1]+box[3]+1)/2]
      check(at+' keeps mark '+marks+' on the leaning body',near(found,centre,1.5),{found,centre,size:[box[2]-box[0]+1,box[3]-box[1]+1],pixels:over})
      const marked=difference(without['props-mark'],bare['props-mark']).over/body
      check(at+' shows '+wear[n]+' wear',marked>.03&&marked<.6,{share:+marked.toFixed(3),hydrant:body})
      shares.push(marked)
    }
  }
  // The masks nominally cover 12 and 36 percent.
  check(label+' worn covers three times as much as used',Math.abs(shares[1]/shares[0]-3)<.5,shares[1]/shares[0])
  const refused=await s.gate(s.page.evaluate(k=>propCheck.refuse(k),key))
  equal(label+' refuses a wide lean and a missing colour',refused,{reasons:['tilt','palette'],same:true,buckets:wear})
  await s.gate(s.page.evaluate(()=>propQA.reset()))
  const end=await stateOf(s)
  equal(label+' restores the original record',[end.ids,end.leases,end.circles],[start.ids,start.leases,start.circles])
  const back=await take(s,label+'-after',poses.H,['props'])
  for(const view of ['close','wide']){
    const d=difference(original['props-'+view],back['props-'+view])
    check(label+' restores the original image '+view,same(d),d)
  }
  const still=await s.gate(s.page.evaluate(()=>propCheck.still()))
  check(label+' a still view uploads and rolls nothing',!still.bytes&&!still.rows&&still.rolls[0]===still.rolls[1],still)
  check(label+' each pass draws only the copies it chose',still.draws.length>3&&still.draws.every(([family,copies])=>{
    const {eye,sun,other}=still.kinds.find(k=>k.family===family)
    return [eye,sun,other].includes(copies)
  }),still.draws)
}

// What a whole visit to U holds, to compare after everything that disturbs it.
async function visit(s,label){
  await go(s,'U')
  const u=await stateOf(s),before=await take(s,label+'-before',poses.U,['props'])
  const part=v=>[v.ids,v.leases,v.circles,v.staged,v.pending,v.subscribers,v.families,v.handles,v.keys.toSorted()]
  return {u,async whole(name){
    await go(s,'U')
    const now=await stateOf(s),ok=JSON.stringify(part(now))===JSON.stringify(part(u))
    check(label+' '+name+' leaves U complete',ok,ok?{fixtures:now.resident,references:now.leases,circles:now.circles}:{now,u})
  },async unchanged(name,file){
    const shots=await take(s,label+'-'+file,poses.U,['props'])
    for(const view of ['close','wide']){
      const d=difference(before['props-'+view],shots['props-'+view])
      check(label+' U looks the same after '+name+' '+view,same(d),d)
    }
  }}
}
const there=expected('S').ids
async function staging(s,profile){
  await go(s,'U')
  const label=profile+'-staging',corner=await s.gate(s.page.evaluate(()=>propCheck.corner()))
  equal(label+' a corner fixture stays until its last page leaves',corner.map(c=>[c.active,c.walls,c.found.length]),[[1,1,1],[1,1,1],[0,0,0]])
  check(label+' refuses a conflicting copy',/conflict/.test(corner[1].conflict),corner[1].conflict)
  const {u,whole,unchanged}=await visit(s,label)
  // Every drawn frame from here on has to show one whole district.
  await s.gate(s.page.evaluate(sets=>propCheck.watch(sets),[u.ids,there.map(id=>JSON.stringify(['waterloo','street-plan',id])).sort()]))
  const control=await s.gate(s.page.evaluate(()=>propCheck.partial()))
  equal(label+' a partly replaced district is caught',control,[0,1])
  for(const [phase,late] of [['props','release'],['props','reject'],['records','release'],['records','reject']]){
    const r=await s.gate(s.page.evaluate(a=>propCheck.late(...a),[poses.S.go,phase,late]))
    await go(s,'S')
    const ids=(await stateOf(s)).ids.map(idOf).sort()
    check(label+' a '+phase+' page that is late to '+late+' changes nothing',r.arrived&&r.stale===(phase==='props'?1:0)&&!r.changed&&!r.events&&
      r.ready===there.length&&r.unique===there.length&&!r.staged&&JSON.stringify(ids)===JSON.stringify(there),r)
    await whole('a late '+late+' of '+phase)
  }
  for(const [name,mode,pattern] of [['a page that throws','throw',/Injected street prop fault/],['a corrupt page','corrupt',/Integrity/],['a page that never arrives','stall',/TimeoutError/]]){
    const r=await s.gate(s.page.evaluate(a=>propCheck.fail(...a),[poses.S.go,mode]))
    check(label+' '+name+' is refused',pattern.test(r.error)&&!r.events.length&&!r.contacts,r)
    if(mode==='stall')equal(label+' waits for exactly 45 seconds',r.wait,{limits:[45000],early:false,pending:true,late:true})
    await whole(name)
  }
  await go(s,'S')
  const arrived=await stateOf(s)
  equal(label+' a retry reaches S',[arrived.ids.map(idOf).sort(),arrived.circles],[there,circles(there)])
  equal(label+' S has one STOP beside its crossing',await s.gate(s.page.evaluate(()=>propCheck.signs(-180.7,-21.98))),[1,131])
  await take(s,label+'-S',poses.S,['props'])
  await whole('a return from S')
  await unchanged('the trips','return')
  const watch=await s.gate(s.page.evaluate(()=>propCheck.watched()))
  check(label+' no drawn frame mixes two districts',!watch.mixed&&watch.seen>20,watch)
}
async function restart(s,profile){
  const label=profile+'-restart',{whole}=await visit(s,label),before=await take(s,label+'-start',poses.U,['props','none'],['close'])
  const hidden=await s.gate(s.page.evaluate(a=>propCheck.hide(a),poses.S.go))
  equal(label+' a hidden page keeps U, then arrives',hidden,{kept:true,arrived:true,fixtures:there.length})
  await whole('a hidden page')
  const stopped=await s.gate(s.page.evaluate(()=>propCheck.restart()))
  equal(label+' stopping twice removes the fixtures, batches and circles',stopped,{qa:false,meshes:0,circles:0})
  await whole('a restart')
  // Other features do not all get their look back. Compare the fixtures with
  // themselves wherever the picture behind them has stayed the same.
  const after=await take(s,label+'-end',poses.U,['props','none'],['close']),[p,n,q,m]=[before,after].flatMap(i=>[i['props-close'],i['none-close']])
  const gap=(a,b,i)=>Math.max(...[0,1,2].map(k=>Math.abs(a.data[i+k]-b.data[i+k]))),found={pixels:0,worst:0}
  for(let i=0;i<p.data.length;i+=4)if(gap(p,n,i)>1&&gap(n,m,i)<2){found.pixels++;found.worst=Math.max(found.worst,gap(p,q,i))}
  check(label+' the fixtures look the same after a restart',found.pixels>1000&&found.worst<2,found)
}
async function context(s,profile){
  const label=profile+'-context',{whole}=await visit(s,label)
  // Lose the graphics context after S has arrived but before it uploads.
  const r=await s.gate(s.page.evaluate(a=>propCheck.lose(a),poses.S.go))
  check(label+' loses and restores the context',r.fixtures===there.length&&r.lost&&r.back,r)
  for(const pose of ['S','U']){
    await go(s,pose)
    const i=await take(s,label+'-'+pose,poses[pose],['props','reference'])
    for(const view of ['close','wide']){
      const d=difference(i['props-'+view],i['reference-'+view])
      check(label+' the new context draws every fixture at '+pose+' '+view,same(d),d)
    }
  }
  await whole('a lost context')
}

const checks={fixtures,variation,staging,restart,context}
const run=()=>game(out,async open=>{
  for(const [i,profile] of ['desktop','phone'].entries()){
    const c={...cases[i],id:'street-props-'+profile,pose:[...poses.U.go],inputs:[],ticks:0}
    for(const [name,body] of Object.entries(checks))if((profile+'-'+name).startsWith(only)){
      const t=performance.now()
      try{
        await open(c,'time',async s=>{
          await body(s,profile)
          const {trace,stats}=await s.gate(s.page.evaluate(()=>({trace:propQA.trace,stats:propQA.stats()})))
          writeFileSync(join(out,profile+'-'+name+'.json'),JSON.stringify({trace,stats},null,1))
        },{content:`(${install})()`})
      }catch(e){check(profile+' '+name+' finished',false,String(e.stack??e))}
      console.log('time',profile,name,Math.round((performance.now()-t)/1000)+' s')
    }
  }
})
await (build?withStagedViews(build,run):run())
for(let n=2;n<=last;n++)check('milestone '+n+' checks exist',false,'They come with that milestone')
writeFileSync(join(out,'results.json'),JSON.stringify(results,null,1))
const failed=results.filter(r=>!r.ok)
console.log(results.length-failed.length+' of '+results.length+' passed')
if(failed.length||!results.length){console.log(failed.map(r=>'FAIL '+r.name).join('\n'));process.exitCode=1}

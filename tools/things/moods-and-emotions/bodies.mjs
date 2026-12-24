// Checks 8 to 17 of design/specs/moods-and-emotions.md: what the body shows.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'

// The written table: spine, chest, head, swing, arm, forearm, speed, ease.
const table={
  happy:[.02,.05,.05,1.25,0,0,1.08,.9],sad:[-.08,-.14,-.28,.45,.06,0,.82,.9],angry:[-.07,.02,-.05,1.2,0,.45,1.12,.42],
  scared:[-.04,-.08,-.04,.55,.05,.6,1.15,.42],stressed:[-.06,-.06,-.12,.8,0,.25,1.06,.9],bored:[-.04,-.09,-.14,.6,0,0,.9,.9],
  embarrassed:[-.02,-.08,-.24,.6,0,.1,1.05,.42],excited:[.03,.06,.08,1.35,0,.2,1.12,.9]
}
const feelings=Object.keys(table),eleven=[0,100057,100055,100058,573,585,580,616,395,869,407]

/** Runs in the page. Keeps every body as it was before and after its mood, so
 * one frame can be compared, and drawn, both ways. */
export function watch(){
  const {crowd,homes}=walk,r=walk.residents.service,rows=new Map()
  const snap=npc=>Object.fromEntries(Object.entries(npc.bones).map(([n,b])=>[n,{q:b.quaternion.toArray(),e:[b.rotation.x,b.rotation.y,b.rotation.z]}]))
  const hands=npc=>{
    npc.group.updateWorldMatrix(true,true)
    return ['L','R'].map(s=>{const m=npc.bones['Hand'+s].matrixWorld.elements;return [m[12],m[13],m[14]]})
  }
  function around(owner,key,who){
    const old=owner[key]
    if(!old)return
    owner[key]=(...args)=>{
      const [id,npc,s]=who(...args),deep=probe.deep===true||probe.deep===id,before=snap(npc),from=deep&&hands(npc)
      old(...args)
      rows.set(id,{npc,s,before,after:snap(npc),from,to:deep&&hands(npc),at:walk.p.elapsed})
    }
  }
  const probe=window.probe={rows,deep:false,
    find:n=>crowd.selected.find(s=>s.id===n),
    /** Radians the mood added this frame, joint by joint. */
    delta(id){
      const {before,after,at,from,to}=rows.get(id)
      if(at!==walk.p.elapsed)throw Error('Not drawn this frame '+id)
      const d=(n,i)=>after[n].e[i]-before[n].e[i]
      return {spine:d('Spine',0),chest:d('Chest',0),head:d('Head',0),turn:d('Head',1),
        armL:d('ArmL',0),armR:d('ArmR',0),foreL:d('ForeL',0),foreR:d('ForeR',0),
        ...from&&{hands:from.map((h,j)=>Math.hypot(...h.map((v,k)=>v-to[j][k])))},
        legs:Math.max(...['Hips','ThighL','ShinL','FootL','ThighR','ShinR','FootR'].map(n=>Math.max(...after[n].q.map((v,i)=>Math.abs(v-before[n].q[i])))))}
    },
    joints:id=>rows.get(id).after,
    /** Puts everybody drawn in this frame into one of the two poses. */
    show(which){
      for(const {npc,[which]:pose,at} of rows.values())if(at===walk.p.elapsed)
        for(const [n,{q}] of Object.entries(pose))npc.bones[n].quaternion.fromArray(q)
    },
    step(n){for(let i=0;i<n;i++)walk.step(1/60)},
    /** Holds everybody else neutral, so their pace cannot change the scene. */
    calm(id){
      for(const s of probe.people())if(s.id!==id&&!probe.calmed.has(s.id)){probe.calmed.add(s.id);walk.moods.force(s.id,{})}
    },calmed:new Set(),
    people:()=>crowd.selected.map(s=>({n:s.id,id:r.resolve('city',s.id)})).filter(s=>s.id)
  }
  if(crowd.mood)around(crowd.mood,'pose',(s,npc)=>[r.resolve('city',s.id),npc,s])
  if(homes.guard.mood)around(homes.guard,'mood',actor=>[r.forBody(actor),actor])
}

async function pixels(file){
  const image=await loadImage(readFileSync(file)),c=createCanvas(image.width,image.height),pen=c.getContext('2d')
  pen.drawImage(image,0,0)
  return {w:c.width,h:c.height,image,data:pen.getImageData(0,0,c.width,c.height).data}
}
/** Pixels that change when this person alone glows. Shadows never count. */
async function outline(plain,glowing){
  const [a,b]=await Promise.all([pixels(plain),pixels(glowing)]),mask=new Uint8Array(a.w*a.h)
  for(let i=0;i<mask.length;i++)mask[i]=+(Math.max(...[0,1,2].map(k=>Math.abs(a.data[i*4+k]-b.data[i*4+k])))>40)
  return {...a,mask}
}
const apart=(a,b)=>a.mask.reduce((n,v,i)=>n+(v^b.mask[i]),0)
function box({mask,w}){
  let x0=w,x1=0,y0=1e9,y1=0
  mask.forEach((v,i)=>{if(v){const x=i%w,y=Math.floor(i/w);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}})
  return [Math.max(0,x0-8),Math.max(0,y0-8),x1-x0+17,y1-y0+17]
}
/** Cells follow the order of the table, then of the times or distances. */
async function sheet(file,cells,columns,size=[300,360]){
  const c=createCanvas(columns*size[0],Math.ceil(cells.length/columns)*size[1]),pen=c.getContext('2d')
  pen.fillStyle='#fff';pen.fillRect(0,0,c.width,c.height)
  for(const [i,{file:source,crop}] of cells.entries()){
    const image=await loadImage(readFileSync(source)),x=i%columns*size[0],y=Math.floor(i/columns)*size[1]
    const [u,v,w,h]=crop??[0,0,image.width,image.height],k=Math.min(size[0]/w,size[1]/h)
    pen.drawImage(image,u,v,w,h,x,y,w*k,h*k)
  }
  writeFileSync(file,c.toBuffer('image/png'))
}

export function cases({out,near,difference,nora,L,G,F,wideQ}){
  const force=(page,id,feeling,strength=.8)=>page.evaluate(([id,f,n])=>walk.moods.force(id,f===null?null:f?{[f]:n}:{}),[id,feeling,strength])
  const step=(page,n)=>page.evaluate(n=>probe.step(n),n)
  const delta=(page,id)=>page.evaluate(id=>probe.delta(id),id)
  const glow=(page,id,on)=>page.evaluate(([id,on])=>{
    const m=probe.rows.get(id).npc.material
    m.emissive.set(on?0xff00ff:0);m.emissiveIntensity=on?40:1
  },[id,on])
  function row(d,f,e=1,what=f){
    const [spine,chest,head]=table[f]
    near(d.spine,spine*e,.01,what+' spine');near(d.chest,chest*e,.01,what+' chest');near(d.head,head*e,.01,what+' head')
    assert.equal(d.legs,0,what+' legs')
  }
  async function person(page,shot,id,label,wide){
    const plain=await shot(label,wide)
    await glow(page,id,true)
    const lit=await shot(label+'-mask',wide)
    await glow(page,id,false)
    return outline(plain,lit)
  }
  /** Every frame of Alex for `n` frames, as added angles. */
  const film=(page,id,n)=>page.evaluate(([id,n])=>{
    const list=[]
    probe.deep=id
    for(let i=0;i<n;i++){walk.step(1/60);list.push(probe.delta(id))}
    probe.deep=false
    return list
  },[id,n])

  return {
    async 8({page,shot}){
      const result={},cells={player:[],wide:[]}
      for(const f of [undefined,...feelings]){
        const name=f??'neutral'
        await force(page,nora,f);await step(page,60)
        const d=await delta(page,nora)
        if(f){
          row(d,f)
          near(d.foreL,table[f][5],f==='excited'?.61:.01,f+' forearm');near(d.armL,table[f][4],.01,f+' arm')
        }else for(const v of Object.values(d))assert.equal(v,0)
        result[name]={delta:d,expression:await page.evaluate(id=>walk.moods.expression(id),nora)}
        for(const [view,wide] of [['player',false],['wide',true]]){
          const felt=await person(page,shot,nora,name+'-'+view,wide)
          await page.evaluate(()=>probe.show('before'))
          const plain=await person(page,shot,nora,name+'-'+view+'-neutral',wide)
          await page.evaluate(()=>probe.show('after'))
          const changed=apart(felt,plain),size=plain.mask.reduce((a,b)=>a+b,0)
          result[name][view]={changed,size}
          if(f&&view==='player')assert.ok(changed>150,name+' outline '+changed)
          if(!f)assert.equal(changed,0)
          cells[view].push({file:join(out,'8-'+name+'-'+view+'.png'),crop:box(felt)})
        }
      }
      for(const [view,list] of Object.entries(cells))await sheet(join(out,'8-sheet-'+view+'.png'),list,5)
      result.faint={}
      for(const f of feelings)for(const [strength,e] of [[.15,0],[.475,.5]]){
        await force(page,nora,f,strength);await step(page,60)
        const d=await delta(page,nora)
        row(d,f,e,f+' at '+strength)
        if(!e)for(const v of Object.values(d))assert.equal(v,0)
        result.faint[f+strength]=d
      }
      return result
    },
    async 9({page,date,shot}){
      const result={}
      for(const season of ['december','april']){
        await date(season);await step(page,60)
        const d=await delta(page,nora),x=await page.evaluate(id=>walk.moods.expression(id),nora)
        if(season==='december'){assert.equal(x.leading,'stressed');row(d,'stressed')}
        else{assert.equal(x.leading,'happy');near(x.e,.769231);row(d,'happy',.769231);near(d.chest,.038462,1e-4)}
        for(const [view,wide] of [['player',false],['wide',true]]){
          const p=await person(page,shot,nora,season+'-'+view,wide),[u,v,w,h]=box(p)
          const c=createCanvas(w,h),pen=c.getContext('2d')
          pen.drawImage(p.image,-u,-v)
          const image=pen.getImageData(0,0,w,h)
          for(let i=0;i<w*h;i++)if(!p.mask[(Math.floor(i/w)+v)*p.w+i%w+u])image.data.set([128,128,128,255],i*4)
          pen.putImageData(image,0,0)
          writeFileSync(join(out,`9-${season}-${view}-crop.png`),c.toBuffer('image/png'))
        }
        result[season]={delta:d,expression:x}
      }
      return result
    },
    async 10({page,date,go,shot}){
      const result={}
      await go(G)
      for(const season of ['monday','april']){
        await date(season);await go(G);await step(page,60)
        const list=await page.evaluate(()=>probe.people().map(({n,id})=>{
          const s=probe.find(n),x=walk.moods.expression(id)
          return {n,leading:x.leading,e:x.e,outdoors:!walk.crowd.phys.plan.at(s.x,s.z)&&!s.seat,entries:Object.keys(walk.moods.entries(id))}
        }))
        await shot(season,wideQ)
        const named=list.filter(s=>eleven.includes(s.n))
        if(season==='monday'){
          assert.deepEqual(named.map(s=>s.n).sort((a,b)=>a-b),eleven.toSorted((a,b)=>a-b))
          for(const s of named)assert.equal(s.leading==='stressed',s.n!==395,String(s.n))
        }else for(const s of list){
          assert.notEqual(s.leading,'stressed')
          if(s.outdoors&&!s.entries.length)assert.equal(s.leading,'happy',JSON.stringify(s))
        }
        // Beats as the date gives them, then with everyone angry as a harder case.
        for(const angry of [false,true]){
          const starts=await page.evaluate(angry=>{
            const list=[],old=new Map()
            for(let i=0;i<420;i++){
              if(angry)for(const {id} of probe.people())if(walk.moods.read(id).angry!==.8)walk.moods.force(id,{angry:.8})
              walk.step(1/60)
              for(const {n,id} of probe.people()){
                const s=probe.find(n),c=walk.moods.cycle(id),standing=!s.route&&s.action==='talk'
                if(c&&standing&&old.has(id)&&c.at<old.get(id))list.push([i,n])
                if(c)old.set(id,c.at);else old.delete(id)
              }
            }
            return list
          },angry)
          const frames=starts.map(s=>s[0])
          result[season+(angry?'-angry':'')]={starts,...!angry&&{count:list.length,list}}
          assert.equal(new Set(frames).size,frames.length,'Two beats start together '+JSON.stringify(starts))
        }
        await page.evaluate(()=>walk.moods.reset())
      }
      return result
    },
    async 11({page,go,date}){
      const result={}
      const walker=await page.evaluate(()=>walk.residents.service.resolve('city',0))
      async function measure(name){
        result[name]=await page.evaluate(id=>{
          const m=walk.crowd.walks.paths.find(m=>m.tag===0)
          // The same stretch of the path every time, 20 m from its start.
          m.time=20/m.speed+.001-walk.p.elapsed
          probe.step(60)
          const spots={},slides=[]
          let largest=0,old=[m.x,m.z],from=m.phase,start=walk.p.elapsed
          for(let i=0;i<300;i++){
            walk.step(1/60)
            largest=Math.max(largest,Math.hypot(m.x-old[0],m.z-old[1]));old=[m.x,m.z]
            const s=probe.find(0),npc=s.actor.person
            npc.group.updateWorldMatrix(true,true)
            for(const side of ['L','R']){
              const lock=npc.feet.locks[side],foot=npc.bones['Foot'+side]
              if(!lock){spots[side]=undefined;continue}
              const key=lock.time+'/'+lock.pivot,z=lock.pivot?-.2:.074
              const e=foot.matrixWorld.elements,at=[0,2].map(k=>e[k+12]-.094*e[k+4]+z*e[k+8])
              if(spots[side]?.key!==key)slides.push(spots[side]={key,at,most:0})
              else spots[side].most=Math.max(spots[side].most,Math.hypot(at[0]-spots[side].at[0],at[1]-spots[side].at[1]))
            }
          }
          return {speed:(m.phase-from)/(walk.p.elapsed-start),route:m.speed,largest,steps:slides.length,slide:Math.max(...slides.map(s=>s.most)),
            expression:walk.moods.expression(id)}
        },walker)
      }
      await go(G)
      for(const [name,speed] of [[undefined,1.46],['sad',1.197],['scared',1.679]]){
        await force(page,walker,name);await measure(name??'neutral')
        near(result[name??'neutral'].speed,speed,.001,name)
      }
      // Change the mood often while walking, and never jump.
      result.changes=await page.evaluate(([id,names])=>{
        const m=walk.crowd.walks.paths.find(m=>m.tag===0)
        m.time=20/m.speed-walk.p.elapsed;walk.step(1/60)
        let largest=0,old=[m.x,m.z]
        for(let i=0;i<480;i++){
          if(i%15===0)walk.moods.force(id,{[names[i/15%8]]:.8})
          walk.step(1/60);largest=Math.max(largest,Math.hypot(m.x-old[0],m.z-old[1]));old=[m.x,m.z]
        }
        walk.moods.force(id,null)
        return {largest}
      },[walker,feelings])
      for(const [season,speed] of [['monday',1.523],['april',1.55]]){
        await date(season);await go(G);await measure(season)
        near(result[season].speed,speed,.001,season)
      }
      for(const [n,v] of Object.entries(result)){
        assert.ok(v.largest<=.04,n+' moved '+v.largest)
        if(v.slide!==undefined)assert.ok(v.slide<=result.neutral.slide+.02,n+' slid '+v.slide+' against '+result.neutral.slide)
      }
      return result
    },
    async 12({page,go,alex}){
      await go(G)
      const id=await alex(),result={}
      await force(page,id);await step(page,60)
      await force(page,id,'sad')
      result.sad=await film(page,id,54)
      near(result.sad[26].head,-.14,1e-4);near(result.sad[53].head,-.28,1e-4)
      await force(page,id);await step(page,60)
      await force(page,id,'sad')
      const first=await film(page,id,27)
      await force(page,id,'scared')
      const second=await film(page,id,12),still=await page.evaluate(id=>probe.joints(id),id)
      await page.waitForTimeout(5000)
      const resumed=await page.evaluate(id=>{walk.update(0,true);return probe.joints(id)},id)
      assert.deepEqual(resumed,still)
      const third=await film(page,id,14)
      row(third.at(-1),'scared')
      result.turned=[...first,...second,...third]
      result.largest=0
      for(const list of [result.sad,result.turned])list.forEach((d,i)=>{
        if(i)for(const k of ['spine','chest','head','armL','armR','foreL','foreR'])result.largest=Math.max(result.largest,Math.abs(d[k]-list[i-1][k]))
      })
      assert.ok(result.largest<=.05,String(result.largest))
      return result
    },
    async 13({page,go,alex,shot}){
      await go(G)
      const id=await alex(),result={}
      for(const f of ['scared','angry','excited']){
        await force(page,id,f);await step(page,60)
        await page.evaluate(id=>walk.moods.phase(id,0),id)
        const marks=f==='scared'?[12,60,95,140,200]:[24,48,75,110],cells=[],list=[]
        for(let i=1,k=0;k<=marks.length;k++){
          const until=marks[k]??480
          list.push(...await film(page,id,until-i+1));i=until+1
          if(!marks[k])continue
          cells.push({file:await shot(f+'-'+until)})
          cells.push({file:await shot(f+'-wide-'+until,wideQ)})
        }
        await sheet(join(out,'13-sheet-'+f+'.png'),cells,4,[480,292])
        result[f]=list
        const value=(k,t)=>list[Math.round(t*60)-1][k]
        if(f==='scared'){
          const turn=t=>value('turn',t)
          near(Math.abs(turn(11/60)),.5,1e-3);near(turn(82/60),turn(11/60),1e-3);assert.ok(Math.abs(turn(86/60)-turn(82/60))>.005)
          near(turn(105/60),-turn(11/60),1e-3);near(turn(176/60),turn(105/60),1e-3);assert.ok(Math.abs(turn(181/60)-turn(176/60))>.005)
          near(turn(188/60),0,1e-3);near(turn(300/60),0,1e-3)
          result.scaredLargest=Math.max(...list.slice(1).map((d,i)=>Math.abs(d.turn-list[i].turn)))
          assert.ok(result.scaredLargest<=.0695)
        }else{
          const base=table[f][5],gap=f==='angry'?.85:.8,size=f==='angry'?.45:.6
          const lift=list.map(d=>d.foreR-base),peaks=lift.flatMap((v,i)=>v>size*.9&&v>=lift[i-1]&&v>(lift[i+1]??0)?[(i+1)/60]:[])
          result[f+'Peaks']=peaks
          assert.ok(peaks.length>=2,f+JSON.stringify(peaks));near(peaks[1]-peaks[0],gap,.018)
          near(Math.max(...lift),size,.01);near(value('foreR',3),base,.001)
          // The bag stays in the left hand while the right arm moves.
          for(const d of list)assert.ok(d.hands[0]<.001,f+' moved the bag '+d.hands[0])
        }
      }
      // Kiran has both hands free.
      const kiran=await page.evaluate(()=>walk.residents.service.resolve('city',100063))
      await force(page,id,null);await force(page,kiran,'excited');await step(page,60)
      await page.evaluate(id=>walk.moods.phase(id,0),kiran)
      const both=await film(page,kiran,480)
      for(const d of both)near(d.foreL,d.foreR,.001)
      near(Math.max(...both.map(d=>d.foreL)),.8,.01)
      result.kiran=both.map(d=>[d.foreL,d.foreR])
      result.faint={}
      for(const f of ['scared','angry','excited']){
        await force(page,id,f,.3);await step(page,60)
        const list=await film(page,id,480),e=(.3-.15)/.65
        for(const d of list){assert.equal(d.turn,0);near(d.foreR,table[f][5]*e,.001)}
        result.faint[f]=await page.evaluate(id=>walk.moods.cycle(id)??null,id)
        assert.equal(result.faint[f],null)
      }
      return result
    },
    // Outside the numbered list: Alex carries a bag in the left hand. A mood
    // leans the chest and leaves that hand, and so the bag, where it was.
    async bag({page,go,alex}){
      await go(G)
      const id=await alex(),result={}
      for(const f of feelings){
        await force(page,id,f);await step(page,60)
        const list=await film(page,id,60)
        result[f]=Math.max(...list.map(d=>d.hands[0]))
        assert.ok(result[f]<.001,f+' moved the bag '+result[f])
        assert.ok(list.every(d=>d.hands[1]>.001),f+' never moved the free hand')
      }
      return result
    },
    async 14({page,load,go,alex,shot}){
      const result={}
      // Records Alex until `seconds` after the owner lets go.
      const record=(id,most)=>page.evaluate(([id,most])=>{
        const list=[]
        let ended=0
        for(let i=0;i<most&&ended<60;i++){
          probe.calm(id);walk.step(1/60)
          const f=walk.crowd.encounters.active.get(100064),s=probe.find(100064),npc=s?.actor?.person
          const drawn=probe.rows.get(id)?.at===walk.p.elapsed
          list.push({mode:f?.mode??null,controlled:!!npc?.body?.controlled,delta:drawn?probe.delta(id):null,
            joints:npc&&Object.fromEntries(Object.entries(npc.bones).map(([n,b])=>[n,b.quaternion.toArray()]))})
          if(f||npc?.body?.controlled)ended=0;else ended++
        }
        return list
      },[id,most])
      // A clicked blow lands when the fist meets the body, so a leaning body is
      // met a frame sooner. `hit` and `vehicle` start on the same frame.
      for(const kind of ['blow','hit','vehicle']){
        const runs=[]
        for(const on of [true,false]){
          await load();await go(F)
          const id=await alex()
          await force(page,id,'sad');await page.evaluate(on=>walk.moods.enable(on),on)
          await page.evaluate(id=>{for(let i=0;i<60;i++){probe.calm(id);walk.step(1/60)}},id)
          if(kind==='blow')await page.mouse.click(600,360)
          else if(kind==='hit')await page.evaluate(()=>walk.city.hit(probe.find(100064)))
          else await page.evaluate(()=>walk.crowd.encounters.vehicleHit(probe.find(100064),walk.p.elapsed,6,0))
          runs.push(await record(id,1800))
          if(on)await shot(kind)
        }
        const [on,off]=runs,busy=on.map(r=>!!r.mode||r.controlled),first=busy.indexOf(true),last=busy.lastIndexOf(true)
        assert.ok(first>=0&&last<on.length-1,kind+' never ended')
        let worst=0
        writeFileSync(join(out,'14-'+kind+'-raw.json'),JSON.stringify(runs.map(l=>l.map(r=>[r.mode,r.controlled]))))
        for(let i=first;i<=last;i++){
          // The fist lands after that frame's body was drawn.
          if(on[i].delta&&(i>first||kind!=='blow'))for(const [n,v] of Object.entries(on[i].delta))if(typeof v==='number')assert.equal(v,0,kind+' kept '+n)
          if(kind==='blow')continue
          assert.equal(on[i].mode,off[i].mode)
          for(const n of Object.keys(on[i].joints))on[i].joints[n].forEach((v,k)=>{worst=Math.max(worst,Math.abs(v-off[i].joints[n][k]))})
        }
        const length=off.filter(r=>r.mode||r.controlled).length
        assert.equal(last-first+1,length,kind+' took another time')
        const after=on.slice(last+1)
        result[kind]={modes:[...new Set(on.map(r=>r.mode))],frames:[first,last],worst,after:after.slice(0,60).map(r=>r.delta?.head)}
        assert.equal(worst,0,kind+' differs by '+worst)
        assert.ok(Math.abs(after[0].delta.head)<.02);row(after[55].delta,'sad')
      }
      await load();await go(F)
      const id=await alex()
      await force(page,id,'sad');await step(page,60)
      await page.evaluate(id=>{window.release=walk.moods.hold(id,'R')},id)
      const held=await film(page,id,30)
      for(const d of held){row(d,'sad');assert.equal(d.armR,0);assert.equal(d.foreR,0);assert.ok(d.hands[0]<.001)}
      await page.evaluate(()=>release())
      const freed=await film(page,id,56)
      assert.ok(Math.abs(freed[0].armR)<.01);near(freed.at(-1).armR,.06,.001)
      result.held={during:held.at(-1),after:freed.map(d=>d.armR)}
      await page.keyboard.press('e');await step(page,30)
      result.talk=await page.evaluate(id=>{
        const s=probe.find(100064),p=walk.p
        return {open:!!walk.city.open,hold:walk.crowd.hold,facing:Math.abs(Math.sin((s.a-Math.atan2(s.x-p.x,s.z-p.z))/2)),delta:probe.delta(id)}
      },id)
      await shot('talk');await shot('talk-wide',wideQ)
      assert.equal(result.talk.hold,100064);near(result.talk.facing,0,1e-6);row(result.talk.delta,'sad')
      return result
    },
    async 15({page,shot}){
      const result={},places={L,G,park:[388.976,421.801,Math.atan2(2.2,0),.2],east:[1404,415,0,.17],kitchener:[3840,2050,0,.17]}
      for(const [name,place] of Object.entries(places)){
        const arrived=await page.evaluate(async([x,z,yaw,pitch])=>{
          try{
            if(await walk.go(x,z,yaw,pitch)===false)return 'refused'
            await walk.streaming.drain()
            walk.chase.distance=2.7;walk.chase.place(yaw,pitch);walk.update(0,true)
          }catch(error){return String(error.message??error)}
        },place)
        if(arrived){
          assert.equal(name,'kitchener',arrived);result[name]=arrived;continue
        }
        result[name]=await page.evaluate(()=>{
          const since=new Map(),list=[]
          probe.deep=true
          for(let i=0;i<150;i++){
            for(const {id} of probe.people())if(!since.has(id)){walk.moods.force(id,{sad:.8});since.set(id,i)}
            walk.step(1/60)
          }
          for(const {n,id} of probe.people()){
            const row=probe.rows.get(id),s=probe.find(n)
            if(!row||row.at!==walk.p.elapsed||150-since.get(id)<56)continue
            const owned=walk.moods.expression(id).yielded
            list.push({n,action:s.action,yielded:owned,delta:probe.delta(id),
              seated:s.terrace!==undefined||['seated','study','dining'].includes(s.action),
              hands:Math.max(...row.from.map((h,j)=>Math.hypot(...h.map((v,k)=>v-row.to[j][k]))))})
          }
          probe.deep=false
          return {selected:walk.crowd.selected.length,list}
        })
        await shot(name)
        if(name==='G')await shot(name+'-wide',wideQ)
        const {list}=result[name]
        assert.ok(list.length,name+' has nobody')
        for(const s of list){
          if(s.yielded)continue
          if(s.seated){
            near(s.delta.head,-.28,.01,name+s.n);near(s.delta.chest,-.14,.01,name+s.n);assert.equal(s.delta.spine,0)
            assert.ok(s.hands<.002,name+' '+s.n+' moved a hand '+s.hands)
          }else row(s.delta,'sad',1,name+' '+s.n+' '+s.action)
        }
      }
      return result
    },
    async 16({load,page,go}){
      const result={}
      const everyone=()=>page.evaluate(()=>{for(const {id} of probe.people())walk.moods.force(id,{sad:.8});walk.moods.force('p0003',{sad:.8})})
      const run=(page,on,still)=>page.evaluate(([on,still])=>{
        const list=[],claims=new Set()
        walk.moods.enable(on)
        for(let i=0;i<600;i++){
          // Equal routes make the two runs show the same people at the same places.
          for(const {id} of probe.people()){
            if(walk.moods.read(id).sad!==.8&&on)walk.moods.force(id,{sad:.8})
            if(still&&!claims.has(id)){claims.add(id);walk.moods.service.claim(id,'speed','check')}
          }
          walk.step(1/60);walk.render()
          const {calls,triangles,textures}=walk.info()
          list.push([calls,triangles,textures])
        }
        return list
      },[on,still])
      const runs=[]
      for(const on of [true,false]){
        await load()
        await page.evaluate(()=>walk.clockQA.pin(Date.now(),'Clear'))
        await go(F);await everyone()
        runs.push(await run(page,on,true))
      }
      result.different=runs[0].filter((v,i)=>JSON.stringify(v)!==JSON.stringify(runs[1][i])).length
      result.first=[runs[0][0],runs[1][0]];result.last=[runs[0].at(-1),runs[1].at(-1)]
      await load()
      await page.evaluate(()=>walk.clockQA.pin(Date.now(),'Clear'))
      await go(F);await everyone()
      result.cost=await page.evaluate(()=>{
        // The checks' own wrappers are not part of the feature.
        const before=walk.moods.cost(),names=probe.people().length
        let most=0
        for(let i=0;i<600;i++){const a=walk.moods.cost();walk.step(1/60);most=Math.max(most,walk.moods.cost()-a)}
        return {ms:walk.moods.cost()-before,most,names}
      })
      assert.equal(result.different,0,JSON.stringify([result.first,result.last]))
      assert.ok(result.cost.ms<=180,JSON.stringify(result.cost))
      return result
    },
    async 17({page,go,alex}){
      await go(G)
      const id=await alex(),result={}
      const take=async(label,view,mode)=>{
        const png=await page.evaluate(([view,mode])=>{
          walk.moods.detail(mode)
          walk.moods.view(...view);walk.moods.view(...view)
          return walk.renderer.domElement.toDataURL('image/png')
        },[view,mode])
        const file=join(out,'17-'+label+'.png')
        writeFileSync(file,Buffer.from(png.split(',')[1],'base64'))
        return file
      }
      const target=[46.57,6.54,42.16],away=[7,4,7].map(v=>v/Math.hypot(7,4,7)),cells=[]
      for(const f of feelings){
        await force(page,id,f);await step(page,60)
        for(const metres of [3,12,25,44]){
          const view=[target.map((v,k)=>v+away[k]*metres),target,72],name=f+'-'+metres
          const files=[await take(name+'-auto',view,'auto'),await take(name+'-full',view,'full')]
          const d=await difference(...files)
          let plain
          if(d.max>1){
            await page.evaluate(()=>probe.show('before'))
            plain=await difference(await take(name+'-auto-off',view,'auto'),await take(name+'-full-off',view,'full'))
            await page.evaluate(()=>probe.show('after'))
          }
          result[name]={...d,...plain&&{plain}}
          assert.ok(d.max<=1||plain.max>=d.max&&plain.pixels>=d.pixels,name+JSON.stringify(result[name]))
          cells.push({file:files[0]})
        }
      }
      await page.evaluate(()=>walk.moods.detail('auto'))
      await sheet(join(out,'17-sheet.png'),cells,4,[320,202])
      return result
    }
  }
}

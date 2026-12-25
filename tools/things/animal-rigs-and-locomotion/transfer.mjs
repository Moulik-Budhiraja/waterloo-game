import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'

export async function transfer(page,which,out,jpg,near){
 const save=(name,r)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(r))
 const views=['normal','wide'],assets=['dog','cat','small','hoof','bird']
 const record=(name,frames)=>{
   frames.forEach((f,i)=>jpg(name+'-'+i,f))
   execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','5','-i',resolve(out,name+'-%d.jpg'),'-pix_fmt','yuv420p','-threads','2',resolve(out,name+'.mp4')])
 }
 if(which==='7'||which==='8'){
   const cases=which==='7'?[['strike','dog'],['low','dog'],['again','dog'],...assets.slice(1).map(k=>[k,k]),['airhit','bird']]:
     [['carry','cat'],['lost','cat'],...['Waterloo','Kitchener',''].flatMap(label=>assets.map(asset=>['walk'+label,asset]))]
   for(const [kind,asset] of cases){
     let base
     for(const view of views){
       const name=[kind,asset,view].join('-')
       const r=await page.evaluate(async({kind,asset,view,check})=>{
         const q=walk.animalRigQA,m=q.ownership,c=walk.chase.camera,saved=c.clone()
         const frames=[],trace=[],commands=[],shot=()=>{walk.render();return walk.renderer.domElement.toDataURL('image/jpeg',.93)}
         let close,settled,repeat=false,total=check===7?1400:kind.startsWith('walk')?120:180
         try{
           if(kind.startsWith('walk')){
             await q.reset(8);await m.walk(asset,kind.slice(4))
           }else{
             await capture.prepare({'animal-rigs-and-locomotion':{scenario:kind,check,asset}},138)
             await capture.ready(['animal-rigs-and-locomotion/'+asset])
           }
           if(check===7){
             if(asset==='dog')commands.push(q.request(1))
             if(kind==='airhit')commands.push(q.flight('fly'))
             if(['strike','again'].includes(kind))m.veto(true)
           }else if(!kind.startsWith('walk'))commands.push(m.take())
           for(let tick=1;tick<=total;tick++){
             if(check===8&&!kind.startsWith('walk')&&tick<=60)m.lift(tick/60)
             q.advance(1/120)
             const s=q.observe()
             if(check===7){
               s.parts=m.parts()
               if(tick===(kind==='airhit'?96:30)){
                 const n=asset==='dog'?kind==='low'?59.99:60:undefined
                 commands.push(m.hit(n),m.hit(n))
               }
               if(!settled&&s.state.quiet>=.4-1e-8)settled=tick
               if(settled&&tick===settled+60)m.veto(false)
               if(kind==='again'&&!repeat&&s.state.rising>=.25-1e-8){
                 commands.push(m.hit(undefined,'second'));repeat=true
               }
               if(s.events.some(e=>e.kind==='recovered')||kind==='low'&&tick===120)total=tick
             }else if(!kind.startsWith('walk')){
               if(tick===30)commands.push(m.track())
               if(tick===60){commands.push(await m.reload(kind==='carry'));s.restored=q.observe()}
               if(tick===120&&kind==='carry')m.drop()
             }
             trace.push(s)
             if(tick===1||tick%24===0||tick===total){
               q.record(view,Math.min(1,tick/(check===7?300:total)));frames.push(shot())
             }
             if(view==='normal'&&kind==='strike'&&tick===56){
               q.record('close');close=shot();c.copy(saved)
             }
           }
           q.release();q.release()
           return {frames,trace,commands,close,settled,audit:m.audit()}
         }finally{q.dispose();c.copy(saved)}
       },{kind,asset,view,check:Number(which)})
       const {frames,close,trace,commands,settled,audit}=r
       if(close)jpg('close',close)
       if(kind==='strike'&&view==='wide')jpg('wide',frames[2])
       record(name,frames);delete r.frames;delete r.close;save(name,r)
       const end=trace.at(-1),events=trace.flatMap(t=>[...t.events,...t.restored?.events??[]])
       const of=k=>events.filter(e=>e.kind===k)
       console.log(name,trace.length,settled,events.filter(e=>['fault','brace','down','recovered'].includes(e.kind)).map(e=>[e.kind,e.time,e.part]),audit)
       assert.ok(!audit.active&&!audit.handles&&!audit.pending)
       assert.equal(of('fault').length,0)
       if(which==='7'){
         const [hit,duplicate]=commands.filter(a=>a.before)
         assert.equal(hit.before.length,15);assert.deepEqual(hit.before,hit.after)
         assert.equal(duplicate.result.status,'refused')
         if(asset==='dog'){near(hit.counter[2],kind==='low'?59.99/20:3);assert.deepEqual(hit.counter,duplicate.counter)}
         assert.equal(of('down').length,kind==='again'?2:kind==='low'?0:1)
         if(kind!=='low'){
           assert.ok(settled<=1200);assert.equal(of('recovered').length,1)
           near(of('recovered')[0].time-of('brace').at(-1).time,.9)
           if(kind==='strike')near(of('recovered')[0].time-settled/120,1.4,.009)
           if(kind==='again')assert.equal(of('brace').length,2)
           if(kind==='airhit'){assert.equal(of('landed').length,0);assert.ok(of('end').some(e=>e.part==='interrupted'))}
         }
       }else if(kind.startsWith('walk'))near(end.state.position[0]-end.origin[0],-.5)
       else{
         assert.equal(commands[0],'accepted');assert.deepEqual(commands[1],['refused','accepted'])
         const mark=events.filter(e=>e.part==='turn')
         assert.equal(mark.length,2);near(mark[0].time,.35);near(mark[1].time,.45)
         near(trace[59].state.position[1]-end.origin[1],.65)
         assert.deepEqual(trace[59].state.position,trace[59].restored.state.position)
         assert.equal(trace[59].restored.state.mode,kind==='carry'?'carried':'fall')
         assert.equal(of('miss').length,1);assert.equal(end.state.mode,'ground')
       }
       const replay=JSON.stringify(trace,(k,v)=>k==='generation'?undefined:v)
       if(base)assert.ok(base===replay,'view mismatch '+name)
       base=replay
     }
   }
   if(which==='8'){
     const audit=await page.evaluate(async()=>{
       const q=walk.animalRigQA,m=q.ownership,levels=m.levels(),unsupported=[]
       await q.reset(8)
       for(const {id,level} of levels){
         try{await m.walk('cat',id,level);q.advance(1/120)}
         catch{unsupported.push({id,level})}finally{q.release()}
       }
       q.dispose();return {levels,unsupported}
     })
     save('registry',audit);console.log(audit);assert.equal(audit.unsupported.length,0)
   }
 }
 if(which==='9'){
   const paired=[]
   for(let pair=0;pair<3;pair++){
     const samples=[]
     for(const loaded of [false,true]){
       const pass=await page.evaluate(async loaded=>{
         const {animalRigQA:q,p,phys,update}=walk,m=q.ownership
         // The capture harness pins the instance clock. Use the native timer
         // only around the measured batch, leaving the game's clock untouched.
         const now=Performance.prototype.now.bind(performance)
         walk.controls.clear()
         p.phase=p.elapsed=0;update(0,true)
         await q.reset(9)
         const grid=[]
         for(let x=-6;x<=6;x++)for(let z=-9;z<=-2;z++){
           const a=p.x+x,b=p.z+z,y=phys.height(a,b)
           grid.push([y,phys.blocked(a,y+.18,b,.3,1.6),phys.wet(a,b)])
         }
         const costs=loaded?await m.batch(0):[]
         const samples=[]
         m.timing(true)
         for(let i=0;i<21;i++){
           const start=now()
           for(let j=0;j<10;j++)update(1/60)
           if(i)samples.push((now()-start)/10)
         }
         m.timing(false)
         samples.sort((a,b)=>a-b)
         const end=m.group(),ys=grid.map(v=>v[0])
         q.dispose();q.dispose()
         return {samples,median:samples[9],p95:samples[18],end,costs,elapsed:p.elapsed,x:p.x,y:p.y,
           height:[Math.min(...ys),Math.max(...ys)],blocked:grid.filter(v=>v[1]).length,wet:grid.filter(v=>v[2]).length,audit:m.audit()}
       },loaded)
       save('cost-'+pair+'-'+loaded,pass)
       console.log(pair,loaded,pass.median,pass.p95,pass.elapsed,pass.height,pass.blocked,pass.wet,pass.end.map(s=>s.position[0]-pass.x))
       assert.ok(pass.median>0);near(pass.elapsed,3.5);assert.equal(pass.blocked+pass.wet,0)
       for(const s of pass.end)near(s.position[0]-pass.x,.75)
       assert.equal(pass.audit.handles+pass.audit.active+pass.audit.pending,0)
       samples.push(pass)
     }
     paired.push(['median','p95'].map(k=>samples[1][k]-samples[0][k]))
   }
   const added=[0,1].map(i=>paired.map(p=>p[i]).sort((a,b)=>a-b)[1])
   console.log('added',added);save('paired',{paired,added,within:added[0]<=2&&added[1]<=4})
   const result=await page.evaluate(async()=>{
     const {animalRigQA:q,chase,renderer}=walk,m=q.ownership,c=chase.camera,saved=c.clone()
     const scratch=document.createElement('canvas');scratch.width=960;scratch.height=600
     const ctx=scratch.getContext('2d',{willReadFrequently:true}),base={},images={},diff={},costs=[]
     for(const detail of [0,1,2]){
       await q.reset(9);costs.push(await m.batch(detail));q.advance(1)
       for(const view of ['normal','wide','end']){
         c.copy(saved);if(view!=='normal')q.record('wide',view==='end'?1:0)
         walk.render();ctx.drawImage(renderer.domElement,0,0)
         const pix=ctx.getImageData(0,0,960,600).data
         images[view+detail]=scratch.toDataURL('image/jpeg',.94)
         if(!detail)base[view]=pix
         else{
           let peak=0,changed=0
           for(let i=0;i<pix.length;i++){const d=Math.abs(pix[i]-base[view][i]);peak=Math.max(peak,d);if(d)changed++}
           diff[view+detail]={peak,changed}
         }
       }
       q.dispose();c.copy(saved)
     }
     return {images,diff,costs}
   })
   for(const [name,image] of Object.entries(result.images))jpg(name,image)
   delete result.images;save('comparison',result);console.log(result.diff,result.costs[0])
   for(const d of Object.values(result.diff))assert.ok(d.peak<=1)
   for(const view of views){
     const {frames,trace}=await page.evaluate(async view=>{
       const q=walk.animalRigQA,m=q.ownership,c=walk.chase.camera,saved=c.clone(),frames=[],trace=[]
       await q.reset(9);await m.batch(0)
       for(let i=1;i<=420;i++){
         q.advance(1/120);trace.push(m.group())
         if(i%24===0||i===420){q.record(view,i/420);walk.render();frames.push(walk.renderer.domElement.toDataURL('image/jpeg',.93))}
       }
       q.dispose();c.copy(saved);return {frames,trace}
     },view)
     save('five-'+view,trace);record('five-'+view,frames)
   }
 }
}

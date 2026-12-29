// This function is serialized by Playwright. Keep every fixture input local.
export async function replay({check,view,variant,key,images=true}){
  const q=window.dogBreedsQA,c=walk.chase.camera,original=c.clone()
  const rows=[1,2,4,5,11,12,23,27],views=[],inputs=[],samples=[]
  const assert=(ok,label)=>{if(!ok)throw Error(key+' '+label)}
  const near=(value,expected)=>assert(Math.abs(value-expected)<.001,value+' != '+expected)
  const input=(method,...args)=>{
    inputs.push([q.observe().time,method,...args])
    return q[method](...args)
  }
  async function snap(label,angle=view,end=1.5){
    const state=q.observe(),name=key+'-'+label
    c.copy(original)
    views.push({name,...q.record(angle,state.time/end)})
    if(images){
      walk.render()
      await window.storeDog(name,walk.renderer.domElement.toDataURL('image/jpeg',.96))
    }
    c.copy(original)
  }
  const ids=[],mobile=variant==='mobile',n=mobile?7:8
  async function team(){
    input('mobile',mobile)
    for(let i=0;i<n;i++){
      const id='proof/'+i
      ids.push(id)
      input('stage',[{id,row:rows[i]}],[{position:[-3.6+i%4*2.4,.25,i<4?-4:-7],collar:true,party:i>=(mobile?1:2)}])
    }
    await Promise.all(ids.map(id=>q.ready(id)))
    assert(q.observe().owners===n,'team size')
  }
  const move=v=>ids.forEach(id=>input('move',id,[v,0,0]))
  function positions(dx){
    const {origin,states}=q.observe()
    states.slice(0,n).forEach(({position},i)=>near(position[0]-origin[0],-3.6+i%4*2.4+dx))
  }
  try{
    await q.reset(check,138)
    if(check===5){
      const show=async options=>{
        const r=await input('walkSlot',options)
        samples.push(r)
        return r
      }
      const delayed=variant==='late',available=variant!=='absent'
      input('force',{type:0})
      if(delayed)input('gate','file','hold')
      const a=await show({district:variant,available,wait:!delayed})
      const verify=(w,row,x)=>{
        assert(w.visible===1&&w.owners===1&&w.record.row===row&&!w.legacy&&w.children===3,'slot ownership')
        near(w.lead,0);near(w.hand,0)
        const {origin}=q.observe()
        near(w.root[0]-origin[0],x);near(w.root[1]-origin[1],.25);near(w.root[2]-origin[2],-5)
      }
      if(!available)assert(!a.visible&&!a.owners,'unavailable')
      else if(!delayed)verify(a,1,-1)
      await snap('start')
      q.advance(.50)
      const mid=q.observe().walk
      samples.push(mid)
      if(available&&!delayed)verify(mid,1,-.5)
      await snap('close','close')
      await snap('moving')
      q.advance(.20)
      if(available&&!delayed)verify(q.observe().walk,1,-.30)
      q.advance(.25)
      if(available&&!delayed){
        const same=await show({tag:209})
        assert(same.id===a.id,'handler changed dog')
        verify(same,1,-.30)
      }
      assert(!(await show({available:false})).owners,'release')
      q.advance(.05)
      if(delayed)input('gate','file','bypass')
      input('force',{type:250})
      const b=await show({slot:1,restart:true,available})
      if(delayed)input('gate','file','resume')
      if(available){verify(b,4,-.30);assert(b.id!==a.id,'slot identity')}
      q.advance(.5)
      if(available)verify(q.observe().walk,4,-.30)
      else assert(!q.observe().walk.visible,'unavailable replacement')
      await snap('end')
      await snap('replacement','close')
      for(let i=0;i<2;i++)assert(!(await show({available:false})).owners,'leaked slot')
    }else if(check===6){
      await team()
      await snap('start')
      q.advance(.25)
      const id='proof/'+n
      input('stage',[{id,row:1}],[{position:[-3.6,.25,-4]}])
      assert(q.status(id)==='capacity'&&q.observe().roots===n,'capacity')
      move(.5)
      q.advance(.25)
      await snap('close','close')
      samples.push(q.observe())
      if(images)samples.push(await q.passes(walk.renderer))
      q.advance(.75)
      positions(.5)
      move(0)
      input('release',ids[0]);input('release',ids[0])
      await q.ready(id)
      ids.push(id)
      q.advance(.25)
      const state=q.observe()
      assert(state.owners===n&&state.roots===n,'admission')
      near(state.states.at(-1).position[0]-state.origin[0],-3.6)
      await snap('end')
    }else if(check===7){
      const teamView=variant==='team'
      if(teamView)await team()
      else{
        const id='proof',rescue=variant==='rescue',row=Number(variant)
        ids.push(id)
        const parents=(rescue?[12,13,16,20]:[variant==='labmix'?1:2,5]).map(row=>({row,parts:1}))
        const draws=rescue?{ear:0,split:0,face:2,'sock/l':0,'sock/r':1,pattern:3}:
          {doodleHair:variant==='labmix'?0:1,pattern:0}
        input('stage',[row?{id,row}:{id,parents,kind:rescue?'unknown':'doodle',draws}])
        await q.ready(id)
      }
      if(teamView)q.advance(.25)
      move(teamView?.5:1)
      q.advance(teamView?.25:.5)
      for(const [angle,t] of teamView?[['flight',0]]:[['follow',0],['close',0],['wide',0],['wide',1],['flight',0]]){
        c.copy(original)
        views.push(q.record(angle,t))
        const sample=q.freezeLight(walk.renderer)
        samples.push({angle,t,...sample})
        assert(sample.delta<=1&&!sample.mismatch,'pixel difference '+JSON.stringify(samples.at(-1)))
      }
      c.copy(original)
      if(!teamView)await snap('close','close')
      q.advance(teamView?.75:.2)
      move(0)
      q.advance(.25)
    }else if(check===8){
      if(variant!=='empty'){await team();move(.5)}
      await snap('start',view,44/60)
      q.timing(true)
      const now=performance.now.bind(performance)
      const batches=[]
      try{
        for(let i=0;i<11;i++){
          const t=now()
          for(let j=0;j<4;j++)walk.update(1/60)
          batches.push((now()-t)/4)
        }
      }finally{q.timing(false)}
      const sorted=batches.slice(1).sort((a,b)=>a-b)
      samples.push({batches,sorted,median:sorted[4],maximum:sorted[9]})
      near(q.observe().time,44/60)
      if(ids.length)positions(22/60)
      await snap('end',view,44/60)
    }
    const final=q.observe()
    for(const id of ids){input('release',id);input('release',id)}
    const {roots,owners,handles,pending,binding,users}=q.observe()
    assert(!(roots||owners||handles||pending||binding||users),'leak')
    return {inputs,samples,views,final,cleanup:{roots,owners,handles,pending,binding,users}}
  }finally{q.dispose();c.copy(original)}
}

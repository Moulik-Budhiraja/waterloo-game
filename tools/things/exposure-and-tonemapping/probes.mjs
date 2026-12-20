// Executed in the isolated loopback page, on the same shaders as the scene.
export function probes(which){
  const qa=window.exposureQA,results=[]
  function near(v,n,t=.002){
    if(!Number.isFinite(v)||Math.abs(v-n)>t)throw Error('Expected '+n+' got '+v+' (tolerance '+t+')')
  }
  function red(image,x,y){return image[((539-y)*960+x)*4]}
  for(const [id,primary] of [['copyC',true],['copyW',false]]){
    const test=(t,grey,other={})=>qa.probe({id,seconds:t,primary},{grey,...other})
    const reset=()=>qa.forget(id)
    if(which===3){
      for(const rate of [30,60,0]){
        reset()
        const start=test(0,.72)
        near(start.values[2],-1)
        let serial=1,last=-1
        for(const [duration,grey,T,offset,endpoint] of [[14/30,.045,1,0,.8],[7/30,.72,-1,14/30,-.82]]){
          const steps=rate?Math.round(duration*rate):1
          for(let i=1;i<=steps;i++){
            const t=offset+duration*i/steps
            const a=test(t,grey),b=test(t,grey)
            near(a.values[1],T)
            near(a.serial,++serial,0);near(a.serial,b.serial,0)
            near(a.values[2],b.values[2],0)
            if((a.values[2]-last)*(T-a.values[2])<0)throw Error('Overshoot')
            last=a.values[2]
          }
          near(last,endpoint)
          results.push({id,rate,serial,endpoint:last})
        }
      }
      for(const [field,point,L,T] of [[0,undefined,-4,1.5],[null,undefined,-8,0],
        [null,[495,255,.18],0,0],[.01125,[15,15,.72],-4+6/736,1.5]]){
        reset()
        for(const t of [0,1]){
          const {values}=test(t,field,{point})
          near(values[0],L);near(values[1],T);near(values[2],T)
          results.push({id,field,point,t,values})
        }
        if(field===null&&!point)near(test(1.01,.72).values[2],-1)
      }
      reset()
      near(test(0,.18).values[2],0)
      near(test(1,.72,{flash:.132}).values[2],0)
      near(test(2,.72).values[2],0)
      const after=test(2+7/30,.72).values
      near(after[2],-.9)
      results.push({id,after})
    }else{
      const codes=[]
      for(const [value,code] of [[0,0],[.01,33],[.18,131],[1,208],[4,240],[16,251]]){
        reset()
        test(0,value,{manual:true,bloom:false})
        const actual=red(qa.display(),480,270)
        near(actual,code,1)
        codes.push(actual)
      }
      for(const [x,y] of [[480,270],[0,0]]){
        reset()
        const trace=[]
        for(const [i,peak] of [1.25,5.25,0].entries()){
          test(i/30,0,{manual:true,point:[x,539-y,peak]})
          const image=qa.bloom(),values=[]
          for(const [dx,weight] of [[0,x?70:163],[1,x?56:93],[4,1],[5,0]]){
            const actual=red(image,x+dx,y)
            near(actual,i===1?.32*weight*(y?70:163)/65536:0,.0001)
            values.push(actual)
          }
          near(red(image,959,539),0,.0001)
          trace.push(values)
        }
        results.push({id,codes,x,y,trace})
      }
    }
    reset()
  }
  const gl=walk.renderer.getContext()
  near(gl.getError(),0,0)
  return results
}

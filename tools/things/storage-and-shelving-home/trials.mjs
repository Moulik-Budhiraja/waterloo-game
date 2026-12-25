import {box} from '../../../src/things/storage-and-shelving-home/fixture.ts'

// Each branch starts from the same empty catalogue placement. Adjacent
// providers submit proposals only. Refusals must never change the mesh.
export function trials(id,key){
 const steps=[]
 const check=(ms,expected,controls={},extra={})=>steps.push({ms,expected,controls,extra})
 if(id===1){
  check(100,true,{gap:1});check(200,false,{gap:2});check(300,false,{gap:-1});check(400,false,{exit:false})
  if(key==='console')for(const z of [900,899])
   check(z===900?500:600,z===900,{obstacles:[box('wall',[0,1000,z+50],[3000,2000,100])]})
 }else{
  if(key==='wall'){
   const tv={feet:[15000,15000],approved:true,cable:2000,outlet:true,plug:[24,28],sight:Array(5).fill(true),seat:true}
   check(100,true,{},{tv})
   check(200,false,{},{tv:{...tv,feet:[15001,14999]}})
   check(300,false,{},{tv:{...tv,cable:2001}})
  }
  if(key==='study'||key==='display'){
   check(100,true)
   check(200,false,{height:1176},{frequent:['bay-0'],transfer:true,turn:true})
  }
  if(key==='shoe'||key==='boot')check(400,key==='boot',{},{load:{bay:'bay-0',size:[300,290,310],grams:2000,margin:0}})
  if(key==='wire'||key==='deep')check(500,key==='deep',{},{load:{bay:'bay-0',size:[560,280,390],grams:1400,margin:5}})
  if(key==='narrow'||key==='china'){
   const [w,d]=key==='china'?[1200,420]:[800,360],t=(w/2-4)/Math.sqrt(8)
   check(600,true)
   for(const side of [-1,1])for(const y of [650,1100])
    check(600,false,{obstacles:[box('chair',[side*(w/2-2-t),y,d/2+t],[20,20,20])]})
  }
 }
 return steps
}

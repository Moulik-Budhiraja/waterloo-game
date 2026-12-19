export async function memoryCheck(){
 const {perception:q,response:r,residents:api}=walk,m=api.service,s=q.installed
 const [c]=r.cases,[a,b]=r.witnesses
 const [A,B,C,D]=['A','B','owner12','runner'].map(k=>q.ids.get(k))
 const notes=id=>m.recall(id,{kind:'perception'})
 const original=notes(B)[0],handle=JSON.parse(original.outcome).handle
 const fields=['heard','visible','name','contact']
 function check(ok,label){if(!ok)throw Error(label)}
 const account=s.account(B,handle,fields)
 check(account.heard&&!account.visible&&!account.name&&!account.contact,'sound redaction')
 const delivery={kind:'report',id:'first',time:5,confirmed:false}
 const count=notes(C).length
 check(!s.relay(B,C,handle,fields,delivery)&&notes(C).length===count,'interruption')
 delivery.confirmed=true
 const second=s.relay(B,C,handle,fields,delivery)
 check(second&&!s.relay(B,C,handle,fields,delivery)&&notes(C).length===count+1,'delivery')
 const third=s.relay(C,D,second,fields,{...delivery,id:'second',time:6})
 for(const [who,key,source] of [[C,second,B],[D,third,C]]){
  const got=s.account(who,key,fields)
  check(got.channel==='retelling'&&got.origin===B&&got.source===source&&got.heard&&!got.visible,'attribution')
 }
 const change=s.correct(B,handle,['heard'],7)
 check(s.account(B,change,fields).corrects===original.sequence&&JSON.stringify(notes(B).at(-1))===JSON.stringify(original),'correction')
 r.now=fixture.start+60
 check(!r.recall(c,b,'heard')&&r.recall(c,a,'contact')&&s.account(B,handle,fields).heard,'aged recall')
 const saved=c.reports.map(({time,...note})=>({...note,age:r.now-time}))
 for(const key of ['custody','pendingReturn']){
  const state=new walk.city.state.constructor({getItem:()=>null,setItem(){}})
  state.data[key]={index:12,pose:r.player,officer:r.officer,trail:[],bag:true,other:{index:10,age:60,severity:2,reports:structuredClone(saved),corrected:true}}
  const restored=new r.constructor(r.phys,undefined,state)
  const off=q.responseLink(m,restored),before=JSON.stringify([m.recall(A,{case:c.bag}),m.recall(B,{case:c.bag})])
  restored.restore();restored.restore()
  const [case0]=restored.cases
  check(case0.since===-60&&case0.reports.length===3&&!restored.recall(case0,restored.witnesses[1],'heard')&&
   restored.recall(case0,restored.witnesses[0],'contact')?.time===-60,'restore '+key)
  check(JSON.stringify([m.recall(A,{case:c.bag}),m.recall(B,{case:c.bag})])===before,'duplicate restore '+key)
  off()
 }
 const key='waterloo.thing.1.resident-model',prior=localStorage.getItem(key)
 const mark=m.serial('perception')
 const commit=m.commit
 let stale=0
 m.commit=(owner,serial,expected,...rest)=>{
  if(owner==='perception'&&!stale++){expected[B]--}
  return commit(owner,serial,expected,...rest)
 }
 api.injectFault()
 const correction=s.correct(B,handle,['heard'],8)
 m.commit=commit
 check(correction&&stale===2&&m.serial('perception')===mark+1&&localStorage.getItem(key)===prior,'denied checkpoint')
 const retry=s.correct(A,JSON.parse(notes(A)[0].outcome).handle,['visible'],9)
 check(retry&&m.serial('perception')===mark+2&&localStorage.getItem(key)!==prior&&api.status()==='durable','retry')
 const old=q.service()
 let late=0,release
 old.listen('test',undefined,()=>late++)
 old.track('test',()=>({world:'waterloo',x:0,y:0,z:1,yaw:0}))
 const pending=old.delayed({owner:'late',serial:1,time:0,world:'waterloo',revision:1,points:[{x:0,y:1.38,z:0,role:'motion'}]},
  new Promise(resolve=>release=resolve))
 old.stop();old.stop();q.restart();release({revision:1,scene:{hits:()=>[],light:()=>1}})
 check((await pending).status==='disposed'&&!late&&!old.active,'late scene')
 return {account,relays:2,correction:change,aged:[.15,.45],restores:2,stale,retry,late}
}

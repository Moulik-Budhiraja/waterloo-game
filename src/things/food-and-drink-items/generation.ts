// Driven only by simulation time. Deadlines include every dependency from
// manifest through the final grip registration. No timers survive disposal.
type Resource={release():void}
type Job<T>={key:string,revision:number,generation:number,attempt:number,at:number,retry:boolean,
 controller?:AbortController,load:(signal:AbortSignal)=>Promise<T>,resolve:(value:number)=>void,reject:(error:Error)=>void}
const abort=()=>new DOMException('Serving superseded','AbortError')
export type Notice={id?:string,dose?:import('./state.ts').Dose,sequence?:number,event:string,key:string,time:number,generation:number,reason?:string}
export class Generation<T extends Resource>{
 private serial=0
 private next:()=>number
 private time=0
 private job?:Job<T>
 current?:{key:string,revision:number,generation:number,value:T}
 private publish:(event:Notice)=>void
 constructor(publish:(e:Notice)=>void,next=()=>++this.serial){this.publish=publish;this.next=next}
 private emit(j:{key:string,generation:number},event:string,reason?:string){
  this.publish({key:j.key,generation:j.generation,time:this.time,event,...(reason?{reason}:{})})
 }
 private cancel(){
  const j=this.job
  this.job=undefined
  if(j){j.controller?.abort();j.reject(abort())}
 }
 start(key:string,revision:number,load:Job<T>['load']){
  this.cancel()
  if(this.current&&(this.current.key!==key||this.current.revision!==revision))this.release()
  return new Promise<number>((resolve,reject)=>{
   const j=this.job={key,revision,generation:this.next(),attempt:0,at:this.time,retry:false,load,resolve,reject}
   this.request(j)
  })
 }
 private request(j:Job<T>){
  const c=j.controller=new AbortController()
  j.at=this.time+8;j.retry=false;j.attempt++
  this.emit(j,'loading')
  const valid=()=>this.job===j&&j.controller===c&&!c.signal.aborted
  const reject=(e:unknown)=>{if(valid())this.failure(j,String(e))}
  try{
   j.load(c.signal).then(value=>{
    if(!valid()){value.release();this.emit(j,'stale');return}
    const old=this.current
    this.current={key:j.key,revision:j.revision,generation:j.generation,value}
    this.job=undefined
    old?.value.release()
    j.resolve(j.generation)
    this.emit(j,'ready')
   },reject)
  }catch(e){reject(e)}
 }
 private failure(j:Job<T>,reason:string){
  j.controller?.abort()
  if(j.attempt===1){
   j.retry=true;j.at=this.time+2
   this.emit(j,'retry',reason)
  }else{
   this.job=undefined
   j.reject(Error(reason));this.emit(j,'unavailable',reason)
  }
 }
 advance(time:number){
  if(!Number.isFinite(time)||time<this.time)throw Error('Invalid load clock')
  while(this.job&&this.job.at<=time){
   this.time=this.job.at
   if(this.job.retry)this.request(this.job)
   else this.failure(this.job,'timeout')
  }
  this.time=time
 }
 release(){
  this.cancel()
  const old=this.current
  this.current=undefined
  if(old){old.value.release();this.emit(old,'released')}
 }
}

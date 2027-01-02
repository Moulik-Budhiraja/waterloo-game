import type {PackedTile,Setup,TileRequest} from './transfer.ts'

// The build names the script after its contents. A tab left open across a
// deployment then fails to load a newer worker and compiles here instead,
// rather than mixing two layouts of the same tile.
declare const __GROUND_WORKER__:string
const script=typeof __GROUND_WORKER__==='undefined'?undefined:__GROUND_WORKER__

type Reply={ready:true}|{id:number,tile?:PackedTile,error?:string}
type Job={id:number,request:TileRequest,wanted:()=>boolean,resolve:(tile?:PackedTile)=>void,sent?:boolean,done?:boolean,tile?:PackedTile}
type Member={worker:Worker,ready:boolean,job?:Job,quiet:number}

// Most processors report two threads for each core, and the game and its
// GPU driver need one core. Every worker also warms up its own copy of the
// compiler and holds 60 to 90 MB while it runs, so a fourth one costs more
// than it saves. Touch devices have less memory to lend.
export function crewSize(mobile:boolean,cores=navigator.hardwareConcurrency||2){
 return Math.min(mobile?2:3,cores>>1)
}

// Compile survey tiles on other threads. Every request settles, in the
// order it was made, with a tile or with undefined. Undefined always means
// the same thing to the caller: compile it on this thread if still needed.
export class TileWorkers{
 private crew:Member[]=[]
 private line:Job[]=[]
 private setup?:Setup
 private serial=0
 private faults=0
 private rest=0
 private timer?:ReturnType<typeof setInterval>
 readonly size:number
 private launch:()=>Worker
 constructor(size:number,launch=()=>new Worker(script!,{type:'module'})){this.size=size;this.launch=launch}
 static start(mobile:boolean){
  const size=crewSize(mobile)
  if(!script||typeof Worker==='undefined'||size<1)return
  const workers=new TileWorkers(size)
  // Fetch and compile the script while the city itself downloads.
  if(workers.boots)workers.guard(()=>{while(workers.crew.length<size)workers.hire()})
  return workers
 }
 // One worker is no faster than this thread, which has nothing else to do
 // behind the loading screen. Alone, it only serves travel and walking.
 get boots(){return this.size>1}
 stats(){return {workers:this.crew.length,waiting:this.line.length,faults:this.faults}}
 prepare(setup:Setup){
  this.setup=setup
  this.guard(()=>{for(const {worker} of this.crew)worker.postMessage({setup})})
 }
 build(request:TileRequest,wanted:()=>boolean){
  // Two failures are not bad luck. Stop trying for this visit.
  if(!this.setup||this.faults>1)return
  return new Promise<PackedTile|undefined>(resolve=>{
   this.line.push({id:++this.serial,request,wanted,resolve})
   this.pump()
  })
 }
 stop(){
  for(const {worker} of this.crew){worker.onmessage=worker.onerror=worker.onmessageerror=null;worker.terminate()}
  this.crew=[]
  clearInterval(this.timer);this.timer=undefined
  for(const job of this.line)job.done=true
  this.settle()
 }
 private guard(work:()=>void){try{work()}catch(error){this.fail(error)}}
 private fail(error:unknown){
  this.faults++
  console.warn('Terrain worker',error)
  this.stop()
 }
 private hire(){
  const worker=this.launch(),member:Member={worker,ready:false,quiet:0}
  this.crew.push(member)
  this.timer??=setInterval(()=>this.tick(),1000)
  worker.onerror=e=>{e.preventDefault?.();this.fail(e.message||'failed to load')}
  worker.onmessageerror=()=>this.fail('unreadable tile')
  worker.onmessage=({data}:MessageEvent<Reply>)=>{
   member.quiet=0
   if('ready' in data){member.ready=true;return}
   const job=member.job
   if(job?.id!==data.id)return
   member.job=undefined
   job.done=true;job.tile=data.tile
   // The caller repeats a rejected tile, so a real fault surfaces there.
   if(data.error)console.warn('Terrain worker',job.request.key,data.error)
   this.pump()
  }
  if(this.setup)worker.postMessage({setup:this.setup})
  return member
 }
 private pump(){
  this.guard(()=>{
   for(const job of this.line){
    if(job.sent||job.done)continue
    // A tile left behind by a turn or a cancelled journey costs nothing.
    if(!job.wanted()){job.done=true;continue}
    const free=this.crew.find(m=>!m.job)??(this.crew.length<this.size?this.hire():undefined)
    if(!free)break
    free.job=job;free.quiet=0;job.sent=true
    free.worker.postMessage({id:job.id,request:job.request})
   }
  })
  this.settle()
 }
 // Tiles join the scene in the order they were asked for, however long
 // each one took, so their materials sort the same on every visit.
 private settle(){
  while(this.line[0]?.done){
   const {resolve,tile}=this.line.shift()!
   resolve(tile)
  }
 }
 // Count turns of this thread's own clock, not time. A long frame or a
 // sleeping laptop is one turn and never looks like a stuck worker.
 private tick(){
  // Give that memory back soon after the last tile. A walk reaches the
  // next one much later, and restarts only as many workers as it needs.
  // Before the first tile they just wait for a slow download of the city.
  this.rest=this.line.length||!this.serial?0:this.rest+1
  if(this.rest>=3){this.stop();return}
  // A script still missing when its first tile is due has stalled, and the
  // player is waiting behind the loading screen.
  for(const m of this.crew)if(m.job&&++m.quiet>=(m.ready?10:3)){this.fail('no reply for '+m.job.request.key);return}
 }
}

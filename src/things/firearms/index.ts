import {bucket} from '../material-library/catalog.ts'

const rows=[
  ['ridge',1098.55,185,65,3039,'hill',3,5,'deep'],
  ['field',1155.7,190,62,3005,'shell',4,6,'broad'],
  ['club',939.8,162,54,2223,'rim',10,1,'thin'],
  ['duty',189,139,34,695,'short',17,4,'snap'],
  ['watch',800,275,85,2900,'patrol',30,2,'sharp'],
  ['compact',185,128,34,670,'short',15,5,'bright']
] as const
const guns=Object.freeze(rows.map(([key,length,height,width,empty,ammo,places,pitch,report])=>
  Object.freeze({key,length,height,width,empty,ammo,places,pitch,report,magazine:key==='field'?null:'box-'+key})))
export const keys=Object.freeze([...guns.map(g=>g.key),...guns.flatMap(g=>g.magazine?[g.magazine]:[]),
  ...['hill','shell','rim','short','patrol'].flatMap(k=>[k,k+'-spent']),'holster','short-case','long-case','key'])
export const service=Object.freeze({version:1,catalogue:()=>guns,describe:(key:string)=>guns.find(g=>g.key===key)})
export function finish(value:number){
  if(!Number.isInteger(value)||value<0||value>99)throw Error('Invalid wear bucket')
  return bucket(value)
}

type Binding={release():void}
export class Replacement<T extends Binding>{
  current?:T
  pending?:AbortController
  deadline=Infinity
  trace:string[]=[]
  private request?:(signal:AbortSignal)=>Promise<T>
  private retry=false
  start(at:number,load:(signal:AbortSignal)=>Promise<T>){
    this.pending?.abort()
    this.request=load
    this.retry=false
    this.launch(at)
  }
  private launch(at:number){
    const token=this.pending=new AbortController()
    this.deadline=at+8
    this.trace.push(this.retry?'retry':'start')
    this.request!(token.signal).then(next=>{
      if(token.signal.aborted||token!==this.pending){next.release();return}
      this.pending=undefined
      this.deadline=Infinity
      this.current?.release()
      this.current=next
      this.trace.push('ready')
    },()=>{if(token===this.pending)this.fail(at+8)})
  }
  private fail(at:number){
    const token=this.pending
    this.pending=undefined
    token?.abort()
    this.trace.push(this.retry?'failed':'timeout')
    this.deadline=this.retry?Infinity:at+2
  }
  advanceTo(at:number){
    while(Number.isFinite(at)&&at>=this.deadline){
      if(this.pending)this.fail(this.deadline)
      else{this.retry=true;this.launch(this.deadline)}
    }
  }
  dispose(){
    this.pending?.abort()
    this.pending=undefined
    this.deadline=Infinity
    this.current?.release()
    this.current=undefined
    this.request=undefined
  }
}

export function compare(a:Uint8Array,b:Uint8Array,mask:Uint8Array,other:Uint8Array){
  if(a.length!==b.length||mask.length!==other.length||a.length!==mask.length*4)throw Error('Frame size')
  let pixels=0,changed=0,delta=0
  for(let i=0;i<mask.length;i++){
    if(mask[i])pixels++
    if(!!mask[i]!==!!other[i])changed++
    for(let j=4*i;j<4*i+3;j++)delta=Math.max(delta,Math.abs(a[j]-b[j]))
  }
  return {pixels,changed,delta,match:pixels>0&&changed===0&&delta<=2}
}

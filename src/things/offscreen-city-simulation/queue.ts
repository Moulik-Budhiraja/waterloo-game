export type Deadline={time:number,owner:string,id:string,sequence:number}
export type Queue={heap:Deadline[],index:Map<string,number>}
export const queue=():Queue=>({heap:[],index:new Map()})
const ascii=(a:string,b:string)=>a<b?-1:a>b?1:0
function before(a:Deadline,b:Deadline){
 return (a.time-b.time||ascii(a.owner,b.owner)||ascii(a.id,b.id)||a.sequence-b.sequence)<0
}

// One removable handle per active unit. Equal integer publication times
// retain the order of the exact crossings within that millisecond.
export function schedule(q:Queue,id:string,entry?:Deadline){
 const {heap,index}=q
 let i=index.get(id)??heap.length
 if(!entry){
  if(i===heap.length)return
  entry=heap.pop()!
  index.delete(id)
  if(i===heap.length)return
 }
 const put=(i:number,d:Deadline)=>{heap[i]=d;index.set(d.id,i)}
 while(i&&before(entry,heap[(i-1)>>1])){
  put(i,heap[(i-1)>>1]);i=(i-1)>>1
 }
 while(i*2+1<heap.length){
  let child=i*2+1
  if(child+1<heap.length&&before(heap[child+1],heap[child]))child++
  if(!before(heap[child],entry))break
  put(i,heap[child]);i=child
 }
 put(i,entry)
}

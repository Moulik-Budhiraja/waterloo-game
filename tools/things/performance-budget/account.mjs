export function natural(n){
 if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid count '+n)
 return n
}
export function triangles(mode,count,instances=1,restarts=[]){
 natural(count);natural(instances)
 if(!Number.isInteger(mode)||mode<0||mode>6)throw Error('Unsupported primitive '+mode)
 if(mode<4)return 0
 let start=0,total=0
 for(const end of [...restarts,count]){
   const n=natural(end-start)
   total+=mode===4?Math.floor(n/3):Math.max(0,n-2)
   start=end+1
 }
 return natural(total*instances)
}

// Sized WebGL2 formats. Compressed formats are accounted in whole blocks per layer.
const formats=new Map()
function group(bytes,ids,w=1,h=w){
 for(const id of ids)formats.set(id,[bytes,w,h])
}
group(1,[0x8229,0x8f94,0x8231,0x8232,0x1906,0x1909,0x1903])
group(2,[0x822b,0x8f95,0x8237,0x8238,0x822d,0x8233,0x8234,0x8056,0x8057,0x8d62,0x81a5,0x190a])
group(3,[0x8051,0x8c41,0x8f96,0x8d8f,0x8d7d,0x1907,0x81a6])
group(4,[0x8058,0x8c43,0x8f97,0x8d8e,0x8d7c,0x8059,0x906f,0x8c3a,0x8c3d,0x822e,0x8235,0x8236,0x822f,0x8239,0x823a,0x88f0,0x8cac,0x1908])
group(6,[0x881b,0x8d89,0x8d77])
group(8,[0x881a,0x8d88,0x8d76,0x8230,0x823b,0x823c,0x8cad])
group(12,[0x8815,0x8d83,0x8d71])
group(16,[0x8814,0x8d82,0x8d70])
group(8,[0x9270,0x9271,0x9274,0x9275,0x9276,0x9277,0x83f0,0x83f1,0x8c4c,0x8c4d,0x8dbb,0x8dbc],4)
group(16,[0x9272,0x9273,0x9278,0x9279,0x83f2,0x83f3,0x8c4e,0x8c4f,0x8dbd,0x8dbe,0x8e8c,0x8e8d,0x8e8e,0x8e8f],4)
;[[4,4],[5,4],[5,5],[6,5],[6,6],[8,5],[8,6],[8,8],[10,5],[10,6],[10,8],[10,10],[12,10],[12,12]].forEach(([w,h],i)=>group(16,[0x93b0+i,0x93d0+i],w,h))
export function bytes(format,width,height,depth=1,type){
 const layout=formats.get(format)
 if(!layout)throw Error('Unknown storage format 0x'+format.toString(16))
 let [size,w,h]=layout
 if([0x1907,0x1908,0x1906,0x1909,0x190a].includes(format)&&type!==undefined){
   if([0x8033,0x8034,0x8363].includes(type))size=2
   else if(type===0x1406)size*=4
   else if(type===0x140b)size*=2
   else if(type!==0x1401)throw Error('Unknown texture type '+type)
 }
 return natural(size*Math.ceil(natural(width)/w)*Math.ceil(natural(height)/h)*natural(depth))
}
export class Storage {
 ids=new WeakMap()
 next=1
 slots=new Map()
 live=0
 peak=0
 events=[]
 constructor(generation){this.generation=generation}
 put(generation,handle,key,size){
   if(generation!==this.generation)return
   if(!handle)throw Error('Missing allocation handle')
   const slots=this.slots.get(handle)??new Map()
   const old=slots.get(key)??0
   this.live=natural(this.live-old+natural(size))
   slots.set(key,size)
   this.slots.set(handle,slots)
   this.peak=Math.max(this.peak,this.live)
   if(!this.ids.has(handle))this.ids.set(handle,this.next++)
   this.events.push([this.tick??-1,key,old,size,this.live,this.ids.get(handle)])
 }
 remove(handle){
   for(const key of this.slots.get(handle)?.keys()??[])this.put(this.generation,handle,key,0)
   this.slots.delete(handle)
 }
}

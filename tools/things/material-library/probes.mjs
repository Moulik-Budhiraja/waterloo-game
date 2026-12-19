export function probes({side,family,seed}){
 const n=2048
 const data=qa.sample({family,seed,fine:1},{position:[57.8,58.1]},side/128,n,2)
 const results=[]
 for(const shift of [128,256,512,1024])for(const axis of [0,1]){
  const w=axis?n:n-shift,h=axis?n-shift:n,k=4*shift*(axis?n:1),count=w*h
  for(let c=0;c<4;c++){
   let a=0,b=0,aa=0,bb=0,ab=0
   for(let y=0;y<h;y++){
    const start=y*n*4+c,end=start+w*4
    for(let i=start;i<end;i+=4){
     const x=data[i],z=data[i+k]
     a+=x;b+=z;aa+=x*x;bb+=z*z;ab+=x*z
    }
   }
   results.push(Math.abs((ab-a*b/count)/Math.sqrt((aa-a*a/count)*(bb-b*b/count))))
  }
 }
 return {family,seed,max:Math.max(...results),worst:results.indexOf(Math.max(...results))}
}
export function marks({family,seed,side}){
 let previous
 return ['clean','used','worn'].map(wear=>{
  const grid=qa.sample({family,seed,wear},{position:[57.8,58.1]},side/16,256,1)
  let count=0
  for(let i=3;i<grid.length;i+=4){
   if(previous&&previous[i]>grid[i])throw Error('Reversed wear')
   if(grid[i]>.5)count++
  }
  previous=grid
  return count
 })
}

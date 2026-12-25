export const guard=[450,300,700]
export const queued=(style:number,age:number)=>style<2&&age>=guard[style]-150&&age<guard[style]
export const next=(style:number,elapsed:number)=>elapsed<1150&&style<2?style+1:0
export function samples(previous:number,current:number){
  const times:number[]=[]
  for(let i=Math.max(50,Math.floor(previous)+1);i<=current&&i<150;i++)times.push(i)
  return times
}

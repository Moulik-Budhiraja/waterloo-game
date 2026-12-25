export type Share={numerator:string,denominator:string}
export function fraction(n:number|bigint,d:number|bigint=1):Share{
  let a=BigInt(n),b=BigInt(d)
  if(a<0n||b<=0n)throw Error('vehicle-catalogue invalid share')
  while(b)[a,b]=[b,a%b]
  return {numerator:String(BigInt(n)/a),denominator:String(BigInt(d)/a)}
}
export function add(x:Share,y:Share){
  const a=BigInt(x.denominator),b=BigInt(y.denominator)
  return fraction(BigInt(x.numerator)*b+BigInt(y.numerator)*a,a*b)
}
export const scale=(x:Share,n:string|number,d:string|number)=>
  fraction(BigInt(x.numerator)*BigInt(n),BigInt(x.denominator)*BigInt(d))
export function unit(u:number){
  if(!Number.isFinite(u)||u<0||u>1)throw RangeError('vehicle-catalogue invalid draw')
  // Shifting by powers of two preserves even the smallest subnormal.
  let d=1n
  while(!Number.isInteger(u)){u*=2;d*=2n}
  return fraction(BigInt(u),d)
}
export function choose<T>(items:T[],mass:(item:T)=>Share,u:number){
  const input=unit(u),total=items.reduce((s,x)=>add(s,mass(x)),fraction(0))
  const threshold=scale(total,input.numerator,input.denominator)
  let sum=fraction(0),last:T|undefined
  for(const item of items){
    const w=mass(item)
    if(w.numerator==='0')continue
    last=item
    sum=add(sum,w)
    if(BigInt(sum.numerator)*BigInt(threshold.denominator)>BigInt(threshold.numerator)*BigInt(sum.denominator))break
  }
  return last===undefined?null:{item:last,total}
}

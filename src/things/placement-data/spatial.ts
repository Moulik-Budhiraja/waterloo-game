// Geometry on disk is in integer centimetres. Rectangles passed to query are metres.
export type Pair=[number,number]
export type Rect=[number,number,number,number]
export type Geometry={type:'Point',coordinates:Pair} |
  {type:'LineString'|'MultiPoint',coordinates:Pair[]} |
  {type:'Polygon'|'MultiLineString',coordinates:Pair[][]} |
  {type:'MultiPolygon',coordinates:Pair[][][]}
export const side=25600
export const cell=(v:number)=>Math.floor(v/side)
export function bounds(r:Rect):Rect {
  if(r.length!==4||!r.every(Number.isFinite)||r[0]>r[2]||r[1]>r[3])throw Error('Invalid rectangle')
  return r.map(v=>{
    const n=Math.round(v*100)
    return n/100===v?n:v*100
  }) as Rect
}
export const inside=([x,y]:Pair,[a,b,c,d]:Rect)=>x>=a&&x<c&&y>=b&&y<d
export function turn(a:Pair,b:Pair,c:Pair){
  const u=b[0]-a[0],v=b[1]-a[1],x=c[0]-a[0],y=c[1]-a[1]
  if(Number.isSafeInteger(u*y)&&Number.isSafeInteger(v*x))return u*y-v*x
  if([u,v,x,y].every(Number.isSafeInteger))return Number(BigInt(u)*BigInt(y)-BigInt(v)*BigInt(x))
  return u*y-v*x
}
export const on=(a:Pair,b:Pair,p:Pair)=>turn(a,b,p)===0&&a.every((v,i)=>p[i]>=Math.min(v,b[i])&&p[i]<=Math.max(v,b[i]))
// 0 on boundary, -1 outside, 1 inside.
export function ring(path:Pair[],p:Pair){
  let sign=-1
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    if(on(a,b,p))return 0
    if((a[1]>p[1])!==(b[1]>p[1])&&(turn(a,b,p)>0)===(b[1]>a[1]))sign=-sign
  }
  return sign
}
export const filled=([shell,...holes]:Pair[][],p:Pair)=>ring(shell,p)>=0&&!holes.some(h=>ring(h,p)>0)
function segment(a:Pair,b:Pair,r:Rect){
  let lo=0,hi=1,openLo=false,openHi=false
  for(let i=0;i<2;i++){
    const d=b[i]-a[i]
    if(!d){if(a[i]<r[i]||a[i]>=r[i+2])return false;continue}
    const u=(r[d>0?i:i+2]-a[i])/d,v=(r[d>0?i+2:i]-a[i])/d
    if(u>lo){lo=u;openLo=d<0}else if(u===lo&&d<0)openLo=true
    if(v<hi){hi=v;openHi=d>0}else if(v===hi&&d>0)openHi=true
  }
  return lo<hi||(lo===hi&&!openLo&&!openHi)
}
export function intersects(g:Geometry,r:Rect):boolean{
  if(r[0]>=r[2]||r[1]>=r[3])return false
  const line=(l:Pair[])=>l.some((p,i)=>i>0&&segment(l[i-1],p,r))
  const poly=(p:Pair[][])=>p.some(line)||filled(p,[r[0],r[1]])
  switch(g.type){
    case 'Point':return inside(g.coordinates,r)
    case 'MultiPoint':return g.coordinates.some(p=>inside(p,r))
    case 'LineString':return line(g.coordinates)
    case 'MultiLineString':return g.coordinates.some(line)
    case 'Polygon':return poly(g.coordinates)
    case 'MultiPolygon':return g.coordinates.some(poly)
  }
}
export function touched(g:Geometry){
  const cells:Pair[]=[]
  let x=Infinity,y=Infinity,X=-Infinity,Y=-Infinity
  function walk(p:any){
    if(Array.isArray(p[0]))return p.forEach(walk)
    x=Math.min(x,cell(p[0]));y=Math.min(y,cell(p[1]))
    X=Math.max(X,cell(p[0]));Y=Math.max(Y,cell(p[1]))
  }
  walk(g.coordinates)
  function visit(a:number,b:number,c:number,d:number){
    if(!intersects(g,[a*side,b*side,c*side,d*side]))return
    if(c-a===1&&d-b===1){cells.push([a,b]);return}
    if(c-a>d-b){const m=Math.floor((a+c)/2);visit(a,b,m,d);visit(m,b,c,d)}
    else {const m=Math.floor((b+d)/2);visit(a,b,c,m);visit(a,m,c,d)}
  }
  visit(x,y,X+1,Y+1)
  return cells
}

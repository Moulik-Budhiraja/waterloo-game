// Coordinates are height and depth measured from the vertical track.
export const height=2.1336,section=height/4,slat=.0762
export const tangent=height-.10,run=tangent+.30*Math.PI/2
type Axis=[number,number]
export function rail(s:number):Axis{
  if(s<=tangent)return [s,0]
  if(s>=run)return [height+.20,.30+s-run]
  const a=(s-tangent)/.30
  return [tangent+.30*Math.sin(a),.30*(1-Math.cos(a))]
}
// Start with a straight lead into the hood, then wind towards the core.
// Parametrise by angle, not by height. Enforce the slat pitch by chord.
export function coil(s:number):Axis{
  const a=(s-height-.22)/.17
  if(a<=0)return [s,0]
  const r=.17-.016*a/(2*Math.PI)
  return [height+.22+r*Math.sin(a),.17-r*Math.cos(a)]
}
export function axes(rolling:boolean,q:number){
  const pitch=rolling?slat:section,path=rolling?coil:rail
  let s=q*(rolling?height:run)
  const points=[path(s)]
  for(let i=0;i<(rolling?28:3);i++){
    const [y,d]=points[i]
    if(s+pitch<=(rolling?height+.22:tangent)||!rolling&&s>=run)s+=pitch
    else{
      let low=s,high=s+2*pitch
      for(let k=0;k<32;k++){
        const t=(low+high)/2,[h,z]=path(t)
        if((h-y)**2+(z-d)**2<pitch*pitch)low=t
        else high=t
      }
      s=high
    }
    points.push(path(s))
  }
  if(!rolling){
    const [y,d]=points[3]
    const a=Math.max(0,Math.min(1,(y-height+section)/(section+.20)))*Math.PI/2
    points.push([y+section*Math.cos(a),d+section*Math.sin(a)])
  }
  return points
}
export type Track={index:number,points:(q:number)=>Axis[]}
export function guide(rolling:boolean){
  let last=-1,cache:Axis[]=[]
  return (q:number)=>{
    if(q!==last){cache=axes(rolling,q);last=q}
    return cache
  }
}

export function validatePaths(asset:string,paths?:Record<string,Axis[]>){
  function check(name:string,count:number,expected:(q:number)=>Axis){
    const values=paths?.[name]
    if(!values||values.length!==count+1||!values.every((pair,i)=>{
      const [h,d]=expected(i/count)
      return Math.hypot(pair[0]-h,pair[1]-d)<=.000001
    }))throw Error('Stale '+name+' guide')
  }
  if(asset==='rails'){
    check('lower',12,q=>rail(tangent+(run-tangent)*q))
    check('top',28,q=>axes(false,q)[4])
  }
  if(asset==='drum')check('coil',112,q=>coil(height+.22+2.63*q))
}

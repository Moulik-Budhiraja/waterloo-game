// The lower stop bears on the next pan, with a forward offset that lets
// the uprights clear each other. The insertion path is checked in Blender.
export function nest(chairs:readonly {frame:string,occupied:boolean}[]){
  if(!chairs.length||chairs.length>6||chairs.some(c=>c.frame!==chairs[0].frame||c.occupied))return
  return {height:800+85*(chairs.length-1),grams:4200*chairs.length,
    positions:chairs.map((_,i)=>({y:i*85,z:i*72,sit:chairs.length===1,grip:i===chairs.length-1}))}
}

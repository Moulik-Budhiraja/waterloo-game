// A fleet visits the same few 256 m tiles many times each tick. Keep
// only their names so callers still see every publication and retirement.
const names:string[]=[]
export function tileAt(x:number,z:number){
 const i=Math.floor(x/256),j=Math.floor(z/256)
 // The campus fits within eight tiles of the origin in each direction.
 if(i>=-8&&i<8&&j>=-8&&j<8)return names[(i+8)*16+j+8]??=i+'_'+j
 return i+'_'+j
}

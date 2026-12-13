import {along,distSq,smooth} from '../src/geo.ts'

// Blend surveyed end elevations into the surrounding two-metre terrain
// grid, preserving a level cross-section over the central pavement.
export function landings(field,ix,world,lines,fade=4.584){
  for(const [x,z,y,u,v,h,width] of lines){
    const a=world(x,z),b=world(u,v),r=width+fade
    for(let i=Math.floor((Math.min(a[0],b[0])-r)/2);i<=(Math.max(a[0],b[0])+r)/2;i++)
      for(let j=Math.floor((Math.min(a[1],b[1])-r)/2);j<=(Math.max(a[1],b[1])+r)/2;j++){
        const d=Math.sqrt(distSq(2*i,2*j,a,b))
        if(d>=r)continue
        const k=ix(i,j),t=along(i*2,j*2,a,b)
        field[k]+=(y+(h-y)*t-field[k])*smooth(r,width,d)
      }
  }
}

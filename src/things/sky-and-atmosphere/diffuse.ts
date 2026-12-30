import {R,black,clamp,earth,top,scaleR,scaleM,density,limits,heightAt,sunlight,transmit,type RGB} from './optics.ts'

// Hillaire (2020), eqs. 9–11. Integrate the incident field and the
// response to unit isotropic radiance in the same spherical quadrature.
// Only optical profile changes invalidate this table. Axes are local
// solar elevation cosine (denser near dusk) and radial altitude.
export const size=32
const count=12
const elevations=Float64Array.from({length:size},(_,col)=>{
  const q=2*col/(size-1)-1
  return q*Math.abs(q)
})
const directions=Array.from({length:count},(_,i)=>{
  const y=(2*i+1)/count-1
  const mu=elevations.map(u=>y*u+Math.sqrt((1-y*y)*(1-u*u))*Math.cos(i*2.39996323))
  return {y,mu}
})
export function diffuseTable(m:number){
  const data=new Float32Array(size*size*4)
  const light=new Float64Array(size*3),scatter=[0,0,0],beam:[number,number,number]=[0,0,0]
  // The sun moves across the columns, but the path, transmission and
  // isotropic feedback at each integration step are shared by the row.
  for(let row=0;row<size;row++){
    const h=top*(row/(size-1))**2,feedback=[0,0,0]
    light.fill(0)
    for(const {y,mu} of directions){
      const {end,ground}=limits(h,y),t=[1,1,1]
      let a=0
      for(let j=1;j<=12;j++){
        const f=j/12,b=end*(ground?1-(1-f)**2:f*f),d=(a+b)*.5
        const z=heightAt(h,y,d),r=density(z,scaleR),haze=density(z,scaleM),dust=m*haze
        for(let c=0;c<3;c++){
          const ext=r*R[c]+dust,pass=transmit(ext*(b-a))
          scatter[c]=t[c]*(1-pass)*(r*R[c]+.9*dust)/ext
          feedback[c]+=scatter[c]
          t[c]*=pass
        }
        for(let col=0;col<size;col++){
          const cosine=((earth+h)*elevations[col]+d*mu[col])/(earth+z)
          const sun=sunlight(z,cosine,m,beam,r,haze)
          if(sun===black)continue
          for(let c=0;c<3;c++)light[col*3+c]+=scatter[c]*sun[c]/(4*Math.PI)
        }
        a=b
      }
      if(ground)for(let col=0;col<size;col++){
        const cos=((earth+h)*elevations[col]+end*mu[col])/earth
        if(cos>0){
          const sun=sunlight(0,cos,m,beam,1,1)
          for(let c=0;c<3;c++)light[col*3+c]+=t[c]*.18*cos*sun[c]/Math.PI
        }
      }
    }
    for(let col=0;col<size;col++)for(let c=0;c<3;c++)
      data[(row*size+col)*4+c]=light[col*3+c]/Math.max(.001,count-feedback[c])
  }
  return data
}
export function diffuse(data:Float32Array,h:number,u:number,out:[number,number,number]=[0,0,0]):RGB{
  const x=(1+Math.sign(u)*Math.sqrt(clamp(Math.abs(u))))*.5*(size-1)
  const y=Math.sqrt(clamp(h/top))*(size-1)
  const i=Math.min(size-2,Math.floor(x)),j=Math.min(size-2,Math.floor(y))
  const dx=x-i,dy=y-j,k=(j*size+i)*4
  for(let c=0;c<3;c++){
    const a=k+c,b=a+size*4
    const lo=data[a]*(1-dx)+data[a+4]*dx,hi=data[b]*(1-dx)+data[b+4]*dx
    out[c]=lo*(1-dy)+hi*dy
  }
  return out
}

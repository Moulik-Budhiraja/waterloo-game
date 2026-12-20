import {R,clamp,earth,top,scaleR,scaleM,density,limits,heightAt,rgb,sunlight,transmit,type RGB} from './optics.ts'

// Hillaire (2020), eqs. 9–11. Integrate the incident field and the
// response to unit isotropic radiance in the same spherical quadrature.
// Only optical profile changes invalidate this table. Axes are local
// solar elevation cosine (denser near dusk) and radial altitude.
export const size=32
export function diffuseTable(m:number){
  const data=new Float32Array(size*size*4)
  for(let row=0;row<size;row++){
    const h=top*(row/(size-1))**2
    for(let col=0;col<size;col++){
      const q=2*col/(size-1)-1,u=q*Math.abs(q)
      const light=[0,0,0],feedback=[0,0,0]
      const count=12
      for(let i=0;i<count;i++){
        const y=(2*i+1)/count-1
        const mu=y*u+Math.sqrt((1-y*y)*(1-u*u))*Math.cos(i*2.39996323)
        const {end,ground}=limits(h,y)
        const t=[1,1,1]
        let a=0
        for(let j=1;j<=12;j++){
          const f=j/12
          const b=end*(ground?1-(1-f)**2:f*f),d=(a+b)*.5
          const z=heightAt(h,y,d)
          const sun=sunlight(z,((earth+h)*u+d*mu)/(earth+z),m)
          const r=density(z,scaleR),dust=m*density(z,scaleM)
          for(let c=0;c<3;c++){
            const ext=r*R[c]+dust
            const pass=transmit(ext*(b-a))
            const scatter=t[c]*(1-pass)*(r*R[c]+.9*dust)/ext
            light[c]+=scatter*sun[c]/(4*Math.PI)
            feedback[c]+=scatter
            t[c]*=pass
          }
          a=b
        }
        if(ground){
          const cos=((earth+h)*u+end*mu)/earth
          if(cos>0){
            const sun=sunlight(0,cos,m)
            for(let c=0;c<3;c++)light[c]+=t[c]*.18*cos*sun[c]/Math.PI
          }
        }
      }
      for(let c=0;c<3;c++)data[(row*size+col)*4+c]=light[c]/Math.max(.001,count-feedback[c])
    }
  }
  return data
}
export function diffuse(data:Float32Array,h:number,u:number):RGB{
  const x=(1+Math.sign(u)*Math.sqrt(clamp(Math.abs(u))))*.5*(size-1)
  const y=Math.sqrt(clamp(h/top))*(size-1)
  const i=Math.min(size-2,Math.floor(x)),j=Math.min(size-2,Math.floor(y))
  const dx=x-i,dy=y-j,k=(j*size+i)*4
  function row(p:number){return data[p]*(1-dx)+data[p+4]*dx}
  return rgb(c=>row(k+c)*(1-dy)+row(k+size*4+c)*dy)
}

import {R,clamp,earth,top,scaleR,scaleM,density,limits,heightAt,rgb,slant,transmit,type RGB} from './optics.ts'

// Hillaire (2020), eqs. 9–11. Integrate the incident field and the
// response to unit isotropic radiance in the same spherical quadrature.
// Only optical profile changes invalidate this table. Axes are local
// solar elevation cosine (denser near dusk) and radial altitude.
export const size=32
const count=12,steps=12
// Ray geometry and slant columns do not depend on visibility. Keep them
// in double precision so changing visibility only repeats the optical
// integration. Each column still receives the same terms in the same order.
function quadrature(){
  const paths=[]
  for(let row=0;row<size;row++){
    const h=top*(row/(size-1))**2
    for(let i=0;i<count;i++){
      const y=(2*i+1)/count-1
      const {end,ground}=limits(h,y)
      const slices=[]
      let a=0
      for(let j=1;j<=steps+Number(ground);j++){
        const floor=j>steps,f=j/steps
        const b=floor?end:end*(ground?1-(1-f)**2:f*f),d=floor?end:(a+b)*.5
        const z=floor?0:heightAt(h,y,d)
        const columns:number[]=[]
        for(let col=0;col<size;col++){
          const q=2*col/(size-1)-1,u=q*Math.abs(q)
          const mu=y*u+Math.sqrt((1-y*y)*(1-u*u))*Math.cos(i*2.39996323)
          const cos=((earth+h)*u+d*mu)/(earth+z)
          if(floor?cos<=0:cos<0&&(earth+z)**2*cos*cos>z*(2*earth+z))continue
          columns.push(col*3,slant(z,cos,scaleR),slant(z,cos,scaleM),cos)
        }
        slices.push({floor,columns:new Float64Array(columns),r:density(z,scaleR),dust:density(z,scaleM),length:b-a})
        a=b
      }
      paths.push(slices)
    }
  }
  return paths
}
let geometry:ReturnType<typeof quadrature>|undefined
export function diffuseTable(m:number){
  const paths=geometry??=quadrature()
  const data=new Float32Array(size*size*4),light=new Float64Array(size*3)
  for(let row=0;row<size;row++){
    light.fill(0)
    const feedback=[0,0,0]
    for(let i=0;i<count;i++){
      const t=[1,1,1],scatter=[0,0,0]
      for(const {floor,columns,r,dust,length} of paths[row*count+i]){
        if(!floor)for(let c=0;c<3;c++){
          const ext=r*R[c]+m*dust,pass=transmit(ext*length)
          scatter[c]=t[c]*(1-pass)*(r*R[c]+.9*(m*dust))/ext
          feedback[c]+=scatter[c]
          t[c]*=pass
        }
        for(let j=0;j<columns.length;j+=4){
          const k=columns[j],ray=columns[j+1],haze=m*columns[j+2]
          for(let c=0;c<3;c++){
            const sun=transmit(R[c]*ray+haze)
            light[k+c]+=floor?t[c]*.18*columns[j+3]*sun/Math.PI:scatter[c]*sun/(4*Math.PI)
          }
        }
      }
    }
    for(let col=0;col<size;col++)for(let c=0;c<3;c++)
      data[(row*size+col)*4+c]=light[col*3+c]/Math.max(.001,count-feedback[c])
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

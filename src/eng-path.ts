import {approach,first,next,last,low,stairGrade,upperPath,crossingGrade} from './approach.ts'
import {local} from './geo.ts'
import {Batch,LIGHT,STEEL,STONE} from './mesh.ts'
import type {Physics} from './physics.ts'

const cement=0xbab8b4,grey=0x939896,silver=0xb5bbb9
export function westApproach(phy:Physics,m?:Batch){
  const l=phy.plan.engineering
  if(!l)return
  const [ox,oz]=l.origin,a=l.yaw,at=(x:number,z:number)=>local(ox,oz,a,x,z)
  const {top,height,center:c,rise,half,run,rest,count}=approach
  const h=rise/count,d=run/count
  const rails=[c-half+.157,c-1.361,c+1.361,c+half-.157]
  const rampPositions=[1.65,8.375,15.127,21.898,28.73,35.392,42.03,44.66]
  const edge=(u:number)=>70.35+u*.035
  const wall=(u:number)=>65.95-.0493*u
  const masts=[[c+half+.118,93.379,0],[c-half-.118,109.413,Math.PI]]
  if(!m){
    for(const [u,v] of masts)phy.outdoor.circle(...at(u,v),.165,5.24,4.49)
    for(const x of [c-half-.056,c+half+.056])phy.outdoor.line(at(x,89.8),at(x,93.79),.047,5.36,6.92)
    for(const x of [c-half+.45,c+half-.45])phy.outdoor.circle(...at(x,84.171),.108,low,1.085)
    for(const x of rails)phy.outdoor.line(at(x,top-.624),at(x,last+.618),.058,low-.34,height+.97,false)
    phy.outdoor.line(at(c-half+.009,66.284),at(c-half+.008,81.35),.16,low-1,height+1.14)
    phy.outdoor.line(at(c+half-.009,70.543),at(c+half-.007,81.35),.103,low-1,height+.141)
    phy.outdoor.line(at(1.6,edge(1.6)),at(44.6,edge(44.6)),.056,6.94,height+.92,false)
    return
  }
  m.frame(ox,0,oz,a,()=>{
    m.box(-.898,height-.268,64.901,10.764,.534,2.988,cement,43)
    // The broad stair touches the main east-west pedestrian route on both sides.
    m.box(c,height-.654,(top+65.507)/2,half*2,1.308,top-65.507,cement,43)
    m.box(c,height-rise-.537,first+rest*.5,half*2,1.074,rest,cement,43)
    m.box(c,low-.332,(last+89.33)*.5,half*2,.664,89.33-last,cement,43)
    // Slab crossing and flange channels. The tracks curve at the west edge.
    const sideA=c-half,sideB=c+half,slabs=[89.33,91.638,94,108,110.32,112.9]
    for(let i=0;i<slabs.length-1;i++){
      const a=slabs[i],b=slabs[i+1],ya=crossingGrade(a),yb=crossingGrade(b)
      m.quad([sideA,yb,b],[sideB,yb,b],[sideB,ya,a],[sideA,ya,a],0xb3b2ac,43,[sideA,a,sideB,b])
      m.quad([sideB,yb-.214,b],[sideB,ya-.214,a],[sideB,ya,a],[sideB,yb,b],grey,STONE)
      m.quad([sideA,ya-.214,a],[sideA,yb-.214,b],[sideA,yb,b],[sideA,ya,a],grey,STONE)
      if(i<4)m.horizontal(c,yb+.003,b,2*half,.014,grey)
    }
    for(const z of [97.625,104.814]){
      for(const k of [-1,1]){
        const v=(x:number)=>z+.763*k-(x<c-1.289?(x-c+1.289)*.125-.224:(x-c)*.175)
        for(const [a,b] of [[sideA,c-1.289],[c-1.289,sideB]]){
          const u=v(a),w=v(b)
          m.quad([a,5.616,u+.131],[b,5.616,w+.131],[b,5.616,w-.131],[a,5.616,u-.131],0x393734)
        }
      }
    }
    for(const z of [94.258,101.218,107.762]){
      const a=z+.62,b=z-.62
      m.quad([sideA,5.613,a+.225],[sideB,5.613,b+.225],[sideB,5.613,b-.225],[sideA,5.613,a-.225],0x947c67,45)
    }
    for(const x of [sideA-.056,sideB+.056]){
      for(let i=0;i<=19;i++){
        const z=89.8+i*.21
        m.post(x,crossingGrade(z)-.174,z,1.411,i%5===0?.035:.012,0x373d40,5)
      }
      for(const h of [.11,1.117,1.234])m.tube([x,crossingGrade(89.8)+h,89.8],[x,crossingGrade(93.79)+h,93.79],.022,.022,0x323536,6)
    }
    for(const [u,v,a] of masts)m.frame(u,crossingGrade(v),v,a,()=>{
      m.post(0,-.229,0,.326,.235,grey,10,.231,STONE)
      m.post(0,.042,0,4.741,.078,silver,8,.071,STEEL)
      m.box(0,1.104,0,.351,.537,.333,0x989d9d,STEEL)
      m.post(0,4.695,0,.169,.13,grey,10,.104,STEEL)
      for(const k of [-1,1]){
        const z=k>0?-.116:-.153
        m.tube([-.421,4.022-.421*k,z],[.421,4.022+.421*k,z],.116,.116,0xb73734,4)
        m.tube([-.367,4.022-.367*k,z-.046],[.367,4.022+.367*k,z-.046],.088,.088,0xf7f3e7,4)
        m.tube([0,3.098,0],[k*.413,3.098,0],.055,.055,silver,7)
        m.tube([k*.275,3.198,.018],[k*.275,3.198,-.173],.244,.262,0x23272a,14)
        m.tube([k*.275,3.198,-.168],[k*.275,3.198,-.192],.142,.136,0x662729,14)
      }
    })
    for(const z of [top,next]){
      const y=stairGrade(z)
      for(let i=0;i<count;i++){
        const v=z+d*(i+.5),surface=y-h*(i+.5)
        m.box(c,surface-.588,v,half*2,1.176,d+.0002,cement,STONE)
        m.box(c,surface+.002,v+d*.5-.034,half*2,.009,.038,0x827f79,STONE)
        m.box(c,surface-.047,v+d*.5+.002,half*2,.034,.006,0xd4d2cb,STONE)
      }
      for(const u of [-1,1]){
        const x=c+u*(half-.058)
        for(let i=0;i<count;i+=3){
          const v=z+d*(i+.5)
          m.box(x,y-h*(i+.5)+.134,v,.256,.372,d*3,grey,STONE)
        }
      }
    }
    for(const x of rails){
      const joints=[top-.621,top,first,next,last,last+.614]
      for(let j=0;j<joints.length;j++){
        const z=joints[j],y=stairGrade(z)
        if(j){
          const v=joints[j-1],k=stairGrade(v)
          for(const ht of [.892,.612])m.tube([x,k+ht,v],[x,y+ht,z],.027,.027,silver,8,STEEL)
          if(z-v>2)for(let i=1;i<4;i++){
            const a=v+(z-v)*i/4
            m.post(x,stairGrade(a)-.145,a,1.042,.022,grey,7,.022,STEEL)
          }
        }
        m.post(x,y-.143,z,1.04,.027,silver,8,.027,STEEL)
      }
    }
    for(const side of [-1,1]){
      const x=c+side*(half+.071)
      const line=side<0?[66.21,top,first,next,last,81.341]:[70.473,first,next,last,81.341]
      const high=(v:number)=>stairGrade(v)+(side<0?.773:.135)
      const w=.169
      for(let i=1;i<line.length;i++){
        const v=line[i-1],z=line[i],a=high(v),b=high(z)
        m.quad([x-w,b,z],[x+w,b,z],[x+w,a,v],[x-w,a,v],0xcac8c1,STONE)
        for(const sign of [-1,1]){
          const xx=x+w*sign
          const [v1,v2,y1,y2]=sign>0?[z,v,b,a]:[v,z,a,b]
          m.quad([xx,low-1,v1],[xx,low-1,v2],[xx,y2,v2],[xx,y1,v1],grey,STONE)
        }
        if(side===-1)for(let j=0;j<2;j++){
          const zc=v+(.25+.5*j)*(z-v)
          m.box(x+.179,high(zc)-.347,zc,.022,.141,.343,0x40474a)
          m.box(x+.193,high(zc)-.375,zc,.01,.06,.27,0xffe9b6,LIGHT)
        }
      }
      m.face(x,(high(81.341)+low-.43)*.5,81.342,2*w,high(81.341)-low+.43,grey,STONE)
    }
    for(let i=1;i<rampPositions.length;i++){
      const x=rampPositions[i-1],u=rampPositions[i]
      const y=upperPath(x),h=upperPath(u)
      const a=edge(x),b=edge(u)
      m.quad([x,y,a],[u,h,b],[u,h,wall(u)],[x,y,wall(x)],cement,43,[x,0,u,a-wall(x)])
      m.quad([x,y-.81,a],[u,h-.81,b],[u,h,b],[x,y,a],grey,STONE)
      m.quad([u,h-.81,wall(u)],[x,y-.81,wall(x)],[x,y,wall(x)],[u,h,wall(u)],grey,STONE)
      m.tube([x,y+.945,a],[u,h+.945,b],.033,.033,silver,7,STEEL)
      for(let j=0;j<=5;j++){
        const k=x+(u-x)*j/5
        m.box(k,upperPath(k)+.458,edge(k),.046,.977,.064,grey,STEEL)
      }
    }
    // Tactile strips at the top and bottom landings.
    for(const [z,y] of [[top-.43,height],[last+.436,low]]){
      m.horizontal(c,y+.007,z,2*half-.42,.576,0x8e8983,STONE)
      for(let j=-29;j<=29;j++)m.horizontal(c+j*.121,y+.011,z,.049,.518,0xaba49a,STONE)
    }
    for(const x of [c-half+.45,c+half-.45]){
      m.post(x,low-.073,84.171,.889,.101,0x444642,9,.097,STEEL)
      m.post(x,low+.809,84.171,.198,.105,0xf6efdb,LIGHT)
      m.post(x,low+.988,84.171,.046,.107,0x333735)
    }
  })
}

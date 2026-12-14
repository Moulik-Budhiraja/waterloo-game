import {half,pi} from './furniture.ts'
import {BRICK,GLASS,SLATS,STEEL,tint,type Batch} from './mesh.ts'
import {random} from './geo.ts'

const silver=0xcececb,frame=0x9c9d9b,brick=0xc2a485,cream=0xdec9a8,dark=0x485352

// At the northeast corner the two upper bands wrap different distances.
// 3115 has a three-light return while 4137 has a shorter horizontal slit.
// Coordinates are the jambs in EIT 01–05 and the three calibrated views of
// the overhang from PS1OtkkLoSc. Local X in this frame runs toward Davis.
export function eastCorner(m:Batch,near:boolean){
  const variation=random(3114),right=90.145,corner=55.77
  m.frame(0,0,0,half,()=>{
    const face=(x:number,z:number,v:number,a:number,b:number,c:number,style=BRICK)=>{
      const w=v-z,h=b-a,Z=-(z+v)/2,Y=(a+b)/2
      m.face(Z,Y,x+.046,w+.009,h+.007,c,style)
      if(near)m.face(Z,Y,x-.1,w+.009,h+.007,style===BRICK?cream:silver,style,pi)
    }
    const pane=(x:number,z:number,v:number,a:number,b:number,n:number,row=0)=>{
      const step=(v-z)/n,h=b-a,Y=(a+b)/2
      for(let i=0;i<n;i++){
        const Z=-z-step*(i+.5)
        const sea=row?0x6aaa9c:0x327777,deep=row?0x336365:0x275357
        const c=tint(i%3===1||variation()<.3?deep:sea,.754+variation()*.413)
        m.face(Z,Y,x-.056,step+.006,h+.009,c,GLASS,0,[0,.1,step,h+.1])
        if(!near)continue
        m.box(Z+step/2,Y,x-.017,.048,h+.039,.141,frame,STEEL)
        if(i===n-1)m.box(Z-step/2,Y,x-.017,.048,h+.039,.141,frame,STEEL)
        if(row&&i%3===row-1){
          m.face(Z,b-.48,x-.041,step-.051,.892,dark,GLASS)
          m.box(Z,b-.931,x-.012,step,.046,.117,frame,STEEL)
        }
      }
      if(!near)return
      for(const y of [a,b])m.box(-(z+v)/2,y,x-.014,v-z+.048,.059,.172,frame,STEEL)
    }
    const stop=.169
    const window=(z:number,v:number,start:number,end:number,low:number,high:number,count:number)=>{
      face(stop,z,v,start,low,brick)
      pane(stop,z,v,low,high,count)
      face(stop,z,v,high,end,brick)
    }
    face(stop,59.25,66.965,-.53,8.052,brick)
    const pairs=[[66.965,71.421],[72.841,77.322],[78.742,83.223],[84.643,89.082]]
    let edge=66.965
    for(const [z,v] of pairs){
      if(z>edge)face(stop,edge,z,-.53,8.052,brick)
      face(stop,z,v,-.53,2.871,brick)
      pane(stop,z,v,2.871,3.963,3)
      face(stop,z,v,3.963,6.336,brick)
      pane(stop,z,v,6.336,7.49,3)
      face(stop,z,v,7.49,8.052,brick)
      edge=v
    }
    face(stop,edge,right,-.53,8.052,brick)
    window(corner,60.525,8.052,14.016,10.352,12.157,3)
    face(stop,60.525,63.99,8.052,14.016,brick)
    face(stop,corner,57.412,14.016,17.975,brick)
    window(57.412,60.259,14.016,17.975,14.458,15.631,2)
    face(stop,60.259,63.99,14.016,17.975,brick)
    pane(stop,corner,60.259,17.975,20.155,3)
    face(stop,60.259,63.99,17.975,20.155,silver,STEEL)
    face(stop,63.99,right,8.052,10.352,brick)
    for(const [z,v,n] of [[63.99,65.436,1],[66.961,80.638,9],[82.983,right,5]]){
      pane(stop,z,v,10.352,12.157,n,1)
      face(stop,z,v,12.157,13.399,0x569082,STEEL)
      pane(stop,z,v,13.399,16.226,n,2)
      face(stop,z,v,16.226,16.796,silver,STEEL)
      pane(stop,z,v,16.796,19.376,n,3)
      face(stop,z,v,19.376,20.155,silver,STEEL)
    }
    for(const [z,v] of [[65.436,66.961],[80.638,82.983]]){
      face(stop,z,v,10.352,20.155,silver,STEEL)
      m.box(-(z+v)/2,15.237,stop+.068,.079,9.804,.286,frame,STEEL)
    }
    // A small overhang at the plant floor changes planes at the corner.
    m.box(-(corner+right)/2,20.21,.287,right-corner,.121,.575,frame,STEEL)
    face(.513,corner,right,20.155,21.345,silver,STEEL)
    pane(.513,right,114.39,18.243,20.155,16,1)
    face(.513,right,114.39,17.262,18.243,silver,STEEL)
    face(.513,right,114.39,20.155,21.345,silver,STEEL)
    for(const z of [60.259,63.99,66.961,80.638,82.983,90.145,97.37,104.75,112.03])
      m.box(-z,20.759,.571,.041,1.199,.083,frame,STEEL)
    if(near)for(const z of [63.638,78.099,84.16])m.box(-z,5.507,.246,.462,.223,.263,dark,STEEL)
  })
}

// The 6904 mechanical recess is open at the roof, with two boxed rows
// of equipment on the lower platform behind a louvred perimeter screen.
export function plantRecess(m:Batch,near:boolean){
  m.box(.412,22.609,64.469,.163,2.559,8.071,frame,STEEL)
  m.box(.513,22.61,64.469,.063,2.337,7.883,dark,SLATS)
  m.box(.111,25.21,64.47,.875,2.678,2.326,silver,STEEL)
  m.box(.111,26.596,64.47,.911,.101,2.389,frame,STEEL)
  for(const z of [60.418,62.125,63.341,65.604,67.065,68.538])
    m.box(.568,22.609,z,.116,2.602,.066,frame,STEEL)
  if(near)for(let i=0;i<12;i++)m.box(.579,21.536+i*.201,64.469,.137,.048,7.892,frame,STEEL)
  for(const x of [-7.593,-5.476,-3.366])for(const z of [63.628,66.023]){
    m.box(x,22.616,z,1.936,2.564,2.14,0x87877f,STEEL)
    m.post(x,23.879,z,.458,.908,0x6f7776,12,.949,STEEL)
    m.post(x,24.336,z,.068,.898,0x313b3b,12)
    if(near)for(let j=0;j<4;j++){
      const a=j*half
      m.box(x+Math.cos(a)*.418,24.382,z+Math.sin(a)*.418,.671,.043,.266,frame,STEEL,-a+.326)
    }
  }
}

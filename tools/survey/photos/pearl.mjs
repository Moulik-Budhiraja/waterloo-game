import {engOrigin,engYaw} from '../../../src/eng-plan.ts'
import {observations} from './controls.mjs'
// Fixed-gimbal approach. The unconstrained solve drifted in both
// pitch and altitude even with the lens fixed. Use the horizon lock
// and solve the focus of expansion directly from long image tracks.
import {refine} from '../bundle.mjs'
function stabilize(model){
  const {views,tracks}=model
  const [f,cx,cy]=Object.values(views)[0].lens
  const flow=tracks.map(t=>{
    const obs=[...new Map(t[3].map(p=>[p[0],p])).values()].sort((p,q)=>p[0]-q[0])
    const [,x,y]=obs[0],[,u,v]=obs.at(-1)
    return [x-cx,y-cy,u-x,v-y,obs]
  })
  const long=flow.filter(([,,dx,dy,obs])=>obs.length>13&&Math.hypot(dx,dy)>11)
  const [tx,ty]=refine([0,0],([x,y])=>long.map(([u,v,a,b])=>[(u/f-x)*b-(v/f-y)*a]),.7)
  // Distance is in seconds of flight, converted to metres by align().
  const out={},poses={}
  for(const [id,view]of Object.entries(views)){
    const d=parseInt(view.name)/1000
    const eye=[d*tx,d*ty,d]
    out[id]={...view,eye,rt:[[1,0,0,-eye[0]],[0,1,0,-eye[1]],[0,0,1,-d]]}
    poses[id]=eye
  }
  // Re-triangulate in the new camera frame. Each observation gives
  // X = uZ + eyeX − u*eyeZ and Y = vZ + eyeY − v*eyeZ. Demean
  // to solve Z first, then recover X and Y from the means.
  const rebuilt=[]
  for(const [j,[,,,,obs]]of flow.entries()){
    if(obs.length<3)continue
    let U=0,V=0,X=0,Y=0,den=0,num=0
    const a=obs.map(([id,s,t])=>{
      const u=(s-cx)/f,v=(t-cy)/f,[l,m,d]=poses[id],x=l-d*u,y=m-d*v
      U+=u;V+=v;X+=x;Y+=y
      return [u,v,x,y,d]
    })
    U/=a.length;V/=a.length;X/=a.length;Y/=a.length
    for(const [u,v,x,y]of a){
      num+=(u-U)*(x-X)+(v-V)*(y-Y);den+=(u-U)**2+(v-V)**2
    }
    const z=-num/den
    if(!(z>a.at(-1)[4]))continue
    const x=X+z*U,y=Y+z*V
    const error=Math.sqrt(a.reduce((s,[u,v,r,t,d])=>s+((u*z+r-x)**2+(v*z+t-y)**2)/(z-d)**2,0)/a.length)*f
    if(error<3)rebuilt.push([[x,y,z],tracks[j][1],error,obs])
  }
  return {views:out,tracks:rebuilt,name:model.name}
}

// East and northeast panel returns and bridge to E6.
const sevenLens=observations({
  checks:{rms:3,heldRms:3},
  tag:'sevenLens',ref:'PSE',source:'fKA6ByU2Th0',origin:[engOrigin[0],6.02,engOrigin[1]],yaw:engYaw,
  start:751,test:417,noise:4.6,
  seed:{eye:[-89.044,26.375,-58.979],yaw:-2.41,pitch:.0,roll:0},
  anchors:{
    a:[-46.08,31.235,-7.465],b:[-46.08,31.235,22.368],c:[-46.08,3.174,-7.465],d:[-46.08,3.174,22.368],
    e:[45.948,31.235,-7.465],f:[45.948,3.174,-7.465],
    g:[-52.438,26.95,34.775],h:[-52.438,26.95,64.205],
    n:[-68.069,9.79,34.775],s:[-68.069,9.79,52.043],
    j:[-68.069,-.014,34.775],k:[-68.069,-.014,52.043],
    q:[-32.668,36.644,-1.426],r:[36.541,36.644,-1.426],t:[-32.668,36.644,22.463],
    A:[-46.08,0,-7.465],B:[-46.08,0,22.368],
    u:[-32.95,24.724,-7.465,1],v:[-32.95,3.174,-7.465,1],
    E:[-5.771,20.42,-7.465,1],F:[3.991,20.42,-7.465,1]
  },
  obs:{
    250:{a:[675,297],b:[863,309],c:[675,659],d:[862,587],e:[197,325],g:[972,354],h:[1061,354],n:[1133,533],s:[1174,511],j:[1133,636],k:[1174,595],q:[607,248],r:[263,287],t:[756,267],B:[862,622],u:[558,378],v:[558,625],E:[390,415],F:[344,411]},
    417:{a:[676,297],b:[865,309],c:[676,663],d:[864,589],e:[195,325],g:[974,354],h:[1067,354],n:[1136,535],s:[1178,513],j:[1137,639],k:[1178,597],q:[608,247],r:[261,287],t:[757,266],B:[864,624],u:[558,378],v:[558,628],E:[388,415],F:[343,412]},
    1251:{a:[681,293],b:[875,307],c:[681,677],d:[876,597],e:[186,324],g:[986,354],h:[1077,354],n:[1159,541],s:[1200,516],j:[1159,650],k:[1200,605],q:[609,242],r:[254,284],t:[764,263],B:[876,634],u:[558,378],v:[558,639],E:[382,417],F:[336,413]},
    2085:{a:[686,289],b:[885,304],c:[687,691],d:[887,605],e:[176,322],g:[1002,354],h:[1092,354],n:[1182,547],s:[1221,521],j:[1183,661],k:[1222,614],q:[612,236],r:[246,282],t:[771,259],B:[888,643],u:[558,378],v:[559,651],E:[376,418],F:[329,414]},
    2920:{a:[694,284],b:[901,302],c:[696,707],d:[901,612],e:[168,321],g:[1019,352],h:[1107,354],n:[1208,554],s:[1245,527],k:[1245,624],j:[1208,672],q:[616,231],r:[239,279],t:[779,255],B:[901,653],u:[560,378],v:[560,662],E:[372,420],F:[323,415]},
    3754:{a:[705,280],b:[915,298],d:[914,621],e:[161,319],g:[1037,352],h:[1124,354],n:[1234,561],s:[1269,534],j:[1236,685],k:[1269,634],q:[619,225],r:[233,277],t:[787,251],B:[918,663],u:[562,379],v:[562,675],E:[367,421],F:[317,416]},
    751:{a:[678,295],b:[869,308],c:[678,668],d:[869,592],e:[191,325],f:[191,525],g:[979,354],h:[1069,354],n:[1146,537],s:[1187,516],j:[1146,643],k:[1187,600],q:[608,245],r:[258,286],t:[760,265],A:[678,710],B:[869,628],u:[558,378],v:[558,632],E:[386,416],F:[340,412]}
  }
})

export const pearl=[{...sevenLens,reconstruct:stabilize}]

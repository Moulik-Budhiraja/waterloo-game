import {local,clamp,lerp} from './geo.ts'
import {GLASS,LIGHT,ROOF,STEEL,STONE,TILE,PLASTER,type Batch,type V} from './mesh.ts'
import type {Passage} from './links.ts'
import type {Physics} from './physics.ts'

// Link 2509, SLC 01/02. From PAC 2 the initial section occupies the
// end of the squash wing. Only the last two ramps span the open court.
// The three flights share flat landings with the two pairs of columns.
export const pacSpan=11.816
const runs=[2.06,pacSpan,13.917,21.124,23.169]
export function linkGrade(p:Passage,d:number){
  const t=(a:number,b:number)=>clamp((d-a)/(b-a),0,1)
  const from=p.ends[0].y,to=p.ends[1].y
  return lerp(from,6.167,t(runs[0],runs[1]))+.602*t(runs[2],runs[3])+(to-6.769)*t(runs[4],p.length)
}

export function pacLink(phy:Physics,p:Passage,m?:Batch,g?:Batch){
  const [{x,z},end]=p.ends
  const a=Math.atan2(end.x-x,end.z-z),w=p.width/2
  const step=10.816,seg=[0,runs[0],step,...runs.slice(1),p.length]
  const steel=0x414649,stone=0xb6b1a6
  const at=(u:number,v:number)=>local(x,z,a,u,v)
  const pos=(u:number,y:number,v:number):V=>{
    const [x,z]=at(u,v)
    return [x,y,z]
  }
  const y=(d:number)=>linkGrade(p,d)
  for(const c of [12.217,14.218,21.408,23.381,29.603]){
    for(const s of [-1,1]){
      const [u,v]=at(s*(w+.067),c),base=phy.plan.terrain.at(u,v)-.314
      if(!m)phy.outdoor.circle(u,v,.142,base,10.1-base)
      else{
        m.box(u,(base+9.938)/2,v,.283,9.938-base,.284,stone,STONE,a)
        m.box(u,y(c)-.504,v,.367,.372,.496,steel,STEEL,a)
        m.box(u,9.934,v,.373,.083,.376,steel,STEEL,a)
      }
    }
  }
  if(!m){
    for(let i=1;i<seg.length;i++)for(const s of [-1,1]){
      const a=seg[i-1],b=seg[i],n=Math.ceil((y(b)-y(a))/.05)||1
      for(let j=0;j<n;j++){
        const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n)
        phy.outdoor.line(at(s*w,lo),at(s*w,hi),.077,b<=pacSpan?1:y(lo)-.386,10.18)
      }
    }
    phy.outdoor.line(at(-w,pacSpan),at(w,pacSpan),.098,1,y(pacSpan)-.348)
    return
  }
  // A higher, level roof covers the glazed portion of the link.
  const ridge=10.097,low=8.927
  m.frame(x,0,z,a,()=>{
    for(const [lo,hi,H] of [[0,step,low],[step,p.length,ridge]]){
      m.box(0,H-.129,(lo+hi)*.5,w*2+.128,.259,hi-lo,0x5c6060,ROOF)
      m.box(0,H-.277,(lo+hi)*.5,w*2,.055,hi-lo,0xe2ddd1,PLASTER)
      for(let q=lo+.741;q<hi;q+=2.09)m.box(0,H-.357,q,.221,.09,1.207,0xfff7e8,LIGHT)
      for(const s of [-1,1])m.box(s*w,H-.094,(lo+hi)/2,.226,.193,hi-lo,steel,STEEL)
    }
    m.box(0,(ridge+low)*.5,step,w*2+.094,ridge-low,.108,stone,STEEL)
    m.box(0,3.39,pacSpan-.067,2*w,4.694,.206,stone,STONE)
  })
  for(let i=1;i<seg.length;i++){
    const left=seg[i-1],right=seg[i],n=Math.ceil((right-left)/1.207)
    for(let j=0;j<n;j++){
      const lo=lerp(left,right,j/n),hi=lerp(left,right,(j+1)/n)
      const pt=(u:number,h:number,d:number)=>pos(u,h+y(d),d)
      const band=(x:number,Z:number,h:number,c:number,k:number)=>{
        m.quad(pt(x,h,hi),pt(Z,h,hi),pt(Z,h,lo),pt(x,h,lo),c,k)
      }
      band(-w,w,0,0x9c9691,TILE)
      band(w,-w,-.381,stone,STONE)
      if(i===4||i===6)for(let s=-1;s<=1;s+=2)band(s*w-.068,s*w+.068,.022,0xf2c648,STEEL)
      const high=lo<step?low:ridge
      for(const s of [-1,1]){
        const u=w*s,X=u-.121*s
        const wallStrip=(u:number,b:number,c:number,d:number,e:number,col:number,k:number,batch=m)=>{
          const p=pos(u,b,lo),q=pos(u,c,hi),r=pos(u,d,hi),t=pos(u,e,lo)
          if(s>0)batch.quad(q,p,t,r,col,k)
          else batch.quad(p,q,r,t,col,k)
          batch.quad(s>0?p:q,s>0?q:p,s>0?r:t,s>0?t:r,col,k)
        }
        const solid=hi<=pacSpan
        if(solid){
          const sill=(d:number)=>Math.max(6.113,y(d)+.585)
          wallStrip(u,1,1,5.142,5.142,stone,STONE)
          wallStrip(u,5.133,5.133,sill(hi),sill(lo),0xc2c6c3,STEEL)
          wallStrip(u-s*.058,y(lo)-.046,y(hi)-.046,sill(hi),sill(lo),0xe0dacc,PLASTER)
          wallStrip(u,sill(lo),sill(hi),high-.475,high-.475,0x435962,g?0:GLASS,g||m)
          wallStrip(u,high-.49,high-.49,high,high,0xdbdedc,STEEL)
          m.tube(pos(u,3.361,lo),pos(u,high-.431,lo),.038,.038,0xb2bcbf,4,STEEL)
          for(const Y of [3.675,4.404,5.146])m.tube(pos(u,Y,lo),pos(u,Y,hi),.021,.021,0x8e928b,4)
          m.tube(pos(u,sill(lo),lo),pos(u,sill(hi),hi),.047,.047,0xb9bfbd,4,STEEL)
        }else{
          wallStrip(u,y(lo)-.395,y(hi)-.395,y(hi)+.878,y(lo)+.878,0x797b76,STEEL)
          wallStrip(u,9.512,9.512,ridge,ridge,steel,STEEL)
          wallStrip(u,y(lo)+.871,y(hi)+.871,9.527,9.527,0x6f8996,g?0:GLASS,g||m)
          m.tube(pt(u,.841,lo),pt(u,.841,hi),.05,.05,steel,4,STEEL)
          m.tube(pt(u,.81,lo),pos(u,9.63,lo),.051,.051,steel,4,STEEL)
        }
        m.tube(pt(X,.963,lo),pt(X,.963,hi),.033,.033,0x9a9f9d,7,STEEL)
        m.tube(pt(X,.969,lo),pt(u,.713,lo),.022,.022,steel,5,STEEL)
      }
    }
  }
}

import {PAINT,STEEL,type Batch,type V} from './mesh.ts'

// One-piece moulded seat mounted on the pivot below the writing surface.
export function pasChair(m:Batch,gold:boolean,c=gold?0xddad52:0x1c1d21){
  const metal=0x242326
  m.post(.268,.017,.383,.45,.056,metal,9,.063,STEEL)
  m.post(.268,0,.383,.028,.13,0x3a3836,8,undefined,STEEL)
  m.tube([0,.347,.009],[.268,.392,.383],.037,.043,metal,7,STEEL)
  m.box(0,.361,.011,.241,.07,.214,metal,STEEL)
  const profile=[
    [.235,.416,.182],[.216,.436,.218],[.018,.413,.223],[-.128,.424,.229],
    [-.177,.459,.229],[-.19,.531,.227],[-.202,.675,.221],[-.241,.809,.213],
    [-.252,.842,.201],[-.26,.849,.178]
  ]
  const p=(i:number,k:number,bottom=0):V=>{
    const [z,y,w]=profile[i],t=k/6-1,r=t*t
    return [w*t,y+(i<5?.033:.01)*r-bottom*.019,z+(i<4?-.023:.062)*r-bottom*(i>=4?.019:0)]
  }
  for(let i=0;i<profile.length-1;i++){
    for(let k=0;k<12;k++){
      m.quad(p(i,k),p(i,k+1),p(i+1,k+1),p(i+1,k),c,PAINT)
      m.quad(p(i,k,1),p(i+1,k,1),p(i+1,k+1,1),p(i,k+1,1),c,PAINT)
    }
    for(const k of [0,12])m.quad(p(i,k),p(i+1,k),p(i+1,k,1),p(i,k,1),c,PAINT)
  }
  for(const i of [0,profile.length-1])for(let j=0;j<12;j++)m.quad(p(i,j),p(i,j+1),p(i,j+1,1),p(i,j,1),c,PAINT)
}

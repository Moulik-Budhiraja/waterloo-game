import type {CampusProps} from './site.ts'
import {Batch,LIGHT,ROOF,SLATS,STEEL,STONE} from './mesh.ts'
import {icefieldEntrance as frame} from './grounds.ts'
import {cifBase,cifSouth as s,stairPairs} from './west-icefield-plan.ts'
import {gold,iron,trim} from './west-shell.ts'

function steps(m:Batch,x:number,w:number,start:number,end:number,top:number,low:number,n:number){
  const pitch=(end-start)/n,rise=(top-low)/n
  for(let j=0;j<n;j++){
    const z=start+pitch*(j+.5),h=top-rise*(j+.36)
    m.box(x,h-.331,z,w,.661,pitch+.008,0xb1ada4,STONE)
    m.box(x,h+.009,z+pitch*.393,w-.034,.021,.043,j?0x5b5d5d:gold,STEEL)
  }
  for(const k of [-1,1]){
    const u=x+w*.5*k
    m.tube([u,top+.956,start],[u,low+.956,end],.029,.029,iron,8,STEEL)
    m.tube([u,top+.394,start],[u,low+.394,end],.019,.019,iron,8,STEEL)
    for(const a of [0,.5,1])m.post(u,top+.009-(top-low)*a-.144,start+(end-start)*a,1.117,.024,iron,8,.024,STEEL)
    m.tube([u,top+.04,start],[u,low+.04,end],.076,.076,0x91918d,8,STONE)
  }
}

export function icefieldCanopy(m:Batch){
  m.box(11.627,3.908,53.284,7.813,.611,4.462,0x323131,STEEL)
  for(const x of [7.811,15.476]){
    m.box(x,1.182,55.287,.189,4.867,.243,trim,STEEL)
    m.box(x,-1.198,55.287,.37,1.465,.406,0x8a8983,STONE)
  }
  for(const x of [9.157,13.853])m.box(x,3.588,53.258,1.591,.069,.247,0xfff7e6,LIGHT)

  // The black roofs above the intersecting spines each fall inwards
  // towards a gutter. The offset between troughs follows the lobby bend.
  const roof=(x:number,z:number,a:number,run:number,section:number[][])=>{
    const sheet=0x2b3036,cap=0x45494c
    m.frame(x,0,z,a,()=>{
      for(let j=1;j<section.length;j++){
        const [u,h]=section[j-1],[v,H]=section[j]
        m.quad([u,h,run],[v,H,run],[v,H,0],[u,h,0],sheet,ROOF)
        m.quad([u,4.139,run],[v,4.139,run],[v,H,run],[u,h,run],sheet,STEEL)
        m.quad([v,4.139,0],[u,4.139,0],[u,h,0],[v,H,0],sheet,STEEL)
        const n=Math.ceil((v-u)/.64)
        for(let k=1;k<n;k++)m.box(u+(v-u)*k/n,h+(H-h)*k/n,run*.5,.021,.038,run,cap,STEEL)
      }
      for(const [u,h] of [section[0],section[section.length-1]]){
        m.box(u,(h+4.102)*.5,run*.5,.129,h-4.102,run+.036,sheet,SLATS)
        m.box(u,h,run*.5,.176,.101,run+.121,cap,STEEL)
      }
    })
  }
  roof(0,9.53,0,45.916,[[7.807,5.923],[12.811,4.734],[15.574,5.243]])
  roof(0,-17.9,0,25.756,[[11.639,5.376],[16.452,4.637],[19.817,5.365]])
  roof(-47.473,0,Math.PI/2,75.394,[[-10.357,4.613],[-6.394,5.266]])
  roof(20.486,.183,-.737,7.459,[[-2.918,5.493],[.169,4.701],[3.098,5.375]])
  // Service door 1903 beside the second set of steps. This connects
  // directly to the plant rooms, outside the public gym corridor.
  m.frame(27.629,-1.648,44.218,Math.PI/2,()=>{
    m.box(0,1.123,.052,1.229,2.289,.179,iron,STEEL)
    m.box(0,1.093,.143,1.091,2.177,.034,0x625f57,STEEL)
    m.box(0,.501,.168,.826,.438,.036,0x393d3b,SLATS)
    m.box(-.409,1.034,.205,.072,.335,.057,trim,STEEL)
    m.box(0,2.614,.175,.561,.119,.306,0xffeed3,LIGHT)
  })
}

export function icefieldSite(site:CampusProps){
  for(const x of [7.811,15.476])site.physics.outdoor.circle(...frame.world(x,55.287),.173,14.821,5.904)
  for(const [i,f] of stairPairs.entries()){
    const {x,w,top,mid,low,pause,resume,z,end}=f
    const start=i?z-1.823:s.apron
    site.add(...frame.world(x,pause),m=>m.frame(frame.origin[0],0,frame.origin[1],frame.angle,()=>{
      if(!i){
        m.box(x,cifBase-.224,(s.door+s.inside)*.5,w,.448,s.inside-s.door+.186,0xb6b5ad,STONE)
        steps(m,x,w,s.inside,s.apron,cifBase,top,9)
      }
      steps(m,x,w,z,pause,top,mid,8)
      steps(m,x,w,resume,end,mid,low,9)
      for(const [a,b,h] of [[start,z,top],[pause,resume,mid],[end,end+.523,low]]){
        m.box(x,h-.16,(a+b)*.5,w,.321,b-a+.014,0xb8b4aa,STONE)
        for(const k of [-1,1]){
          const u=x+k*w*.5
          for(const y of [.394,.956])m.tube([u,h+y,a],[u,h+y,b],.025,.025,iron,7,STEEL)
        }
      }
    }))
    for(const k of [-1,1]){
      const u=x+k*w*.5
      site.physics.outdoor.line(frame.world(u,i?start:s.inside),frame.world(u,end+.488),.049,low-.423,cifBase+1.067)
    }
  }
}

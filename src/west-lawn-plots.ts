import {random,segments,type Pt} from './geo.ts'
import {SOIL,WOOD,tint,type Batch,type V} from './mesh.ts'
import {fixture} from './park-kit.ts'
import type {CampusProps} from './site.ts'
import {lowerFence,plotFence,plotPoint as point,plotYaw} from './west-plot-plan.ts'

const boards=0x956e55,trim=0xaf8769,loam=0x624731,cream=0xebe7d5
const greens=[0x597835,0x4f782f,0x93a84b,0x4c6c31,0x436329,0x4e763d]

// Independent root and tip heights keep the white fence on the slope.
function pickets(site:CampusProps,line:Pt[]){
  for(const [a,b,length,angle] of segments(line)){
    const count=Math.ceil(length/2.11)
    const pos=(i:number)=>point(a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count)
    for(let i=0;i<count;i++){
      const start=pos(i),end=pos(i+1),w=length/count
      const h=site.plan.terrain.at(...start),rise=site.plan.terrain.at(...end)-h
      fixture(site,start,plotYaw+angle,m=>{
        for(const z of [.218,.782])m.tube([0,z,0],[w,z+rise,0],.045,.045,cream,4,WOOD,false)
        const n=Math.ceil(w/.221)
        for(let j=1;j<n;j++){
          const x=j*w/n,y=j*rise/n
          m.box(x,y+.413,.021,.081,.947,.038,cream,WOOD)
          for(const s of [-1,1]){
            const z=.021+.019*s
            m.tri([x-.041*s,y+.884,z],[x+.041*s,y+.884,z],[x,y+.957,z],cream,WOOD)
          }
        }
        for(let j=0;j<=(i+1===count?1:0);j++){
          m.box(w*j,.431+rise*j,0,.119,1.173,.119,cream,WOOD)
          m.box(w*j,1.023+rise*j,0,.149,.042,.149,cream,WOOD)
          m.post(w*j,1.046+rise*j,0,.079,.083,cream,4,.014,WOOD)
        }
      },h)
      site.physics.outdoor.line(start,end,.048,h-.169,h+1.009)
    }
  }
}

function plant(m:Batch,x:number,y:number,z:number,h:number,s:number,rnd:()=>number,c:number,flower:boolean){
  for(let j=0;j<5;j++){
    const a=j*2.4+x*.24+z*.65,r=s*(.64+rnd()*.386)
    const dx=r*Math.sin(a),dz=r*Math.cos(a),t=y+h*(.339+j*.139)
    const start:V=[x,y,z],end:V=[x+dx,t,z+dz],left:V=[x+dx*.45+dz*.36,t-h*.16,z+dz*.45-dx*.36]
    const right:V=[x+dx*.45-dz*.36,t-h*.16,z+dz*.45+dx*.36]
    const color=tint(c,.73+.093*j+rnd()*.079)
    m.quad(start,left,end,right,color)
    m.quad(start,right,end,left,color)
  }
  if(flower){
    const col=[0xd34e31,0xe5b131,0xe43758,0xedebe0][Math.floor(rnd()*4)]
    m.post(x,y+h*.47,z,h*.493,.009,greens[3],4,.008)
    m.post(x,y+h*.917,z,.071,.049,col,5,.018)
  }
}

function vegetableBed(site:CampusProps,u:number,v:number,w:number,d:number,raised:boolean,id:number){
  const p=point(u,v),rim=raised?.642:.076,plank=raised?.066:.039
  const y=fixture(site,p,plotYaw,m=>{
    const rnd=random(id*347+29),stake=id%7===1
    const h=raised?.576:.066
    m.box(0,(h-.16)*.5,0,w-.046,h+.16,d-.046,tint(loam,.84+rnd()*.253),SOIL)
    for(const side of [-1,1]){
      m.box(w*.5*side,rim*.5-.053,0,plank,rim+.105,d,boards,WOOD)
      m.box(0,rim*.5-.053,d*.5*side,w+plank,rim+.106,plank,boards,WOOD)
      if(raised){
        m.box(w*.5*side,rim+.026,0,.121,.059,d+.133,trim,WOOD)
        m.box(0,rim+.026,d*.5*side,w-.121,.059,.121,trim,WOOD)
        for(const end of [-1,1])m.box(w*.5*side,rim*.5,d*.5*end,.083,rim,.082,trim,WOOD)
      }
    }
    // Each square has its own crop, row spacing and season of growth.
    const rows=raised?2:Math.ceil(w/.862),n=raised?3:Math.ceil(d/.677)
    const color=greens[id%greens.length],size=.232+rnd()*.294
    for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
      const x=w*((i+.503)/rows-.5),z=d*((j+.498)/n-.5)
      if(rnd()<.174&&!raised)continue
      const tall=stake&&j%2===1
      if(tall)m.box(x,h+.488,z,.028,1.019,.028,trim,WOOD)
      plant(m,x,h,z,(tall?.827:size)*(.71+.37*rnd()),raised?.216:.331,rnd,color,raised||rnd()>.858)
    }
  })
  if(raised)site.physics.outdoor.box(...p,w+.094,d+.094,plotYaw,y-.127,.826)
}

export function lawnPlots(site:CampusProps){
  pickets(site,plotFence)
  pickets(site,lowerFence)
  let id=0
  const add=(x:number,z:number,w:number,d:number,tall=false)=>vegetableBed(site,x,z,w,d,tall,id++)
  // Separate half lots on the left of the two long rows. The east and
  // south ends in the aerial show the smaller, elevated cedar boxes.
  for(const z of [-17.869,-13.946,-10.035,-6.189,-2.521,1.209,4.053,8.514,12.271]){
    const depth=Math.abs(z)<1.72||z>11?1.358:z< -2.1&&z> -3?2.687:3.136
    for(let j=0;j<5;j++){
      const x=-20.88+2.533*j
      if(x< -19.5&&z> -9.5&&z<4)continue
      add(x,z,1.832,depth)
    }
    for(let j=0;j<5;j++)add(-7.179+3.882*j,z,3.042,depth)
    if(z>0)add(11.501,z,1.799,depth)
  }
  for(let i=0;i<4;i++){
    add(13.99,3.128+1.556*i,1.192,1.231,true)
    add(15.917,1.528+1.557*i,1.256,1.278,true)
  }
  for(const x of [-5.683,-1.991,.012,5.727,7.675,9.536])add(x,14.176,1.439,.809,true)
}

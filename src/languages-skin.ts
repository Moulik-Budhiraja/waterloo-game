import {artSite,planting} from './porcellino.ts'
import {mlPlate,mlPoint,mlOrigin,mlYaw,mlBase,mlStops,mlCentre,mlPorch,mlTop,mlCourt,mlSteps,mlGrade,mlRamp,mlLanes,mlRampLevel} from './languages-plan.ts'
import {local,segments,type Pt,type Ring} from './geo.ts'
import {Batch,GLASS,BRICK,LIGHT,PLASTER,ROOF,STEEL,STONE,PANEL,TILE,type V} from './mesh.ts'
import {ink,ivory,half,pi} from './furniture.ts'
import {marker} from './arts-skin.ts'
import {strips,type Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'
import type {CampusProps} from './site.ts'

const brick=0x7d6055,recess=0x483733,trim=0xe9e5dd,alum=0xb4b6b1,stone=0xc2bba9
function pane(m:Batch,g:Batch,x:number,y:number,z:number,a:number,w:number,h:number,near:boolean,high=false){
  const glass=0x758083
  m.frame(x,y,z,a,()=>{
    for(const s of [-1,1]){
      m.box(s*(w*.5-.044),h*.5,.035,.088,h+.021,.262,trim,STEEL)
      m.box(0,s<0?0:h,.08,w,.098,.274,trim,STEEL)
    }
    if(!near){m.box(0,h*.5,0,w-.076,h,.048,glass,GLASS);return}
    m.box(0,h*.704,.053,w,.069,.134,trim,STEEL)
    if(high)m.box(0,.81,.074,w,.067,.119,trim,STEEL)
    m.box(0,-.025,.173,w+.107,.073,.182,0xdedcd5,STONE)
    m.box(0,h-.081,.012,w-.102,.101,.066,0x393635)
  })
  if(near)g.box(x,y+h*.5,z,w-.085,h-.055,.034,glass,GLASS,a)
}
function tower(m:Batch,g:Batch,l:Layout,near:boolean){
  // 24 bays on the long elevation. White mullions continue past the
  // narrow spandrel between upper storeys, alternating with brick fins.
  const p=mlPlate(3),nib=1.012
  const high=mlBase+mlStops[2],top=mlBase+mlStops[3]
  for(const [a,b,len,angle] of segments(p,true)){
    const count=len>40?24:8
    const back=a[1]<16&&b[1]<16,front=a[1]>32&&b[1]>32
    const u=(len-1.062)/count
    for(let i=0;i<=count;i++){
      const [x,z]=local(...a,angle,.531+i*u,0)
      const entry=front&&Math.abs(x-mlCentre)<4.38
      const joins=back&&Math.abs(x-mlCentre)<4.3
      const start=entry?high-.14:mlTop-.119
      if(!joins||start===high-.14){
        if(!entry)pane(m,g,x,mlTop+.179,z,angle,nib,high-mlTop-.415,near,true)
      }
      if(!entry||Math.abs(x-mlCentre)>3.02)pane(m,g,x,high+.183,z,angle,nib,top-high-.743,near,true)
      else m.box(x,high+(top-high)*.5,z,nib+.014,top-high,.24,brick,BRICK,angle)
      if(i===count)break
      const [fx,fz]=local(...a,angle,.531+(i+.5)*u,.024)
      const lo=joins?high:entry?high-.116:mlTop-.194
      m.frame(fx,0,fz,angle,()=>{
        m.box(0,(lo+top)/2,-.009,u-nib+.036,top-lo,.318,brick,BRICK)
        if(near){
          for(const side of [-1,1])m.box(side*(u-nib)*.48,(lo+top)/2,.143,.049,top-lo,.047,recess,BRICK)
          m.box(0,lo+.026,.131,u-nib+.071,.053,.087,0x977e6a,STONE)
        }
      })
      const [sx,sz]=local(...a,angle,.53+i*u,0)
      if(!entry&&!joins)m.box(sx,high,sz,nib+.032,.451,.243,0xe0ddd2,PANEL,angle)
    }
    m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,angle,()=>{
      m.box(0,top-.225,0,len+.488,.566,.539,trim,PLASTER)
      m.box(0,top+.052,0,len+.528,.083,.609,alum,STEEL)
      m.box(0,top-.512,-.012,len+.173,.056,.368,0x433d38)
      if(near)for(let j=0;j<count;j++)m.box((j-count/2)*u,top-.227,.275,.012,.506,.014,0xaaa595,STEEL)
    })
  }
  m.slab(p,top-.071,0x545351,ROOF)
  for(const s of [-1,1])m.box(mlCentre+s*30.041,mlTop-.218,24.436,1.589,.145,19.537,stone,PANEL)
  for(const z of [15.296,33.593])for(const s of [-1,1])m.box(mlCentre+s*17.485,mlTop-.218,z,24.924,.144,1.347,stone,PANEL)
  for(const x of [-7.144,5.272]){
    m.box(x,top+.375,22.918,4.75,.89,5.46,0x8e887a,PANEL)
    for(let k=0;k<2;k++)m.post(x,top+.808,21.9+k*2.05,.319,.91,0x494d4d,12)
  }
  m.box(mlCentre,top+.527,24.296,6.12,1.071,7.626,0xc1c1b8,PANEL)
  for(let j=0;j<8;j++)m.box(mlCentre,top+1.139,20.901+j*.968,5.929,.184,.866,0x566c74,GLASS)
}

export function languagesSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const rearRoof=9.614,bridgeRoof=8.703
  for(const e of l.edges){
    const angle=e.yaw-mlYaw,[u,v]=local(0,0,-mlYaw,e.x-mlOrigin[0],e.z-mlOrigin[1])
    const neck=v> -3.72&&v<14.876&&Math.abs(u)<6
    const front=v>=14.8
    const h=(front?mlTop-.104:neck?bridgeRoof:rearRoof)-mlBase
    const back=v< -3.72,glass=!back&&v<31
    m.frame(e.x,mlBase,e.z,e.yaw,()=>{
      m.box(0,-.881,0,e.length+.103,1.887,.333,0x9d9282,STONE)
      for(const [from,to] of strips(e)){
        const length=to-from,x=(from+to-e.length)*.5
        if(length<.009)continue
        if(!glass||length<2.433){
          m.box(x,h*.5,0,length+.042,h,.286,back?0x725040:brick,BRICK)
        }else{
          const count=Math.max(1,Math.round(length/(neck?2.036:2.755))),gap=length/count
          for(let i=0;i<count;i++){
            const x0=x+(i+.5-count*.5)*gap,w=gap-(neck?.175:.326)
            const [X,Z]=local(e.x,e.z,e.yaw,x0,0)
            // pane is in world coordinates, so construct its posts in this
            // local frame and place its transparent pane in the parallel batch.
            const low=neck?mlTop-.207:1.041,H=h-low-.328
            m.box(x0,low*.5,0,gap+.016,low,.205,neck?brick:0x705341,BRICK)
            m.box(x0,h-.164,0,gap+.016,.328,.228,ivory,STONE)
            m.box(x0+gap*.5-.088,h*.5,0,gap-w,h,.253,neck?alum:stone,STONE)
            m.box(x0,low+H*.647,.027,gap,.045,.086,alum,STEEL)
            m.box(x0,low,.076,gap,.111,.222,trim,STONE)
            if(near)g.box(X,mlBase+low+H*.5,Z,gap-.017,H,.041,0x7e9298,GLASS,e.yaw)
            else m.box(x0,low+H*.5,0,gap,H,.047,0x647477,GLASS)
          }
        }
      }
      if(e.door)m.box(e.door.t-e.length/2,(2.748+h)/2,0,e.door.w+.086,h-2.748,.235,back?brick:trim,back?BRICK:PLASTER)
      if(back||neck){
        m.box(0,h-.09,0,e.length+.38,.263,.419,0xb8b6ad,STEEL)
        m.box(0,h-.247,.107,e.length+.153,.067,.16,recess,BRICK)
      }
    })
  }
  const frame=(m:Batch,cb:()=>void)=>m.frame(mlOrigin[0],0,mlOrigin[1],mlYaw,cb)
  // One nested frame for each batch keeps the narrow glass strips coplanar.
  frame(m,()=>frame(g,()=>{
    tower(m,g,l,near)
    const back=mlPlate(2).filter(([,z])=>z< -3)
    m.slab(back,rearRoof,0x534f49,ROOF)
    m.box(mlCentre,bridgeRoof-.076,5.61,9.61,.176,18.864,0x565550,ROOF)
    m.box(mlCentre,mlTop+3.305,34.051,9.173,.613,.469,trim,PLASTER)
    for(const dir of [-1,1]){
      const x=mlCentre+dir*3.286
      pane(m,g,x,mlTop,mlPorch,0,2.19,2.97,near)
      m.box(x,(mlTop+mlBase)/2,mlPorch,2.24,mlTop-mlBase,.214,0x5b5148,STONE)
    }
    m.box(mlCentre,mlTop+2.986,mlPorch,4.324,.424,.277,trim,PLASTER)
    m.box(mlCentre,mlTop+3.081,35.182,8.681,.232,4.766,trim,PLASTER)
    m.box(mlCentre,mlTop+3.183,35.231,8.834,.064,4.777,0xc8c3b6,STEEL)
    for(const s of [-1,1]){
      const x=mlCentre+s*3.759
      m.post(x,mlTop,36.998,3.035,.128,trim,10)
      m.post(x,mlTop,36.998,.078,.164,0x847f74,10)
    }
    if(near){
      for(let j=-4;j<=4;j++)m.box(mlCentre+.921*j,mlTop+2.969,35.451,.019,.034,4.229,0x938f85)
      for(const z of [33.94,36.275])for(const i of [-1,0,1])m.post(mlCentre+i*2.497,mlTop+2.921,z,.055,.127,0xfff2c6,12,.127,LIGHT)
      marker(m,gfx,'ML','Modern Languages',3.957,mlTop+1.793,34.505)
    }
    frontStairs(m,gfx,near)
  }))
}

// Offset each segment to form one mitred ribbon with continuous edge rails.
const runs=mlRamp.slice(1).map(([x,z],i)=>Math.atan2(x-mlRamp[i][0],z-mlRamp[i][1]))
function curb(i:number,dir:number,h=0):V{
  const a=runs[i-1]??runs[i],b=runs[i]??a
  const [x,z]=local(...mlRamp[i],(a+b)/2,dir*.875/Math.cos((a-b)/2),0)
  return [x,mlRampLevel(mlLanes[i])+h,z]
}
function rail(m:Batch,start:V,end:V,near:boolean,color=0x514841){
  const at=(a:number,t:number):V=>[start[0]*(1-t)+end[0]*t,start[1]*(1-t)+end[1]*t+a,start[2]*(1-t)+end[2]*t]
  m.tube(at(1.019,0),at(1.019,1),.034,.034,color,7,STEEL)
  m.tube(at(.085,0),at(.085,1),.023,.023,color,6,STEEL)
  const n=Math.max(1,Math.round(Math.hypot(start[0]-end[0],start[2]-end[2])/(near?.167:1.336)))
  for(let i=0;i<=n;i++){
    const p=at(i===0||i===n?0:.085,i/n)
    m.post(...p,1.023-(i===0||i===n?0:.085),i%7?.014:.028,color,5)
  }
}
function frontStairs(m:Batch,gfx:Graphics,near:boolean){
  const {left,right,start,end,n}=mlSteps
  const mid=(left+right)*.5,w=right-left,H=mlTop-mlCourt
  m.box(mid,mlTop-1.447,(mlPorch+start)/2,w,2.882,start-mlPorch,stone,STONE)
  m.horizontal(mid,mlTop,(mlPorch+start)/2,w,start-mlPorch,0xd2cbc0,TILE)
  for(let j=0;j<n;j++){
    const u=(end-start)/n,v=start+(j+.5)*u,y=mlTop-j*H/n
    m.box(mid,y-.397,v,w,.796,u+.005,0xc6baaa,STONE)
    m.box(mid,y-.012,v+u*.5-.018,w+.017,.03,.062,0x837d71,STEEL)
  }
  for(const x of [left+.079,right-.085]){
    rail(m,[x,mlTop,34.103],[x,mlTop,x<0?start:37.93],near,trim)
    rail(m,[x,mlTop,start],[x,mlCourt,end+.124],near,trim)
  }
  for(let i=1;i<mlRamp.length;i++){
    m.quad(curb(i-1,1),curb(i-1,-1),curb(i,-1),curb(i,1),0xc9c1b4,STONE)
    for(const s of [-1,1]){
      const a=s>0?i:i-1,b=i+i-1-a
      m.quad(curb(a,s,-1.459),curb(b,s,-1.459),curb(b,s),curb(a,s),stone,STONE)
      rail(m,curb(i-1,s),curb(i,s),near)
    }
  }
  if(!near)return
  // Illuminated black letter board to the left of the Arts Quad entrance.
  m.frame(-5.704,mlCourt,42.194,.22,()=>{
    for(const s of [-1,1])m.box(s*1.014,1.103,0,.066,2.203,.313,0x302c29,STEEL)
    m.box(0,1.263,0,2.211,1.824,.286,0x322d2a,STEEL)
    m.box(0,1.844,.145,2.069,.532,.023,0xece4d1)
    m.box(0,.943,.154,2.069,1.113,.016,0xded6c3)
    for(let j=0;j<8;j++)m.box(0,.519+.126*j,.169,2.064,.009,.009,0xae9e89)
    gfx.poster.sign(m,'MODERN LANGUAGES',0,1.947,.164,1.911,.215,0,0xece4d1,ink)
    gfx.poster.sign(m,'THEATRE OF THE ARTS',0,1.731,.164,1.681,.166,0,0xece4d1,ink)
  })
  m.frame(5.66,mlCourt,41.763,-1.266,()=>{
    planting(m)
    m.box(0,.243,0,1.716,.51,2.046,0xb0a590,STONE)
    m.box(0,.508,0,1.754,.077,2.076,0xc8b69e,STONE)
    m.box(0,.539,0,1.53,.052,1.875,0x514834)
    m.box(0,.328,1.036,.717,.161,.031,0x6b5942,STEEL)
    gfx.poster.sign(m,'IL PORCELLINO',0,.328,1.054,.672,.105,0,0x45392a,0xf9deb0)
  })
}
export function languagesSite(site:CampusProps){
  const {left,right,start,end}=mlSteps
  const outdoor=site.physics.outdoor
  const bar=(a:Pt,b:Pt)=>outdoor.line(mlPoint(...a),mlPoint(...b),.061,mlCourt-.835,mlTop+1.018,true)
  bar([left,34.03],[left,end])
  bar([right,34.03],[right,37.915])
  bar([right,start],[right,end])
  for(const s of [-1,1])for(let i=1;i<mlRamp.length;i++){
    const [x,,z]=curb(i-1,s),[u,,v]=curb(i,s)
    bar([x,z],[u,v])
  }
  for(const d of [-1,1]){
    const p=mlPoint(mlCentre+d*3.759,36.998)
    outdoor.box(...p,.261,.263,mlYaw,mlCourt,4.081)
  }
  outdoor.box(...mlPoint(-5.704,42.194),2.21,.336,mlYaw+.22,mlCourt,2.211)
  artSite(site)
}

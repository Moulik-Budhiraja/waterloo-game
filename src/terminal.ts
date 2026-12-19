import {Batch,STEEL,STONE,PAINT,LIGHT,ROOF,type V} from './mesh.ts'
import {entryGrade,approach,approachEnd,landing,busway,stops,plazaGrade,returnStart,westCurb,westWalk} from './rail-line.ts'
import {terminalRoofs,terminalStops,columnTop,type TerminalRoof,type TerminalStop} from './terminal-plan.ts'
import type {CampusProps} from './site.ts'
import type {Graphics} from './graphics.ts'

const pi=Math.PI,half=pi*.5,grey=0xafb4b6,metal=0x929a9e,steel=0x4b565b
const snow=0xe4e5e3,white=0xf9f9f5,black=0x202b32,yellow=0xe7a723
const at=(m:Batch,f:()=>void)=>m.frame(busway.x,0,busway.z,busway.a,f)

// All sloping panels meet the same grade function used by the player.
// The central crossroads remain flush with the ends of the kerb ramps.
export const stopLineEnd=-28.13+.082
export function approachStripe(u:number){
  const t=Math.max(0,Math.min(1,(u-stopLineEnd)/(stops[1].left-stopLineEnd)))
  return 11.508+((stops[0].edge+stops[1].edge)*.5-11.508)*t*t*(3-2*t)
}
export function surface(m:Batch,start:number,end:number){
  at(m,()=>{
    const panel=(l:number,r:number,back:number,front:number,col:number,kind:number,h=0,walk=false)=>{
      const vertex=(u:number,v:number):V=>[u,(walk?plazaGrade(u,v):entryGrade(u,v)+.022)+h,v]
      m.quad(vertex(l,front),vertex(r,front),vertex(r,back),vertex(l,back),col,kind,[l,back,r,front])
    }
    const east=start>=101,centre=start>=68&&end<=102
    const top=stops[east?2:0].edge,bottom=stops[east?3:1].edge
    // The terrain supplies the asphalt on both sides of the junction.
    // Follow the widening kerb continuously, including the return triangle.
    const axis=(u:number)=>east?(top+bottom)*.5:approachStripe(u)
    if(start===returnStart){
      const apron=(u:number,d:number):V=>[u,busway.y(u,westCurb(u)-d)+.027,westCurb(u)-d]
      m.tri(apron(start,0),apron(end,0),apron(end,3.903),0x9a9690,168)
      const cuts=[start,start+3.34,-1.56,end]
      const horizontal=(u:number,j:number):V=>{
        const curb=westCurb(u),back=westWalk(u)
        const v=[curb,curb+.12,curb+.264,curb+1.581,back-1.206,back][j]
        return [u,plazaGrade(u,v),v]
      }
      for(let i=1;i<cuts.length;i++)for(let j=1;j<=5;j++){
        const a=cuts[i-1],b=cuts[i]
        m.quad(horizontal(a,j),horizontal(b,j),horizontal(b,j-1),horizontal(a,j-1),
          j===1?0x99988f:j===3?0x817f7e:0xc8c6c0,j<3?STONE:j===3?45:168)
      }
    }
    if(start===-25){
      for(const u of [-28.72,-28.13])panel(u-.082,u+.082,8.01,11.508,0xe6e3d9,0,.013)
      // Striped access aisle at the end of the parking row.
      for(let j=0;j<5;j++){
        const a=-25.89+1.54*j
        const point=(u:number,v:number):V=>[u,entryGrade(u,v)+.04,v]
        m.quad(point(a,-3.32),point(a+.14,-3.32),point(a+2.13,-7.55),point(a+1.99,-7.55),0xe2dfcf)
      }
      // Adjacent strips share vertices even at the two tightest radii.
      for(let i=1;i<approach.length;i++){
        const a=approach[i-1],b=approach[i]
        for(let j=0;j<landing[i].length-1;j++){
          const p=landing[i-1][j],q=landing[i][j],r=landing[i][j+1],s=landing[i-1][j+1]
          // The apron wedge closes to a point at either end.
          if(p[2]===s[2]){
            if(q[2]!==r[2])m.tri(p,q,r,0xc8c6c0,168)
          }else if(q[2]===r[2])m.tri(p,r,s,0xc8c6c0,168)
          else m.quad(p,q,r,s,j===0?0xa9a59b:0xc8c6c0,j===0?STONE:168,[p[0],p[2],r[0],r[2]])
        }
        const edge=(p:number[],v:number,h:number):V=>[p[0],entryGrade(p[0],v)+h,v]
        const outer=(p:number[])=>edge(p,8.01,.027)
        const inner=(p:number[])=>edge(p,p[2],.027)
        if(a[2]===8.01&&b[2]<8.01)m.tri(outer(a),outer(b),inner(b),0x9a9690,168)
        else if(a[2]<8.01)m.quad(outer(a),outer(b),inner(b),inner(a),0x9a9690,168)
      }
    }
    if(!centre){
      const stripe=(u:number,d:number):V=>{
        const v=axis(u)+d
        return [u,entryGrade(u,v)+.034,v]
      }
      const from=start===-25?stopLineEnd:start
      const n=start===-25?24:1
      for(let i=0;i<n;i++){
        const a=from+(end-from)*i/n,b=from+(end-from)*(i+1)/n
        m.quad(stripe(a,.066),stripe(b,.066),stripe(b,-.066),stripe(a,-.066),0xe2b951,0)
      }
    }
    for(const s of stops){
      const l=Math.max(s.id===3?approachEnd:s.left,start),r=Math.min(s.right,end)
      if(l>=r)continue
      const split=(b:number)=>s.edge-b*s.side
      const ends=[l,...[s.left+3.34,s.right-3.34].filter(u=>u>l&&u<r),r]
      const offsets=[0,.12,.245,.86,6.27,7.476]
      for(let j=1;j<ends.length;j++)for(let k=1;k<offsets.length;k++){
        const f=split(offsets[k-1]),b=split(offsets[k])
        const ramp=s.id!==4&&ends[j]<=s.left+3.34||ends[j-1]>=s.right-3.34
        const c=ramp&&k===3?0x8e4935:k===1?0x99988f:0xc8c6c0
        panel(ends[j-1],ends[j],Math.min(b,f),Math.max(b,f),c,ramp&&k===3?45:k<=2?STONE:168,0,true)
      }
      if(s.id===4&&l===s.left){
        // Transverse expansion joint and the separate recessed panel
        // beside the kerb. These are on the raised side of the taper.
        panel(l,l+.214,s.edge+.125,s.edge+3.417,0x565558,STEEL,.006,true)
        for(const d of [.068,.125])panel(l+d,l+d+.017,s.edge+.12,s.edge+3.417,black,0,.009,true)
        panel(l+.211,l+.787,s.edge+.134,s.edge+.736,0x735b55,45,.008,true)
      }
      // Ribbed rectangular tactile pads at the two crosswalk landings.
      for(const j of [0,1]){
        const x=j?s.right-1.211:s.left+1.211
        if(x<l||x>r||s.id<=4&&!j||s.id>=5&&j)continue
        const a=split(.864),b=split(2.392)
        panel(x-.304,x+.304,Math.min(a,b),Math.max(a,b),0x925a48,45,.008,true)
      }
      const p=s.id===3?8.01:s.edge+s.side*3.903
      panel(l,r,Math.min(p,s.edge),Math.max(p,s.edge),0x9a9690,168,.005)
      for(let i=Math.ceil(l/2.42);i<r/2.42;i++){
        const u=i*2.42
        panel(u-.012,u+.012,Math.min(p,s.edge),Math.max(p,s.edge),0x706c68,0,.011)
      }
    }
    if(centre){
      // Four contrasting cobbled corners and a continuous concrete apron.
      // The northern and southern through crossings are offset a little.
      panel(start,end,-2.42,24.98,0xbab6ae,43,.009)
      for(const [u,dir] of [[72.899,1],[95.751,-1]]){
        for(const k of [-1,1]){
          const back=k<0?.712:21.828,edge=k<0?7.473:14.746
          const pad=(l:number,r:number,t:number,b:number,c:number,kind:number,h:number)=>panel(Math.min(l,r),Math.max(l,r),Math.min(t,b),Math.max(t,b),c,kind,h)
          const off=u+dir*.99,bal=u-dir*.99
          for(let j=0;j<9;j++){
            const next=j+1,q=(edge-back)/9
            const extent=(y:number)=>Math.sqrt(Math.max(0,1-y*y/81))*6.226
            const pt=(x:number,v:number):V=>[x,busway.y(x,v)+.043,v]
            const vv=back+j*q,vh=back+next*q
            const p=pt(off,vv),r=pt(off+dir*extent(j),vv),t=pt(off+dir*extent(next),vh),f=pt(off,vh)
            if(next===9)m.tri((vh-vv)*dir<0?p:r,(vh-vv)*dir<0?r:p,f,0x868482,STONE)
            else if((vh-vv)*dir<0)m.quad(p,r,t,f,0x868482,STONE)
            else m.quad(r,p,f,t,0x868482,STONE)
          }
          const tip=dir>0?start:end
          pad(tip,bal,back,edge,0x878581,STONE,.021)
          pad(u-1.018,u+1.018,edge,edge+k*.687,0x99675c,45,.021)
          for(let j=1;j<9;j++){
            const x=off+dir*.639*j,endV=back+(edge-back)*Math.sqrt(1-(j*.639/6.226)**2)
            pad(x-.019,x+.019,back,endV,0xb5b0a1,0,.028)
          }
        }
        for(let i=0;i<7;i++)panel(u-1.474,u+1.474,7.854+i*.976,8.288+i*.976,0xece9df,0,.021)
      }
      for(const [v,delta] of [[-.808,.534],[23.5,0]]){
        for(let i=0;i<7;i++)panel(80.797+delta+i*1.106,81.314+delta+i*1.106,v-1.351,v+1.351,0xe9e5dd,0,.021)
        for(const x of [80.043+delta,88.523+delta])panel(x-.312,x+.312,v-1.227,v+1.227,0x986d60,45,.021)
      }
      for(const u of [69.994,98.329])panel(u-.173,u+.173,u<80?11.72:7.46,u<80?15.1:10.92,white,0,.026)
    }
  })
}
function roof(m:Batch,r:TerminalRoof){
  const {left:l,right:d,mid:x,v,high,piers}=r
  const y=busway.y(x,v)+.16+high-.582
  const w=d-l
  // Weathered top coping, dark fascia return and folded yellow soffit.
  m.box(x,y+.25,v,w,.497,4.81,snow,STEEL)
  // Paired roof drains (three on platform 4). The folds and the darker
  // staining on their west faces recur in both spring ortho flights.
  let start=l+.094
  const flat=(end:number)=>m.box((start+end)/2,y+.519,v,end-start,.096,4.67,0xeceae0,ROOF)
  for(let i=1;i<piers.length;i+=3){
    const u=piers[i],a=u-.944,b=u+.944
    flat(a)
    const corner=(x:number,k:number):V=>[x,y+.567,v+k*2.335]
    const p=corner(a,-1),q=corner(a,1),back=corner(b,1),end=corner(b,-1)
    const drain:V=[u,y+.507,v]
    m.tri(p,q,drain,0xbcae9d,ROOF)
    m.tri(q,back,drain,0xeceae0,ROOF)
    m.tri(back,end,drain,0xdad6cc,ROOF)
    m.tri(end,p,drain,0xeceae0,ROOF)
    m.post(u,y+.513,v,.014,.129,steel,8,.129,STEEL)
    start=b
  }
  flat(d-.094)
  for(const k of [-1,1]){
    m.box(x,y+.299,v+k*2.375,w,.551,.077,snow,STEEL)
    m.box(x,y+.589,v+k*2.359,w,.035,.112,grey,STEEL)
    m.box(x,y+.004,v+k*2.331,w,.041,.157,steel,STEEL)
    m.box(x+k*(w*.5-.038),y+.287,v,.081,.556,4.788,snow,STEEL)
    m.box(x+k*(w*.5-.065),y+.005,v,.134,.047,4.81,steel,STEEL)
    for(let j=1,n=Math.round(w/1.44);j<n;j++)m.box(l+w*j/n,y+.292,v+k*2.418,.012,.553,.012,steel,STEEL)
    for(let j=-1;j<=1;j++)m.box(x+k*(w*.5+.007),y+.292,v+1.21*j,.012,.546,.015,steel,STEEL)
  }
  // Valley lines land on the piers. Short facets at the ends return
  // to a level edge. The long light strips sit inside the fascia lip.
  for(let i=0;i<piers.length;i++){
    const u=piers[i],a=i===0?l+.096:(piers[i-1]+u)/2,b=i===piers.length-1?d-.096:(u+piers[i+1])/2
    for(const k of [-1,1]){
      const outer=v+k*2.276
      const p:V=[a,y-.018,outer],q:V=[b,y-.018,outer],c:V=[u,columnTop(r,u)+.069,v]
      const back:V=[a,i?y-.273:y-.031,v],end:V=[b,i===piers.length-1?y-.031:y-.273,v]
      m.tri(k>0?q:p,k>0?p:q,c,0xf4b944,PAINT)
      m.tri(k>0?p:back,k>0?back:p,c,0xf0ae3b,PAINT)
      m.tri(k>0?end:q,k>0?q:end,c,0xeea638,PAINT)
      m.tube([p[0],p[1]-.01,p[2]],c,.02,.019,0xe6c17f,4,STEEL)
      m.tube([q[0],q[1]-.01,q[2]],c,.019,.019,0xe6c17f,4,STEEL)
      if(k>0)m.tube(back,c,.026,.026,grey,5,STEEL)
      m.box((a+b)*.5,y-.042,v+k*2.285,b-a-.063,.026,.031,0xfff4dc,LIGHT)
    }
  }
  for(const camera of [l+1.032,d-1.032]){
    const z=v+r.side*1.848
    m.post(camera,y-.257,z,.169,.026,snow,8,.043,STEEL)
    m.post(camera,y-.408,z,.157,.112,snow,12,.076,STEEL)
    m.post(camera,y-.469,z,.072,.074,black,12,.097)
  }
}
function pier(m:Batch,x:number,v:number,y:number,h:number,ledge:boolean){
  m.box(x,y+.073,v,.719,.186,.72,0x999691,STONE)
  m.box(x,y+.185,v,.654,.043,.655,steel,STEEL)
  m.box(x,(y+h)/2+.092,v,.637,h-y-.152,.633,snow,STEEL)
  m.box(x,h+.069,v,.737,.245,.731,snow,STEEL)
  for(const k of [-1,1]){
    m.box(x-.211*k,(y+h)/2+.08,v+k*.32,.016,h-y-.192,.008,metal,STEEL)
    m.box(x+k*.321,(y+h)/2+.08,v+k*.222,.008,h-y-.192,.014,metal,STEEL)
    m.frame(x+k*.322,y,v,k*half,()=>etiquette(m))
  }
  if(ledge){
    m.box(x,y+1.112,v,1.168,.052,1.158,grey,STEEL)
    m.box(x,y+1.074,v,1.148,.033,1.132,steel,STEEL)
    for(const k of [-1,1])m.box(x+k*.147,y+1.237,v+.33,.156,.13,.043,steel,STEEL)
  }
}

function etiquette(m:Batch){
  m.box(0,1.411,.003,.143,.683,.009,black)
  m.face(0,1.081,.009,.145,.064,0x165a9d)
  for(let j=0;j<3;j++){
    const y=1.679-j*.119
    m.face(0,y+.023,.011,.019,.019,white)
    m.face(0,y-.008,.011,.013,.039,white)
    for(const k of [-1,1]){
      m.tri([0,y-.012,.012],[k*.018-.005,y-.045,.012],[k*.018+.005,y-.045,.012],white)
      m.face(k*.013,y+.002,.012,.026,.008,white)
    }
  }
  m.face(0,1.262,.01,.05,.048,0xb55e48)
  for(let j=0;j<2;j++)m.face(0,1.184+j*.019,.012,.092,.005,white)
}
function wayfinding(m:Batch,gfx:Graphics){
  // Looking west from the first column on platform 4.
  m.frame(.098,0,0,half,()=>{
    etiquette(m)
    m.box(0,2.778,0,.632,.213,.028,black,STEEL)
    for(const [i,text] of ['Ring Road/Laurel Trail','Platforms  1  2'].entries()){
      const y=2.833-i*.107
      gfx.poster.sign(m,text,.041,y,.018,.494,.079,0,black,white,'rail')
      m.box(-.26,y,.017,.009,.052,.006,white)
      for(const k of [-1,1])m.tube([-.26,y+.031,.021],[-.26+k*.021,y+.004,.021],.006,.006,white,4)
    }
  })
}
function stationBin(m:Batch){
  m.post(0,0,0,.083,.29,black,16)
  m.post(0,.082,0,.839,.302,0xabaeab,16,.308,STEEL)
  m.post(0,.922,0,.054,.31,black,16)
  m.post(0,.976,0,.079,.316,grey,16,.258,STEEL)
  for(const k of [-1,1]){
    m.box(0,.479,k*.308,.115,.946,.085,steel,STEEL)
    m.box(0,.778,-k*.349,.099,.118,.006,k===1?0x44826b:0x196eab)
    m.box(k*.311,.829,0,.013,.133,.291,black)
  }
}

function platformPanel(m:Batch,gfx:Graphics,id:number,x:number,y:number,z:number,go=false){
  const code=go?'GO':'GRT'
  m.box(x,y,z,3.551,.477,.054,black)
  gfx.poster.sign(m,'Platform '+id,x-.26,y,z+.032,2.617,.344,0,black,white,'rail')
  m.box(x+1.103,y,z+.032,.019,.433,.012,metal,STEEL)
  gfx.poster.sign(m,code,x+1.435,y,z+.033,.499,.195,0,black,white,'rail')
}
function room(m:Batch,gfx:Graphics,r:TerminalRoof){
  m.box(0,2.93,.361,7.624,.681,1.856,snow,STEEL)
  m.box(0,2.609,.36,7.634,.089,1.878,metal,STEEL)
  platformPanel(m,gfx,r.platform,0,2.911,1.329,r.id===1035250382)
  m.frame(0,0,-.611,pi,()=>platformPanel(m,gfx,r.platform,0,2.911,0,r.id===1035250382))
  // One full-height, silver-clad end, the other a half-depth pier.
  m.box(-3.493,1.31,.354,.628,2.621,1.841,snow,STEEL)
  m.box(3.493,1.315,-.24,.633,2.622,.679,snow,STEEL)
  m.box(-3.495,.067,.354,.645,.154,1.854,0xa5a59e,STONE)
  m.box(3.496,.069,-.232,.663,.158,.697,0xa5a59e,STONE)
  for(const k of [-1,1]){
    m.box(k*3.187,1.326,-.511,.029,2.53,.084,metal,STEEL)
    m.box(k*3.816,1.316,-.14,.014,2.593,.015,steel)
    m.box(k*3.816,2.616,.354,.014,.014,1.818,steel)
    m.box(k*1.903,1.36,1.244,.014,2.437,.061,steel,STEEL)
    m.box(k*1.901,.109,1.239,.085,.171,.146,grey,STEEL)
    m.box(k*1.902,2.517,1.239,.079,.246,.146,grey,STEEL)
    for(const v of [-.524,1.244]){
      const span=v>0?3.814:6.413
      m.box(0,.093,v,span,.143,.091,grey,STEEL)
      m.box(0,2.537,v,span,.072,.081,steel,STEEL)
      m.box(0,1.254+.041*k,v,span,.031,.024,yellow,PAINT)
    }
  }
  for(const x of [-1.587,0,1.587])m.box(x,1.344,-.528,.016,2.394,.03,metal,STEEL)
  for(const x of [-.637,.637])m.box(x,1.344,1.245,.011,2.394,.023,grey,STEEL)
  m.box(0,2.528,.312,4.626,.029,.121,0xfffbeb,LIGHT)
  for(const x of [-1.48,1.48])m.frame(x,1.254,1.268,0,()=>{
    for(let i=0;i<12;i++){
      const t=i*pi/6,k=t+pi/6
      m.tube([.065*Math.sin(t),.065*Math.cos(t),0],[.065*Math.sin(k),.065*Math.cos(k),0],.011,.011,yellow,4)
    }
    m.tube([-.045,.045,0],[.045,-.045,0],.011,.011,yellow,4)
  })
  const panel=terminalStops.filter(q=>q.platform===r.platform).sort((a,b)=>Math.abs(a.u-r.mid)-Math.abs(b.u-r.mid))[0]
  if(panel) m.frame(-3.163,0,.34,half,()=>directory(m,gfx,panel))
}
function directory(m:Batch,gfx:Graphics,stop:TerminalStop){
  const green=stop.code===102800,blue=green?0x417236:0x125588
  const rows=stop.routes
  m.box(0,1.484,0,1.146,1.131,.041,steel,STEEL)
  m.box(0,1.48,.025,1.092,1.057,.026,white)
  m.box(0,1.893,.045,1.094,.234,.026,blue)
  gfx.poster.sign(m,'Stop '+stop.code,0,1.892,.062,.956,.147,0,blue,white,'rail')
  const pitch=.771/rows.length
  for(const [i,[id,to]] of rows.entries()){
    const y=1.745-(i+.5)*pitch
    m.box(-.419,y,.049,.209,.129,.018,blue)
    gfx.poster.sign(m,id,-.417,y,.063,.184,.101,0,blue,white,'rail')
    gfx.poster.sign(m,to,.098,y,.049,.741,.091,0,white,black,'rail')
  }
}
function ring(m:Batch){
  m.post(0,0,0,.965,.041,black,9,.04,STEEL)
  m.post(0,0,0,.04,.114,steel,10,.094,STEEL)
  for(let i=0;i<16;i++){
    const t=pi*i/8,b=t+pi/8
    m.tube([0,.617+.207*Math.sin(t),.211*Math.cos(t)],[0,.617+.207*Math.sin(b),.211*Math.cos(b)],.023,.023,black,6,STEEL)
  }
}
function lamp(m:Batch,gfx:Graphics,stop?:TerminalStop){
  m.box(0,.219,0,.498,.497,.486,0x9d998e,STONE)
  m.box(0,.498,0,.338,.141,.334,metal,STEEL)
  m.post(0,.526,0,7.156,.094,grey,10,.067,STEEL)
  for(const k of [-1,1]){
    m.tube([0,6.985,0],[0,6.985,k*2.037],.041,.04,metal,7,STEEL)
    m.tube([0,7.468,0],[0,6.985,k*1.859],.013,.013,steel,5,STEEL)
    m.box(0,6.992,k*2.183,.285,.088,.595,steel,STEEL)
    m.box(0,6.948,k*2.202,.24,.025,.511,0xfff5d6,LIGHT)
  }
  if(!stop)return
  const go=stop.code===102800,ink=go?0x357842:0x18528b
  const u=stop.platform%2===0?-1:1
  m.box(.37*u,4.721,0,.641,1.412,.028,0x0e75a9)
  m.tube([0,5.468,0],[.738*u,5.468,0],.018,.017,steel,6)
  m.box(0,1.642,-.078,.128,.856,.018,black)
  for(let i=0;i<3;i++)m.box(0,1.83-.21*i,-.095,.078,.082,.016,white)
  for(const k of [-1,1])m.frame(0,0,0,k<0?pi:0,()=>{
    const x=.317*u*k
    gfx.poster.sign(m,'GRT',.37*u*k,4.291,.019,.47,.156,0,0x0e75a9,white,'rail')
    gfx.poster.sign(m,'Waterloo',.37*u*k,5.102,.019,.572,.172,0,0x0e75a9,white,'rail')
    const w=go?.648:.314
    const base=go?2.511:2.408
    m.box(x,base+.382,.031,w,.773,.029,white)
    m.box(x,base+.723,.049,w,.128,.019,ink)
    m.box(x,base+.082,.049,w,.156,.019,ink)
    gfx.poster.sign(m,go?'GO':'GRT',x,base+.722,.062,w*.8,.089,0,ink,white,'rail')
    gfx.poster.sign(m,String(stop.code),x,base+.084,.062,w*.8,.086,0,ink,white,'rail')
    const step=.484/stop.routes.length
    for(const [i,[id,to]] of stop.routes.entries()){
      const y=base+.655-step*(i+.5)
      gfx.poster.sign(m,go?id+'  '+to:id,x,y,.059,w*.868,Math.min(step*.898,.142),0,white,ink,'rail')
    }
  })
}

function shelter(site:CampusProps,glass:Batch,r:TerminalRoof){
  const {gfx}=site,{mid,v,high,side:s,freestanding,rooms,benches,rings}=r
  const top=busway.y(mid,v)+.16+high-.582,turn=s<0?pi:0
  const barrier=(u:number,z:number,w:number,d:number,h:number,cam=true)=>{
    site.physics.outdoor.box(...busway.world(u,z),w,d,busway.a,plazaGrade(u,z)-.138,h+.138,cam)
  }
  for(const u of freestanding){
    barrier(u,v,.647,.641,3.237)
    if(u===r.piers[4])barrier(u,v,1.168,1.158,1.163,false)
  }
  for(const u of rings)barrier(u,v,.099,.472,.961,false)
  for(const [u,z,w] of benches){
    barrier(u,z,w,.519,1.047,false)
    const n=Math.floor(w/.67)
    for(let j=0;j<n;j++){
      const q=u+(j-(n-1)/2)*.663,[x,b]=busway.world(q,z)
      site.seat(x,plazaGrade(q,z),b,busway.a+turn).radius=1.334
    }
  }
  for(const u of rooms){
    const y=plazaGrade(u,v),[x,z]=busway.world(u,v)
    barrier(u,v-.522*s,6.421,.089,2.644)
    barrier(u,v+1.244*s,3.902,.087,2.644)
    barrier(u-s*3.493,v+.354*s,.656,1.858,2.644)
    barrier(u+s*3.493,v-.24*s,.655,.69,2.644)
    glass.frame(x,y,z,busway.a+turn,()=>{
      glass.face(0,1.364,-.526,6.413,2.363,0xb9cbd1)
      glass.face(0,1.364,1.245,3.816,2.363,0xb9cbd1)
    })
    gfx.air?.add(x,y+2.558,z,5.54,.733)
  }
  for(const q of r.piers)for(const k of [-1,1]){
    const [x,z]=busway.world(q,v+k*2.228)
    gfx.air?.add(x,top-.055,z,6.42,.628)
  }
  site.add(...busway.world(mid,v),m=>terminalRoofGeometry(m,gfx,r))
}
export function terminalRoofGeometry(m:Batch,gfx:Graphics,r:TerminalRoof){
  const {v,freestanding,rooms,rings}=r,turn=r.side<0?pi:0
  at(m,()=>{
    roof(m,r)
    for(const q of freestanding)pier(m,q,v,plazaGrade(q,v),columnTop(r,q)+.0535,q===r.piers[4])
    for(const q of rooms)m.frame(q,plazaGrade(q,v),v,turn,()=>room(m,gfx,r))
    for(const q of rings)m.frame(q,plazaGrade(q,v),v,0,()=>ring(m))
  })
}
export function busTerminal(site:CampusProps,glass:Batch){
  for(const [a,b] of [[-25,returnStart],[returnStart,stops[1].left],[stops[1].left,33],[33,68.4],[68.4,101.86],[101.86,143.446],[143.446,198.56]]){
    site.add(...busway.world((a+b)*.5,10),m=>surface(m,a,b))
  }
  for(const r of terminalRoofs)shelter(site,glass,r)
  const post=(u:number,v:number,stop?:TerminalStop)=>{
    const [x,z]=busway.world(u,v),y=plazaGrade(u,v)
    site.physics.outdoor.box(x,z,.498,.486,busway.a,y-.123,.712)
    site.physics.outdoor.circle(x,z,.094,y-.116,7.718)
    for(const k of [-1,1]){
      const [a,b]=busway.world(u,v+2.186*k)
      site.gfx.air?.add(a,y+6.923,b,13.27,.838,true)
    }
    site.add(x,z,m=>m.frame(x,y,z,busway.a,()=>{
      lamp(m,site.gfx,stop)
      if(u===-2.637)wayfinding(m,site.gfx)
    }))
  }
  for(const stop of terminalStops)post(stop.u,stop.v,stop)
  for(const [u,v] of [[-2.637,21.962],[63.23,.766],[107.471,22.64],[149.92,.367],[192.67,.321]])post(u,v)
  // The bin and the lamp lie on opposite sides of the approach path.
  const u=-1.321,v=18.018,[x,z]=busway.world(u,v),y=plazaGrade(u,v)
  site.physics.outdoor.circle(x,z,.319,y-.064,1.131,false)
  site.add(x,z,m=>m.frame(x,y,z,busway.a,()=>stationBin(m)))
}

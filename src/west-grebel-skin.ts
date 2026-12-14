import {edgeFrame} from './layout.ts'
import {local,random} from './geo.ts'
import {Batch,BRICK,GLASS,LIGHT,SLATS,STEEL,STONE,WOOD,type V} from './mesh.ts'
import type {Skin} from './park-club-kit.ts'
import {band,cap,doors,elevation,flat,ribbon} from './west-facade.ts'
import {pi,half,cream,iron,trim} from './west-shell.ts'
import {gBase,gElev,gDoor,gProjection,gWing,gWorld,gOrigin,gYaw,gAtriumTop,gMusicTop,gLibraryTop,
  gRidge,gLounge,gColumns,grebelApts} from './west-grebel-plan.ts'
import {grebelRoof} from './west-grebel-roof.ts'
import {grebelApartments} from './west-grebel-apts.ts'

type Row=Parameters<typeof cap>[0]
const almond=0xc2aa86,cocoa=0x71493f,chestnut=0x895c42,slate=0x5b6366,pewter=0xa4a6a6,
  linen=0xedece3,pearl=0xdeddd9,cement=0xaca59c,fieldstone=0xa49379,burgundy=0x823e3f
const wide=ribbon({colour:linen,sill:.145,head:3.301,pitch:1.739,jamb:.081,frame:linen,panes:1,offset:2.171})
const dark=ribbon({colour:cocoa,sill:.198,head:2.826,pitch:3.113,jamb:.316,frame:pearl,panes:2,offset:2.175})
const study=ribbon({colour:almond,sill:.873,head:2.86,pitch:3.216,jamb:1.197,frame:linen,panes:2,offset:.524})

// Warm limestone cladding with the narrow metal-framed windows of
// the academic wing. The top row retains the little pitched heads.
function music(s:Row,i:number){
  const {m,edge}=s,w=edge.length
  const regular=i===23||i===24||i===30
  band(s,-3.12,gElev[1],cement,STONE)
  band(s,gElev[1],gBase,0x533b30,BRICK,regular?ribbon({colour:0x513c33,sill:.052,head:2.486,
    pitch:3.114,jamb:2.027,panes:2,offset:.693,frame:pearl}):undefined)
  if(!regular){
    band(s,gBase,gMusicTop,0xb99674)
    cap(s,gMusicTop+.18,linen,.61)
    return
  }
  const n=Math.round(w/3.132),pitch=w/n
  const bay=ribbon({colour:linen,kind:STEEL,sill:.624,head:2.813,pitch,jamb:pitch-1.154,panes:2,offset:.644,frame:linen})
  band(s,gBase,7.522,almond,STEEL,bay)
  band(s,7.522,11.189,almond,STEEL,bay)
  flat(m,0,w,11.18,gMusicTop,linen,STEEL)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    for(const k of [-1,1]){
      m.box(x+k*(.713+(pitch-1.426)*.25),7.593,.149,(pitch-1.426)*.5+.011,6.933,.117,0xba9776,STEEL)
      m.tube([x,11.194,.219],[x+.595*k,10.896,.219],.046,.046,linen,5,STEEL)
    }
    m.tri([x-.564,10.886,.19],[x+.564,10.886,.19],[x,11.162,.19],0x252b32,GLASS)
    m.face(x,10.619,.188,1.123,.565,0x333839,GLASS)
    for(const sill of [4.755,8.143]){
      m.face(x,sill+1.044,.158,1.074,2.147,0x3a4041,GLASS)
      m.box(x,sill+1.035,.191,.047,2.138,.043,linen,STEEL)
      m.box(x,sill+.634,.191,1.094,.046,.043,linen,STEEL)
    }
  }
  cap(s,gMusicTop+.18,linen,.548)
}

// Upper openings over the drop-off are offset by half a panel.
// The last two bays lead into the glazed return facing the Music wing.
const libraryHeads=[[.562,3.184,6.368,9.564,13.617,15.943,18.376],[1.299,4.465,7.749,10.953,15.025,17.314]]
function courtFront(s:Row,i:number){
  const {edge,m,near}=s,w=edge.length,stop=w*.5
  const base=gElev[3]-.151
  const paint=0x999491,pale=0xd2cfca
  for(const [y,Y,c] of [[base,8.139,pale],[10.983,12.421,pale],[15.193,16.295,pale],[16.295,gLibraryTop,pewter]]){
    flat(m,0,w,y,Y,c,STEEL)
  }
  for(const k of [0,1]){
    const lo=k?12.421:8.139,hi=k?15.193:10.983,y=(lo+hi)*.5
    const centres=i===15?libraryHeads[k].map(x=>x-stop):
      i===13&&k===1||i===12&&k===0?[0]:[]
    const span=Math.min(1.149,w-.096),h=hi-lo
    let left=-stop
    for(const x of centres){
      const start=Math.max(x-span/2,-stop),end=Math.min(x+span/2,stop)
      flat(m,(left+start)/2,start-left,lo,hi,paint,STEEL)
      const u=(start+end)/2,d=end-start
      s.glass.face(...m.world(u,y,.039),d,h,0x7293a9,0,edge.yaw)
      m.face(u,y,.092,d+.005,h+.009,0x292e32,GLASS)
      if(near){
        for(const side of [-1,1])m.box(u+side*(d*.5-.02),y,.118,.058,h,.102,iron,STEEL)
        m.box(u,lo+.791,.118,d,.043,.075,iron,STEEL)
        m.box(u,lo-.053,.124,d+.063,.073,.157,slate,STEEL)
      }
      left=end
    }
    flat(m,(left+stop)*.5,stop-left,lo,hi,paint,STEEL)
    if(near){
      const n=Math.ceil(w/1.013)
      for(let j=0;j<n;j++){
        const u=-stop+j*w/n
        if(centres.every(x=>Math.abs(x-u)>span*.5))m.box(u,y,.118,.018,h,.014,0x737172,STEEL)
      }
    }
  }
}
function tower(s:Row,i:number){
  const {edge,m,near}=s,w=edge.length
  const low=gElev[3]-.151
  if(i>=10&&i<=19){courtFront(s,i);return}
  const corner=w<1.912
  if(corner){
    flat(m,0,w,low,gLibraryTop,pewter,STEEL)
    if(near)m.box(w/2,11.817,.119,.017,9.37,.026,0x74797b,STEEL)
    return
  }
  if(i===20){
    band(s,low,gLibraryTop,iron,STEEL,ribbon({colour:iron,sill:.732,head:8.869,pitch:1.111,
      jamb:.083,offset:3.752,panes:1,frame:iron,kind:STEEL}))
    return
  }
  const n=w>19?7:w>14?5:w>9?3:1
  const o=[low,11.674,gLibraryTop]
  for(let j=0;j<2;j++){
    const h=o[j+1]-o[j],d=o[j],span=w/n
    const panel=ribbon({colour:pewter,kind:STEEL,sill:.841,head:h-.664,pitch:span,jamb:Math.max(.673,span-1.133),
      panes:1,frame:iron,offset:.657,glass:0x8fa2b4})
    band(s,d,o[j+1],pewter,STEEL,panel)
    m.box(0,d+.411,.091,w+.009,.828,.077,pearl,STEEL)
    if(near)for(let k=0;k<n;k++){
      const x=span*(k+.5)-w*.5
      m.box(x,d+.809,.167,1.191,.071,.247,slate,STEEL)
      for(const sign of [-1,1])m.box(x+.574*sign,d+h*.516,.138,.062,h-1.472,.139,iron,STEEL)
      m.face(x-.293,d+h*.52,.162,.483,h-1.676,0x26343c,GLASS)
      m.box(x+span*.5,d+h*.536,.119,.014,h-1.386,.022,0x86898c,STEEL)
    }
  }
  cap(s,gLibraryTop,pearl,.542)
  m.box(0,11.656,.126,w+.043,.704,.039,pearl,STEEL)
}

function atrium(s:Row,i:number){
  const {m,edge}=s,w=edge.length
  const top=i===32?13.147:12.238
  band(s,-1.627,.741,slate,STONE)
  band(s,.741,top,iron,STEEL,ribbon({colour:iron,kind:STEEL,sill:.069,head:13.4,pitch:1.67,jamb:.069,
    panes:1,frame:0x647171,offset:3.26,glass:0x81b7b6}))
  flat(m,0,w,top,gAtriumTop,linen,STEEL)
  for(const z of [0,.062])for(const y of [4.082,7.331,10.492])m.box(0,y,z,w,.082,.078,0x607076,STEEL)
  cap(s,gAtriumTop,pearl)
  if(i===32)return
  const count=Math.floor(w/1.517)
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    const h=Math.max(.029,1.881-.346*(i===31?j:count-1-j))
    m.box(x,top-h*.5,.068,w/count+.008,h,.149,linen,STEEL)
  }
}

function residence(s:Row,i:number,upper=false){
  const {m,edge}=s,w=edge.length
  const y=gElev[3],h=gRidge.low
  if(!upper){
    band(s,-.718,gBase,chestnut)
    band(s,gBase,y,chestnut,BRICK,i===12?dark:undefined)
  }
  if(i===3){
    band(s,y,h,0x925c45)
    cap(s,h)
    return
  }
  const solid=i===4||i===2||i===37||i===12
  for(const [a,b] of [[y,gElev[4]],[gElev[4],h]]){
    const crown=a>9
    const strip=ribbon({colour:chestnut,sill:crown?.757:.873,head:b-a-.128,pitch:3.562,jamb:.14,
      frame:linen,panes:4,offset:crown?.703:.634,solid})
    if(i===4){
      const pitch=gRidge.pitch
      const through=ribbon({colour:chestnut,sill:crown?.757:.873,head:b-a-.128,pitch,jamb:.14,
        frame:linen,panes:4,offset:crown?.703:.634})
      for(let j=0;j<15;j++){
        const lo=w*(-.5)+Math.max(0,j-.5)*pitch,hi=j===14?w*.5:-w*.5+(j+.5)*pitch
        const x=(lo+hi)*.5
        const clear=Math.abs(gRidge.start+w*.5+x-gLounge)<pitch
        ;(clear?through:strip)(s,x,hi-lo,a,b)
      }
    }else band(s,a,b,chestnut,BRICK,strip)
    m.box(0,a+.105,.146,w+.062,.199,.203,linen,STEEL)
  }
  const count=Math.max(1,Math.round(w/gRidge.pitch))
  for(let j=0;j<=count;j++){
    const x=i===4?Math.min(w/2,-w/2+Math.max(0,j-.5)*gRidge.pitch):w*(j/count-.5)
    m.box(x,(y+h)*.5,.147,.131,h-y,.207,linen,STEEL)
  }
}

// Independent facets give the chapel windows their coloured bands on
// both faces, with dark came following the tessellation and the central sun.
function stained(m:Batch,w:number,y:number,h:number,near:boolean){
  const cols=near?22:11,rows=near?6:3
  const lead=0x292e2b,randomize=random(18503),dx=w/cols,dy=h/rows
  const nodes:V[][]=[]
  m.box(0,y,0,w,h,.172,lead)
  for(let i=0;i<=cols;i++){
    const line:V[]=[]
    for(let j=0;j<=rows;j++)line.push([(i-cols*.5)*dx+(i&&i<cols?randomize()-.5:0)*dx*.531,
      y+(j-rows*.5)*dy+(j&&j<rows?randomize()-.5:0)*dy*.487,0])
    nodes.push(line)
  }
  function facet(a:V,b:V,c:V){
    const x=(a[0]+b[0]+c[0])/3,t=(a[1]+b[1]+c[1])/3
    const d=Math.hypot((x-.127)*.769,t-y+.081)
    const n=Math.abs(Math.floor(2.78*d+.97*Math.sin(3.26*x+2.61*t)))
    const spectrum=[0xfdf1c5,0xf2b91d,0xc5341c,0xf08017,0xe9cf29,0x219489,0x255a9a,0x52aa70,0x7ebba7,0x3674b6,0x372c75]
    const colour=spectrum[Math.min(n,spectrum.length-1)]
    for(const k of [-1,1]){
      const v=(p:V):V=>[p[0]*.923+x*.077,p[1]*.923+t*.077,.094*k]
      m.tri(v(a),v(k<0?c:b),v(k<0?b:c),colour,near?LIGHT:GLASS)
    }
  }
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=nodes[i][j],b=nodes[i+1][j],c=nodes[i+1][j+1],d=nodes[i][j+1]
    if((i+j)%2){facet(a,b,d);facet(d,b,c)}
    else{facet(a,b,c);facet(c,d,a)}
  }
  for(let j=0;j<=6;j++)m.box(w*(j/6-.5),y,0,.071,h+.175,.234,slate,STEEL)
  m.box(0,y,0,w+.072,.057,.225,slate,STEEL)
}
function chapel(s:Row,i:number){
  const {m,edge}=s,w=edge.length
  const through=i===41||i===44
  band(s,-.976,gBase,chestnut)
  band(s,gBase,gElev[3],fieldstone,STONE,through?ribbon({colour:fieldstone,kind:STONE,sill:.551,head:2.687,
    pitch:11,jamb:2.241,panes:6,offset:1.323,frame:linen}):undefined)
  if(through){
    flat(m,0,w,gElev[3],7.876,fieldstone,STONE)
    flat(m,0,w,10.166,10.879,fieldstone,STONE)
    const span=w-2.257
    for(const k of [-1,1])flat(m,k*(span*.5+.565),1.13,7.875,10.166,fieldstone,STONE)
    stained(m,span,9.021,2.293,s.near)
    m.box(0,7.434,.328,w-.396,.153,.715,linen,STEEL)
  }else flat(m,0,w,gElev[3],10.843,fieldstone,STONE)
}

function doorsAndFrame(s:Row,i:number){
  const {m}=s,w=s.edge.length
  if(i>=13&&i<=22){
    band(s,-2.216,gElev[1],cement,STONE)
    band(s,gElev[1],gBase,cocoa,BRICK,i===16?study:undefined)
    band(s,gBase,gElev[3]-.102,cocoa,BRICK,i===16||i===19||i===21?dark:undefined)
    if(i===17){
      const right=w*.5-1.594
      m.frame(right,0,.144,0,()=>{
        m.box(0,5.602,0,2.422,2.957,.055,iron,STEEL)
        for(const k of [-1,1])m.face(k*.562,5.587,.037,1.052,2.773,0x303537,GLASS)
        m.box(0,5.012,.062,2.312,.059,.078,pewter,STEEL)
      })
    }
    if(i===13){
      band(s,gElev[3]-.104,gLibraryTop,pewter,STEEL,ribbon({colour:pewter,kind:STEEL,sill:.851,head:8.014,pitch:3.644,jamb:2.28,panes:1,frame:iron}))
    }
    return
  }
  if(i>=5&&i<=11){
    if(i===8){
      band(s,-.531,gBase,chestnut)
      band(s,gBase,7.774,chestnut,BRICK,ribbon({colour:chestnut,sill:1.922,head:2.822,
        pitch:2.917,jamb:.657,panes:2,frame:pearl,offset:.244}))
    }else band(s,-.531,7.774,chestnut)
    cap(s,8.047,slate,.293)
    if(i===8||i===9)m.box(0,6.962,.078,w*.731,.79,.203,iron,SLATS)
    if(i===9){
      m.box(1.072,5.421,.114,2.454,2.714,.137,slate,STEEL)
      m.box(1.072,6.977,.494,3.185,.152,1.038,iron,STEEL)
    }
    return
  }
  const hall=i===34||i===35
  band(s,-1.452,gElev[1],cocoa)
  band(s,gElev[1],gBase,cocoa,BRICK,hall?dark:undefined)
  band(s,gBase,7.672,linen,STEEL,wide)
  cap(s,7.782,slate,.211)
  if(hall&&i===34)flat(m,0,w,7.664,14.672,pearl,SLATS)
}

export const grebelSkin:Skin=(m,g,l,gfx,near)=>{
  if(l.b.id===grebelApts){grebelApartments(m,g,l,gfx,near);return}
  for(const [i,e] of l.edges.entries())elevation(m,g,l,e,near,s=>{
    if(i===0||i===1){
      band(s,1.176,gElev[3],fieldstone,STONE)
      band(s,gElev[3],10.604,fieldstone,STONE,wide)
    }else if(i>=2&&i<=4||i===12)residence(s,i)
    else if(i>=23&&i<=30)music(s,i)
    else if(i>=31&&i<=33)atrium(s,i)
    else if(i>=41)chapel(s,i)
    else doorsAndFrame(s,i)
    if(s.d){
      const [x,z]=local(e.x,e.z,e.yaw,s.d.x,0)
      const mark=gDoor.find(d=>{const p=gWorld(d[0],d[1]);return Math.hypot(p[0]-x,p[1]-z)<.46})
      doors(s,gfx,mark?.[4]||'CONRAD GREBEL',burgundy,i!==19&&i!==39)
    }
  })
  const upper=edgeFrame([...gProjection,gWing[0]].map(p=>gWorld(...p)))
  for(const [i,e] of upper.entries())if(i>0&&i<upper.length-1)elevation(m,g,l,e,near,s=>tower(s,i))
  for(const [a,b,i] of [[-34.832,8.867,37],[8.867,18.956,34]]){
    const e=edgeFrame([gWorld(b,-6.724),gWorld(a,-6.724)])[0]
    elevation(m,g,l,e,near,s=>residence(s,i,true))
  }
  m.frame(gOrigin[0],0,gOrigin[1],gYaw,()=>{
    m.frame(40.567,5.849,18.406,half,()=>{
      gfx.poster.sign(m,'Conrad Grebel',0,.258,0,4.442,.601,0,0x774c3f,linen)
      gfx.poster.sign(m,'University College',0,-.286,0,4.882,.528,0,0x774c3f,linen)
    })
    for(const [x,z] of gColumns){
      m.post(x,2.471,z,4.765,.218,linen,11,.218,STEEL)
      m.post(x,3.899,z,.227,.256,cement,11,.256,STONE)
    }
    for(const z of [5.176,9.514,15.941,22.76])m.box(42.279,7.112,z,.704,.103,.697,0xf9ecd8,LIGHT)
    m.frame(-67.861,11.458,.435,-half,()=>{
      gfx.poster.sign(m,'Conrad Grebel',0,.328,0,4.715,.64,0,chestnut,linen)
      gfx.poster.sign(m,'University College',0,-.337,0,5.283,.54,0,chestnut,linen)
    })
  })
  grebelRoof(m,near)
}

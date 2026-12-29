import {Batch,BOARD,LIGHT,PAINT,PLASTER,STEEL,STONE,TILE,WOOD,PANEL,UPHOLSTERY,tint} from './mesh.ts'
import {pi,half,ink,ivory,oak,mahogany,silver,book,chair} from './furniture.ts'
import {random,local,type Pt} from './geo.ts'
import {illustration,vent,GRANITE} from './takeout.ts'
import {shopShell,black,white,grey,graphite,brown,gridLights,board} from './shoproom.ts'
import type {Room} from './room.ts'

type Goods='toiletries'|'grocery'|'cold'|'wellness'|'snacks'|'books'
const almond=0xeee4ce,walnut=0xa25a34,linen=0xefeae1
// Aisles are double-sided. Use a shallow row of individually sized stock
// with print on the visible faces and one continuous back row.
export function shelving(r:Room,x:number,z:number,a:number,w:number,h:number,rows:number,kind:Goods,two=false,finish=walnut){
  const m=r.m,cold=kind==='cold',small=kind==='toiletries'||kind==='wellness',depth=two?.813:cold?.808:.471
  const wood=finish===walnut||finish===mahogany
  const rand=random(7683+Math.floor(w*2345+x*101.77+z*193))
  const shelf=cold?0x393838:wood&&h<1.8?0x784521:0xe2ddcf
  const variants=kind==='books'?1:3
  m.frame(x,0,z,a,()=>{
    const cap=cold?.244:0,step=(h-.123-cap)/rows,seg=Math.max(1,Math.round(w/1.025)),sw=(w-.061)/seg
    m.box(0,.082,0,w-.062,.154,depth-.076,0x48433e)
    m.box(0,h/2,two?0:.028-depth*.5,w,h,.052,cold?ink:almond,BOARD)
    for(const side of [-1,1]){
      m.box((w-.038)*.5*side,h*.477,0,.047,h*.956,depth,finish,wood?WOOD:STEEL)
      m.tube([(w*.5-.038)*side,h*.954,0],[w*.5*side,h*.954,0],.046,.046,finish,10)
      if(small&&two){
        const u=side*(w/2+.046)
        m.frame(u,.057,0,half*side,()=>{
          m.box(0,.636,0,.794,1.295,.074,walnut,WOOD)
          m.tube([0,1.22,-.032],[0,1.22,.032],.313,.313,walnut,21)
          m.tube([0,1.29,.032],[0,1.29,.055],.181,.188,0x395841,24)
          r.label('NATURAL',0,1.291,.059,.279,.088,0,0x395841,white)
          for(let k=0;k<4;k++){
            let y=.104+.269*k
            m.box(0,y,.127,.793,.028,.224,0x774329,WOOD)
            m.box(0,y+.103,.106,.696,.185,.127,0xf4ede3)
            illustration(r,'wellness '+(k%3),0,y+.104,.174,.71,.188)
          }
        })
      }
    }
    for(let side of two?[0,pi]:[0])m.frame(0,0,0,side,()=>{
      const front=depth/2
      for(let j=0;j<rows;j++){
        let y=.118+j*step
        m.box(0,y,two?front/2:0,w-.048,.036,front*(two?1:2),shelf,BOARD)
        m.box(0,y,front+.013,w-.03,.033,.018,cold?grey:shelf)
        if(cold)m.box(0,y-.022,front-.13,w-.065,.012,.022,0xe3eeff,LIGHT)
        for(let i=0;i<seg;i++){
          const u=sw*(i+.5-seg/2),index=Math.floor(rand()*variants)
          const v=front-(cold?.089:0)-rand()*.044
          const ht=step*(small?.766+rand()*.176:.901),c=small?[0xd9e3e7,0xeae0d9,0xa7b5bd][index]:[0xbb7245,0xa88138,0x985449][index]
          m.box(u,y+.018+ht*.45,v-.177,sw-.018,ht*.893,.214,cold?0x436278:small?0xd6cfbd:c)
          for(let k=0;k<3;k++){
            const t=u+(k-1)*sw*.333
            m.box(t,y+.019+ht*.438,v-.063,.322*sw,ht*.875,.11,tint(c,.72+rand()*.26))
            m.box(t+.072,y,front+.024,.078,.033,.006,ivory)
            m.box(t+.062,y+.003,front+.028,.046,.009,.006,graphite)
          }
          illustration(r,kind+' '+index,u,y+.018+ht*.5,v-.003,sw-.014,ht)
        }
      }
      if(cold){
        m.box(0,h-.126,0,w,.252,depth,finish,STEEL)
        for(let i=0;i<=seg;i++){
          const u=sw*(i-seg/2)
          m.box(u,h*.5,front+.025,.046,h,.092,silver,STEEL)
          if(i>0){
            m.box(u-.049,1.165,front+.108,.031,.574,.035,ink)
            for(let t of [-1,1])m.box(u-.039,1.165+.261*t,front+.079,.041,.045,.09,ink)
            r.glass.face(...m.world(u-sw/2,(h-cap)/2,front+.037),sw-.053,h-cap,0xb4e3ee,0,a)
          }
        }
      }
    })
  })
  r.block(x,z,w+(small&&two?.521:.01),depth+.063,a,h)
}
export function pharmacy(r:Room){
  const {w,front}=shopShell(r,2.986,-5.764,0xdedbd0,TILE,0xd3ba9e,0xf9f8f5)
  const {m}=r
  gridLights(r,0,1.478,w-.01,13.52,4,6,0xf8fbff,1)
  for(let z of [1.537,6.33,-3.44])vent(m,-.17,z,r.h)
  shelving(r,-3.761,3.655,half,7.28,2.154,7,'toiletries')
  shelving(r,3.751,1.887,-half,10.633,2.046,7,'wellness')
  shelving(r,-1.336,3.235,half,5.468,1.38,5,'toiletries',true)
  shelving(r,1.304,2.848,-half,4.694,1.38,5,'wellness',true)
  r.label('PHARMASAVE',-3.893,2.411,3.512,2.449,.501,half,0xbf2532,white)
  for(const [word,z] of [['health',-.94],['wellness',4.06]] as const){
    illustration(r,'Wall letters '+word,3.983,2.344,z,word==='health'?1.612:2.01,.491,-half)
  }
  illustration(r,'Wall letters pharmacy',-3.966,2.422,-2.411,2.282,.484,half)
  illustration(r,'Wall letters live well',-3.952,2.419,5.945,1.853,.224,half)
  for(let i=0;i<15;i++)m.box(-3.974,.299+.127*i,-2.752,.029,.015,5.382,mahogany)
  shelving(r,-3.691,-2.979,half,4.633,1.865,6,'wellness')
  shelving(r,-1.197,-5.316,0,4.687,2.22,7,'wellness',false,mahogany)
  m.box(-1.233,2.462,-5.299,4.942,.425,.869,mahogany,WOOD)
  for(const [j,txt] of ['pharmacy','prescriptions','vitamins'].entries()){
    r.label(txt,-2.803+j*1.55,2.371,-4.848,1.392,.262,0,0x422c24,white)
    m.box(-2.803+j*1.55,2.209,-5.047,1.416,.043,.128,0xffe8ca,LIGHT)
  }
  // Return desk with a lower ledge on the customer side.
  for(const [x,z,a,len] of [[-1.287,-1.678,0,4.294],[.861,-2.736,half,2.68],[-2.511,-2.601,half,1.552]]){
    m.frame(x,0,z,a,()=>{
      m.box(0,.511,0,len,1.014,.563,walnut,WOOD)
      m.box(0,1.037,0,len+.051,.072,.695,0xb1a28b,GRANITE)
      m.box(0,.752,.335,len+.08,.063,.194,0xb9ac96,GRANITE)
      m.box(0,.068,0,len+.018,.136,.59,brown)
    })
    r.block(x,z,len,.685,a)
  }
  r.prop('register',-.816,-1.606,pi,1.076)
  r.prop('display',-2.141,-1.856,pi,1.076)
  r.patron('counter',-.794,-2.496,.033)
  r.prop('chair-grey',-1.938,-2.344,pi)
  for(let i=0;i<3;i++)book(m,-.252,1.094+i*.046,-1.707,.07*i,[0x52816c,white,0x7c4542][i])
  m.box(-1.48,1.228,-1.636,.652,.323,.395,0xe9e8df)
  illustration(r,'wellness 0',-1.479,1.223,-1.427,.645,.287)
  r.carpet(-.594,-.994,2.245,.687,0x3c3c3a)
  r.divider(2.138,-3.837,3.779,0,linen)
  r.plant(3.599,7.378)
  r.plant(-3.088,6.816,false)
  r.prop('chair-grey',-3.57,-.49,half);r.block(-3.57,-.49,.511,.491,half)
  m.box(-2.263,.781,7.591,.726,1.365,.193,ivory)
  for(let j=0;j<5;j++){
    m.box(-2.263,.348+j*.236,7.448,.672,.189,.063,0xe9e3dd)
    illustration(r,'wellness '+j%3,-2.263,.351+j*.236,7.41,.661,.185,pi)
  }
  r.block(-2.263,7.501,.789,.275,0,1.46)
}

const cocoa=0x66504a
function waitingRow(r:Room,x:number,z:number,a:number,n:number,padded:boolean,occupied=-1){
  const {m}=r
  const w=padded?.589:.574
  m.frame(x,0,z,a,()=>{
    for(let j=0;j<n;j++){
      const t=w*(j-(n-1)/2)
      m.frame(t,0,0,0,()=>{
        const c=padded?[0xcb5130,0xd94c7c,0xdb5584,0x947fad,0xc9456b][j%5]:0x202025
        if(!padded)chair(m,c,silver)
        else {
          m.box(0,.418,0,.519,.083,.48,c,PAINT)
          for(let i=0;i<6;i++)m.box(0,.476+i*.07,-.217-.012*i,.506-(i===5?.054:0),.072,.072,c,PAINT)
          for(let i of [-1,1]){
            const q=.271*i
            m.tube([q,.037,-.24],[q,.626,-.158],.026,.032,white)
            m.tube([q,.626,-.158],[q,.616,.124],.032,.032,white)
            m.tube([q,.616,.122],[q,.532,.201],.032,.032,white)
            m.tube([q,.532,.201],[q,.037,.27],.032,.027,white)
          }
        }
      })
      if(j===occupied)r.patron('seated',...local(x,z,a,t,0),a)
      else r.seat(...local(x,z,a,t,0),a)
    }
  })
  r.block(x,z,w*n,.66,a,.963)
}
function waitingLamp(m:Batch,x:number,z:number,h:number){
  m.post(x,2.251,z,h-2.25,.007,ink,6)
  m.post(x,2.071,z,.244,.173,0xfff3d7,17,.083,LIGHT)
  m.post(x,2.322,z,.052,.054,white,8)
}
export function clinic(r:Room){
  const {m}=r
  const {right,left,front,door}=shopShell(r,2.974,-2.147,0xebe9e5,TILE,linen,white)
  const lime=0xb4c845,lilac=0x9d72b1
  for(const [x,z,k] of [[3.231,6.644,0],[2.37,6.222,1],[2.881,6.247,0],[1.66,4.376,0],
    [1.714,3.91,1],[1.243,4.389,1],[-.125,2.164,0],[-1.131,1.581,1],[-1.888,1.117,0],[-2.381,1.117,1],[-3.335,.634,1]]){
    m.horizontal(x,.011,z,.448,.447,k?lilac:lime,TILE)
  }
  gridLights(r,1.992,3.082,6.021,9.596,3,4,0xfffcf1,1)
  gridLights(r,-2.485,1.421,4.436,6.724,2,2,0xfffcf5,1)
  m.box(2.83,2.821,5.684,3.149,.232,4.73,ivory,PLASTER)
  m.box(2.83,2.696,5.679,.644,.025,4.291,0xfffafa,LIGHT)
  for(const x of [1.302,4.348])m.box(x,2.725,5.681,.14,.09,4.768,0xd6cec2)
  for(let j=0;j<4;j++)waitingLamp(m,1.706+j*.829,7.56,r.h)
  for(let j=0;j<2;j++)waitingLamp(m,3.28,.973+j*.725,r.h)
  vent(m,-.554,4.24,r.h);vent(m,4.428,.973,r.h)
  // Glass vestibule and the pocket next to the central storefront post.
  r.divider(-.328,6.893,2.656,half,linen)
  r.divider(.477,5.562,1.61,0,linen)
  r.divider(1.257,6.895,2.65,half,linen,.171,true)
  r.divider(-2.687,5.166,4.694,0,linen)
  r.divider(-1.14,4.022,2.29,half,linen)
  m.box(-.949,1.439,5.059,1.229,2.559,.027,cocoa,WOOD)
  for(let x of [-2.14,-3.86]){
    m.box(x,1.099,5.066,1.474,2.196,.076,0x9ba9a4)
    for(const k of [-1,1])m.box(x+k*.695,1.099,5.012,.056,2.251,.079,cocoa)
  }
  m.box(.477,1.072,5.648,1.147,2.142,.036,cocoa,WOOD)
  m.box(.889,.952,5.701,.174,.051,.069,silver,STEEL)
  m.box(4.941,.851,3.848,.064,.096,8.766,cocoa)
  m.box(-2.581,.851,-.654,4.742,.092,.066,cocoa)
  for(let x of [1.331,4.281]){
    for(let i=0;i<5;i++){
      const a=(i-.5)*.264,b=(i+.5)*.264
      const dx=x>2?-1:1
      const u=x+.197*Math.sin(a)*dx,v=x+.197*Math.sin(b)*dx
      const h=2.71-.141*Math.cos(a),k=2.71-.141*Math.cos(b)
      m.quad([u,h,3.461],[u,h,7.63],[v,k,7.63],[v,k,3.461],0xe9e4d9,PLASTER)
      m.quad([u,h,7.63],[u,h,3.461],[v,k,3.461],[v,k,7.63],0xe9e4d9,PLASTER)
    }
  }
  waitingRow(r,3.068,7.574,pi,6,true,3)
  waitingRow(r,4.559,5.811,-half,5,true)
  waitingRow(r,2.697,4.412,pi,3,false,0)
  waitingRow(r,2.697,3.798,0,3,false)
  // The two facing banks open onto the aisle along the west wall.
  waitingRow(r,-4.576,.441,half,4,false,2)
  r.row(()=>waitingRow(r,-3.136,4.643,pi,4,false))
  waitingRow(r,-2.452,2.824,0,4,true,1)
  r.carpet(.308,4.352,1.265,3.148,0x292929)
  r.carpet(1.508,2.608,1.339,1.814,0x373734)
  // Wrap-around reception with a transaction shelf and translucent screen.
  for(const [x,z,a,w] of [[2.601,1.552,-half,2.536],[3.419,2.655,pi,2.089]]){
    m.frame(x,0,z,a,()=>{
      m.box(0,.55,0,w,1.096,.331,cocoa,WOOD)
      m.box(0,.859,.181,w-.019,.493,.047,0xcabdb1,WOOD)
      m.box(0,.789,-.381,w,.046,.467,white)
      m.box(0,1.129,0,w+.029,.051,.414,ivory)
      m.box(0,1.328,-.082,w,.298,.026,0xb9b8af)
      m.box(0,1.481,-.08,w,.038,.051,cocoa)
      for(const u of [-.5,0,.5])m.box(u*(w-.042),1.298,-.077,.032,.331,.061,cocoa)
    })
    r.block(x,z,w,.681,a,1.487)
  }
  r.prop('display',3.031,1.33,half,.815)
  r.prop('chair-grey',3.829,1.273,-half)
  r.patron('seated',3.829,1.273,-half)
  m.post(2.629,0,.017,.46,.25,0xc8877c,18)
  book(m,2.63,.492,.017,.127,white)
  r.block(2.629,.017,.518,.499,0,.471)
  r.divider(3.344,-.606,3.391,0,white)
  r.divider(-.218,-1.258,1.744,half,white)
  r.divider(-2.547,-1.709,4.794,0,linen)
  for(let x of [-3.628,-1.285,.59]){
    const z=x<0?-1.624:-1.967
    m.box(x,1.074,z,1.119,2.15,.042,cocoa,WOOD)
    m.box(x+.386,.92,z+.051,.165,.033,.081,silver,STEEL)
  }
  for(let i=0;i<3;i++)board(r,'Waiting notice '+i,4.893,1.456,5.206+i*.723,.657,.619,-half,cocoa)
  board(r,'Clinic display',-4.871,1.997,2.426,1.136,.642,half)
  board(r,'Clinic display',-2.799,1.791,5.048,.876,.504,pi)
  r.plant(4.591,.026,false)
}

// 170 University, units 4, 5 and 6A. The internal aisle spacing is approximate.
export function* farah(r:Room){
  const {m}=r,{front,left,right,w,span,z}=shopShell(r,3.202,-7.297,0xc3b9ad,TILE,0xf0ece1,0xedece1)
  const wine=0x9b3033
  gridLights(r,0,z,w-.344,span,5,6,0xf6fbff,1)
  for(let x of [left+.125,right-.125]){
    m.box(x,2.562,z,.114,.252,span,wine)
    for(let s of [-1,1])m.box(x,2.564+s*.168,z,.113,.028,span,wine)
  }
  m.box(0,2.557,-7.131,w,.241,.049,wine)
  yield
  shelving(r,.041,-6.718,0,w-.441,2.313,6,'cold',false,0x4b4b4b)
  shelving(r,left+.529,-2.82,half,6.98,2.309,6,'cold',false,0x474849)
  yield
  shelving(r,left+.421,1.719,half,2.081,2.132,6,'grocery',false,grey)
  shelving(r,right-.431,-1.39,-half,9.773,2.122,6,'grocery',false,grey)
  shelving(r,right-.463,4.934,-half,2.64,2.152,7,'snacks',false,grey)
  for(let j=0;j<4;j++){
    yield
    const u=-3.765+2.392*j,v=j<2?-.339:.256
    shelving(r,u,v,j%2?half:-half,7.393,1.759,5,(['grocery','snacks','grocery','snacks'] as const)[j],true,0xc4c2b5)
    shelving(r,u,v+4.01,0,.904,1.743,6,j%2?'grocery':'snacks',false,0xc5c2ad)
  }
  yield
  for(const [i,t] of ['COLD DRINKS','DAIRY','FROZEN'].entries())r.label(t,-3.871+i*3.88,2.567,-7.094,2.394,.201,0,wine,white)
  for(let x of [-4.696,.08,4.541])vent(m,x,5.484,r.h)
  r.patron('browse',.018,.037,half)
  // L-shaped till with confectionery ledges, a lottery display and card reader.
  m.box(-3.644,.505,5.329,4.66,.987,.706,0x714a32,BOARD)
  m.box(-3.644,1.012,5.329,4.717,.072,.81,0xc1b294,GRANITE)
  m.box(-1.609,.519,6.448,.644,1.044,2.468,wine,PLASTER)
  m.box(-1.609,1.021,6.448,.744,.074,2.461,0xb2a086,GRANITE)
  r.block(-3.644,5.329,4.719,.831)
  r.block(-1.609,6.441,.778,2.458)
  r.prop('register',-1.616,6.578,half,1.066)
  r.prop('display',-1.58,5.874,-half,1.059,.84)
  r.patron('counter',-2.456,6.26,half)
  shelving(r,-3.524,4.754,pi,3.885,1.077,4,'snacks',false,ink)
  m.box(-1.568,1.427,7.245,.193,.774,.684,0x1e4771,BOARD)
  illustration(r,'Lottery',-1.453,1.421,7.245,.641,.725,half)
  r.prop('bin',-1.217,7.749)
  r.block(-1.217,7.749,.484,.48)
  shelving(r,3.88,7.569,pi,3.581,1.497,4,'snacks',false,grey)
}

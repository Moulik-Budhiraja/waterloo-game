import {tableGroup} from './things/restaurant-seating/groups.ts'
import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {local,random,type Pt} from './geo.ts'
import {down,illustration,pans,vent,GRANITE,LINO,beverage,clamshells} from './takeout.ts'
import {service,dining,banquette,pastryCase,tableReach} from './foodrow.ts'
import {shopShell,black,white,grey,graphite,brown,gridLights,pipe,upright,tapware,board} from './shoproom.ts'
import type {Room} from './room.ts'
export const cream=0xd3b383,walnut=0x744323,denim=0x192e51,pebble=0x9b8e7e,terracotta=0x98513a
export type Style={
  top:number,seat:number,legs?:number,back?:'ladder'|'padded'|'curve'|'none'|'cross'|'tub',edge?:number,
  dish?:'soup'|'burger'|'grill'|'coffee'|'pub'|'dessert'|'takeout',detail?:'water'|'box'|'sauce'|'placard'|'none',
  height?:number, wood?:boolean
}
export const blond:Style={top:cream,seat:0xd1bda6,legs:0xcab192,back:'curve',dish:'soup',detail:'none'}
export const dark:Style={top:0x79503b,seat:brown,legs:0x34251c,back:'ladder',dish:'grill',detail:'box'}
export function sideChair(m:Batch,style:Style,hh:number){
  const c=style.seat,l=style.legs??black,h=hh-.295,back=style.back||'ladder'
  const metal=l===black||l===graphite,profile=metal?.012:.021
  for(const side of [-1,1]){
    for(const end of [-1,1])m.tube([side*.211,.023,end*.201],[side*.18,h-.019,end*.172],profile,profile+.009,l,6,metal?STEEL:WOOD)
    if(back==='ladder'||back==='cross'||back==='curve')m.tube([side*.18,h-.046,-.183],[side*.192,h+.436,-.229],.019,.019,l,7)
    if(h>.53||back!=='padded'){
      m.box(.194*side,h*.38,0,.026,.022,.383,l,metal?STEEL:WOOD)
      m.box(0,h*.323,.178*side,.384,.023,.021,l,metal?STEEL:WOOD)
    }
    m.box(.176*side,h-.054,0,.058,.056,.384,l)
  }
  const kind=back==='padded'?UPHOLSTERY:WOOD
  m.box(0,h-.017,0,.437,.061,.43,c,kind)
  if(back==='tub'){
    m.post(0,h-.054,0,.079,.239,c,14,.249,UPHOLSTERY)
    for(let j=-5;j<=5;j++) {
      const a=j*.314,f=1-.22*(j/5)**2
      m.box(.246*Math.sin(a),h+.152*f,-.246*Math.cos(a),.087,.358*f,.051,tint(c,.91+.09*Math.cos(a)),UPHOLSTERY,-a)
      m.box(.244*Math.sin(a),h+.324*f,-.244*Math.cos(a),.081,.035,.045,c,UPHOLSTERY,-a)
    }
  }else if(back==='padded'){
    m.box(0,h+.007,0,.422,.049,.422,c,kind)
    for(let j=0;j<6;j++)m.box(0,h+.047+j*.078,-.193-j*.014,.442-j*.008,.096,.066,c,kind)
    m.box(0,h+.263,-.241,.417,.449,.071,c,kind)
  }else if(back==='curve'){
    for(let j=-2;j<=2;j++)m.box(j*.085,h+.299,-.229+.007*j*j,.093,.23,.029,c,BOARD,-j*.139)
  }else if(back==='ladder'){
    for(let j=0;j<4;j++)m.box(0,h+.158+j*.089,-.198-j*.007,.399,.036,.027,l,metal?PAINT:WOOD)
  }else if(back==='cross'){
    for(let j of [-1,1])m.tube([j*.18,h+.053,-.182],[-j*.183,h+.394,-.211],.014,.015,l,6)
    m.box(0,h+.426,-.22,.412,.066,.057,c,WOOD)
  }
}
export function placeMeal(m:Batch,x:number,y:number,z:number,style:Style){
  const type=style.dish
  m.frame(x,y,z,0,()=>{
    if(type==='burger'||type==='takeout'){
      m.box(0,.023,0,.379,.031,.272,0x714029)
      m.box(.004,.041,0,.377,.006,.27,0xe8d9b8)
      if(type==='burger'){
        for(let j=0;j<6;j++)m.post(-.062,.045+j*.018,0,.019,[.081,.083,.087,.081,.077,.073][j],[0xd1954a,0x4d260f,0xe5a631,0x5a7e2a,0xb54321,0xd18b39][j],11,j===5?.056:.081)
        for(let i=0;i<13;i++)m.box(.084+.026*Math.cos(i*4.724),.052+.004*i,.011+.041*Math.sin(i*1.17),.011,.011,.109,0xe6b041,0,i*.181)
      }else{
        m.box(0,.082,.009,.218,.097,.143,0xeae6dc)
        m.box(0,.119,.009,.239,.021,.16,0xf2e9dd)
      }
      m.post(.229,.001,.018,.154,.042,0xbd4a21,9,.051)
      m.post(.229,.151,.018,.011,.054,white,9)
      m.post(.229,.157,.018,.09,.006,white,6)
      return
    }
    if(type==='coffee'||type==='pub'){
      if(type==='coffee')cup(m,.091,.006,.047,white)
      else{
        m.post(.109,.002,-.084,.159,.035,0xb37215,11,.049,PAINT)
        m.post(.109,.148,-.084,.026,.049,white,11)
      }
      m.post(-.076,.021,.032,.008,.092,white,16,.11)
      m.post(-.061,.033,.01,.081,.044,0xb5692f,9,.056)
      return
    }
    const soup=type==='soup',bowl=soup?0x14384a:ivory,depth=soup?.112:.037
    m.post(-.037,.004,.01,.012,.083,bowl,12)
    m.post(-.037,.015,.01,depth-.015,.082,bowl,19,soup?.133:.142,PAINT)
    m.post(-.037,depth,.01,.006,.119,soup?0xbd4716:0xecbc6e,19)
    for(let j=0;j<21;j++){
      const a=j*2.399,b=Math.sqrt(j/21)*.092
      const food=type==='dessert'?[0xf3e3cc,0xc02d2d,0x351806,0xe4b653]:[0xeac992,0x783417,0x578121,0xb3703e]
      m.box(-.037+b*Math.cos(a),depth+.01+Math.sin(j)*.007,.01+b*Math.sin(a),.027,.015,.043,food[j%4],0,a)
    }
    m.box(.151,.004,.021,.093,.008,.203,white)
    if(soup){
      for(let j=0;j<2;j++)m.box(.142+j*.019,.011,.016,.006,.006,.232,black,0,.045*j)
      m.tube([-.097,.098,.045],[-.171,.199,.087],.011,.009,ivory,7)
      m.post(-.219,.001,.037,.13,.035,black,9,.043)
    }else{
      m.box(.169,.013,.021,.009,.005,.193,silver,STEEL)
      m.post(.124,.016,.077,.006,.018,silver,10)
      m.box(.124,.013,.021,.01,.005,.169,silver,STEEL)
    }
  })
}
export function dinerTable(r:Room,x:number,z:number,a:number,style:Style,w:number,d:number,seats:number,busy=0,bench=0){
  const finishGroup=tableGroup(r,'dinerTable',x,z,a,w,d,style.height??.755)
  const {m}=r,h=style.height??.755
  m.frame(x,0,z,a,()=>{
    const count=Math.max(1,Math.round(w/.944))
    for(let j=0;j<count;j++){
      const u=w*((j+.5)/count-.5)
      m.post(u,.019,.02,h-.07,.052,black,9,.051,STEEL)
      m.box(u,.029,0,.428,.046,.477,0x282728)
      m.box(u,h-.073,0,.322,.057,.344,graphite)
    }
    m.box(0,h-.046,0,w,.068,d,style.edge??tint(style.top,.803),WOOD)
    m.box(0,h-.017,0,w+.004,.034,d+.004,style.top,style.wood===false?35:BOARD)
    for(let k=0;k<2;k++)r.row(()=>{
      for(let j=0;j<seats;j++){
        const s=k*2-1,angle=k?pi:0,u=w*((j+.5)/seats-.5),v=s*(d*.5+.205)
        const person=(busy&(1<<(j*2+k)))!==0
        if(bench!==s&&bench!==2)m.frame(u,0,v,angle+(person?.006:(r.rnd()-.5)*.211),()=>sideChair(m,style,h))
        const p=local(x,z,a,u,v)
        if(person){
          r.patron('dining',...p,a+angle,h-.755)
          m.frame(u,h,s*d*.238,angle,()=>placeMeal(m,0,.002,0,style))
        }else r.seat(...p,a+angle,h-.755)
      }
    },undefined,{radius:r.l.b.shop?tableReach(d):undefined})
    const bx=-w*.5+.134
    if(style.detail==='sauce'||style.detail==='box'){
      m.box(bx,h+.069,0,.201,.138,.092,style.detail==='sauce'?0xa5b05d:0x51291e,BOARD)
      m.box(bx,h+.157,0,.156,.039,.017,white)
      if(style.detail==='sauce'){
        m.post(bx+.151,h,.012,.15,.044,0x99211e,9,.046)
        m.post(bx+.151,h+.151,.012,.054,.033,white,8,.008)
      }
      m.post(bx+.108,h,-.061,.083,.026,silver,8,.023,STEEL)
    }else if(style.detail==='placard'){
      m.box(bx,h+.016,0,.175,.028,.084,brown)
      m.box(bx,h+.106,0,.147,.186,.011,0x293134)
      m.box(bx,h+.11,0,.119,.138,.021,0xdf9b5b)
      m.box(bx,h+.142,0,.097,.017,.024,white)
    }else if(style.detail==='water'){
      for(let i=0;i<2;i++){
        const u=bx+.138*i
        m.post(u,h,0,.199,.045,0x739789,12,.046,PAINT)
        m.post(u,h+.199,0,.061,.046,0x97a899,12,.02,PAINT)
        m.post(u,h+.259,0,.08,.02,0x97a899,12,.018,PAINT)
      }
    }
  })
  r.block(x,z,w+.044,d+.781,a,h+.183,false)
  finishGroup()
}
export function ledge(r:Room,x:number,z:number,a:number,width:number,n:number,style:Style,guest=-1){
  const finishGroup=tableGroup(r,'ledge',x,z,a,width,.516,style.height??1.052)
  const {m}=r,h=style.height??1.052
  m.frame(x,0,z,a,()=>{
    m.box(0,h-.033,0,width,.066,.516,style.top,BOARD)
    m.box(0,h*.48,-.204,width,h*.96,.091,style.edge||brown,SLATS)
    r.row(()=>{
      for(let j=0;j<n;j++){
        const u=((j+.5)/n-.5)*width
        m.frame(u,0,.466,pi+(j===guest?0:(r.rnd()-.5)*.148),()=>sideChair(m,style,h))
        const p=local(x,z,a,u,.457)
        if(j===guest){
          r.patron('dining',...p,a+pi,h-.755)
          placeMeal(m,u,h,.015,style)
        }else r.seat(...p,a+pi,h-.755)
      }
    })
  })
  r.block(...local(x,z,a,0,.222),width,.989,a,h,false)
  finishGroup()
}
export function serving(r:Room,x:number,z:number,a:number,w:number,menu:string[],finish:number,top=0xd1c1a3,glass=false){
  const {m,h}=r
  service(r,x,z,w,a,finish,top)
  if(glass)r.sight.line(r.world(...local(x,z,a,-w*.424,.264)),r.world(...local(x,z,a,w*.228,.264)),.064,r.y+.972,r.y+1.813,true,r.l)
  const len=w*.554
  m.frame(x,0,z,a,()=>{
    m.box(0,.473,-1.86,w,.946,.733,0x818182,STEEL)
    m.box(0,.961,-1.867,w+.013,.048,.812,silver,STEEL)
    if(glass){
      pans(m,-w*.062,.981,-.111,len,Math.max(3,Math.round(len/.316)))
      for(const f of [-1,1])m.box(-w*.059+f*len*.5,1.261,.21,.032,.604,.032,black)
      m.box(-w*.059,1.564,.092,len,.055,.451,0x262225)
      m.box(-w*.059,1.532,.152,len-.051,.013,.26,0xffedbd,LIGHT)
      r.glass.face(...m.world(-w*.059,1.279,.241),len,.541,0xe5edef,0,a)
    }else{
      m.box(-w*.27,1.028,-.194,w*.34,.099,.341,0x9d7957,BOARD)
      for(let j=0;j<6;j++)m.post(-w*.27+.097*j-.241,1.044,-.102,.245,.037,j%2?0x521f14:0xc2512b,7,.042)
    }
    for(let j=0;j<4;j++){
      const x=-w/2+.292+j*.124
      m.post(x,.981,.081,.206,.048,white,9,.06)
      for(let i=0;i<5;i++)m.post(x,1.124+i*.018,.081,.006,.064,0xf2e5cd,9)
    }
    const n=Math.max(1,Math.floor((w-.417)/.81))
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      if(j===n-1||j===0&&n>2){
        clamshells(m,u,.992,-1.817,7)
        continue
      }
      m.box(u,1.233,-1.814,w/n-.05,.482,.559,0x636664,STEEL)
      m.box(u,1.245,-1.524,w/n-.158,.28,.032,graphite,GLASS)
      m.box(u,1.313,-1.48,w/n-.216,.042,.079,silver,STEEL)
      m.box(u,1.046,-1.512,w/n-.154,.055,.064,black)
    }
    const mw=(w-.09)/menu.length
    for(let j=0;j<menu.length;j++){
      const u=mw*(j+.5-menu.length/2)
      board(r,menu[j],u,2.269,-1.508,mw-.067,Math.min(1.022,mw*.632))
      m.box(u,2.795,-1.55,.05,Math.max(.052,h-2.393),.05,black)
    }
  })
  r.prop('register',...local(x,z,a,.337*w,.068),a,.984,.798)
  r.patron('counter',...local(x,z,a,.278*w,-.858),a+.048)
  if(w>4.17)r.patron('counter',...local(x,z,a,-w*.199,-.952),a+.291)
  r.wall(local(x,z,a,-w/2-.02,.359),local(x,z,a,w/2+.02,.359),.055,1.443,false)
}

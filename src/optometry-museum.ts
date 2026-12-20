import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {type Reference as BoardField} from './things/localized-text-system/index.ts'
import * as T from 'three'
import {half,pi} from './furniture.ts'
import {LIGHT,STEEL,WOOD,UPHOLSTERY,type Batch,type V} from './mesh.ts'
import type {Room} from './room.ts'

const wall=-6.79,axis=40.472
const brass=0xb38b4c,ebony=0x21201f,ash=0xb38256,cream=0xf2eddf,oak=0x684029
const local=(u:number,v:number):[number,number]=>[wall+v,axis-u]

// Display dimensions follow the gallery photograph. Individual objects
// are small reconstructions of the School's published collection plates.
function plinth(r:Room,u:number,w:number,h:number,d:number){
  const {m}=r
  m.box(u,.089,d*.5,.898*w,.178,d-.178,ebony)
  m.box(u,.084+h*.5,d*.5,w-.069,h-.157,d-.082,ash,WOOD)
  m.box(u,.925*h,d*.5,w+.011,.046,d+.032,oak,WOOD)
  m.box(u,h,d*.5,w,.146,d,ash,WOOD)
  m.box(u,h+.078,d*.5,w-.025,.013,d-.024,0xe2d6b9)
  m.box(u,h+.688,d*.5,w,.054,d,oak,WOOD)
  m.box(u,h+.657,d*.5,w-.065,.014,d-.078,0xffedc5,LIGHT)
  for(const s of [-1,1]){
    m.box(u+s*(w*.5-.014),h+.37,d-.016,.029,.631,.032,brass,STEEL)
    r.glass.face(wall+.5*d,h+.381,axis-u-s*(w*.5-.009),d-.019,.615,0x879696,0,s>0?pi:0)
  }
  r.glass.face(wall+d-.009,h+.381,axis-u,w-.033,.612,0x91a1ab,0,half)
  r.block(...local(u,.5*d),d,w,0,h+.717)
}

function trialCase(m:Batch){
  const rosewood=0x774226
  m.frame(0,0,0,.091,()=>{
    m.box(0,.047,0,.504,.091,.286,rosewood,WOOD)
    m.box(0,.096,0,.485,.018,.266,0x903e37)
    m.box(0,.234,-.14,.506,.278,.022,rosewood,WOOD)
    m.box(0,.235,-.126,.468,.241,.011,0xcb9265,WOOD)
    m.box(0,.233,-.118,.113,.039,.007,brass,STEEL)
    for(const s of [-1,1]){
      m.box(.171*s,.064,.147,.046,.043,.009,brass,STEEL)
      m.box(.171*s,.099,-.135,.049,.016,.021,brass,STEEL)
    }
    for(let j=0;j<5;j++)for(let i=0;i<10;i++){
      const x=(i-4.5)*.045,z=(j-2.28)*.047
      const c=j===4?0x1e2424:i<5?0xc9dbdf:0xb1b6a0
      m.tube([x,.106,z-.009],[x,.135,z+.004],.021,.021,brass,10,STEEL)
      m.tube([x,.135,z+.004],[x,.137,z+.005],.017,.017,c,10,STEEL)
    }
    m.tube([-.085,.061,.15],[-.069,.044,.17],.006,.006,brass,8)
    m.tube([-.069,.044,.17],[.069,.044,.17],.006,.006,brass,8)
    m.tube([.085,.061,.15],[.069,.044,.17],.006,.006,brass,8)
  })
}

function opera(m:Batch){
  // Flared pearly barrels and a brass central focus wheel.
  const pearl=0xe9d3ab
  for(const s of [-1,1]){
    const x=s*.041
    m.tube([x,.041,.043],[x,.041,-.028],.038,.023,pearl,16)
    for(const [y,w] of [[.044,.039],[.033,.037],[-.032,.027],[-.049,.026]]){
      m.tube([x,.041,y-.006],[x,.041,y+.006],w,w,brass,16,STEEL)
    }
    m.tube([x,.041,.05],[x,.041,.052],.033,.031,ebony,14)
    m.tube([x,.041,.052],[x,.041,.053],.026,.026,0x68818b,14,STEEL)
    m.tube([x-.007,.052,.053],[x-.007,.052,.054],.005,.005,0xdaefeb,9)
  }
  m.box(0,.041,-.023,.084,.012,.011,brass,STEEL)
  m.tube([0,.041,-.006],[0,.041,-.034],.018,.018,0xa69569,12,STEEL)
}

function frames(m:Batch,x:number,y:number,a:number,style:number){
  const rim=[0xc38b46,0x491d15,ebony,0x32261f,0xecd29f][style]
  const tint=[0xad6340,0xc9dddf,0x343137,0xcad0c6,0x272821][style]
  m.frame(x,y,.357,a,()=>{
    m.post(0,-y+.084,0,y-.084,.019,0x725348,9,.007)
    m.box(0,-.005,0,.029,.018,.008,brass,STEEL)
    for(const s of [-1,1]){
      const p=(i:number):V=>{
        const t=i*pi/8
        let u=Math.cos(t),v=Math.sin(t)
        if(style===3||style===2){u=Math.sign(u)*Math.pow(Math.abs(u),.636);v=Math.sign(v)*Math.pow(Math.abs(v),.69)}
        return [s*(.037+.032*u),.025*v+(style===4?.013:style===1?.007:0)*u,-.004*(u+1)]
      }
      const c:V=[s*.037,0,-.004]
      for(let k=0;k<16;k++){
        m.tube(p(k),p(k+1),style?.003:.0016,style?.003:.0016,rim,5,STEEL)
        if(s===1)m.tri(c,p(k),p(k+1),tint,STEEL)
        else m.tri(c,p(k+1),p(k),tint,STEEL)
      }
      m.tube(p(0),[s*.069,.014,-.126],.0025,.0025,rim,5)
      m.tube([s*.069,.014,-.126],[s*.066,-.009,-.146],.0027,.003,rim,5)
    }
    m.box(0,.008,0,.022,.004,.004,rim,STEEL)
  })
}

function chair(m:Batch){
  const hide=0xbd8e50
  m.post(0,0,0,.146,.364,ebony,22,.293,STEEL)
  m.post(0,.132,0,.248,.11,brass,14,.095,STEEL)
  m.box(0,.413,0,.617,.144,.548,oak,WOOD)
  m.box(0,.523,0,.586,.125,.553,hide,UPHOLSTERY)
  m.box(0,.859,-.278,.628,.928,.093,oak,WOOD)
  m.box(0,.907,-.231,.569,.798,.077,hide,UPHOLSTERY)
  for(const s of [-1,1]){
    m.box(s*.318,.748,0,.094,.069,.599,oak,WOOD)
    m.box(s*.32,.796,0,.089,.052,.509,hide,UPHOLSTERY)
    for(const d of [-1,1])m.post(s*.306,.414,.193*d,.327,.029,oak,10,.036,WOOD)
    m.tube([s*.194,.434,.207],[s*.194,.198,.453],.021,.025,ebony,7,STEEL)
  }
  m.box(0,.189,.461,.552,.035,.215,ebony,STEEL)
  for(let i=-5;i<=5;i++)m.box(i*.045,.208,.461,.011,.009,.19,0x554c3c)
}

function refractor(r:Room,u:number){
  const {m}=r
  const base=.084,d=.667
  m.frame(u,0,0,0,()=>{
    m.box(0,.042,.687,1.624,.084,1.268,0x6a6258)
    m.frame(.094,base,.496,.189,()=>chair(m))
    m.post(-.586,base,.46,.081,.198,ebony,15,.15,STEEL)
    m.post(-.586,.149,.46,1.659,.029,0xb4aa91,12,.029,STEEL)
    m.post(-.586,.161,.46,.531,.068,ebony,12,.053,STEEL)
    m.tube([-.586,1.697,.46],[-.459,1.697,d],.032,.032,ebony,8,STEEL)
    m.tube([-.459,1.697,d],[.075,1.697,d],.025,.025,ebony,8,STEEL)
    m.post(.063,1.486,d,.209,.016,brass,10,.016,STEEL)
    m.box(.063,1.492,d,.261,.042,.051,0x36322b,STEEL)
    for(const s of [-1,1]){
      const x=.063+s*.081
      m.tube([x,1.409,d-.057],[x,1.409,d+.012],.103,.096,ebony,16,STEEL)
      m.tube([x,1.409,d+.013],[x,1.409,d+.023],.092,.092,brass,16,STEEL)
      m.tube([x,1.409,d+.024],[x,1.409,d+.067],.088,.087,ebony,16,STEEL)
      m.tube([x,1.409,d+.068],[x,1.409,d+.085],.026,.022,brass,12,STEEL)
    }
  })
  const wheels=new T.Group()
  const ring=new T.CylinderGeometry(.017,.017,.01,12)
  const colors=[0x678996,0xdbb791,0xcdd8c6,0xa5d8dd,0x817871,0x99827b].map(color=>new T.MeshBasicMaterial({color}))
  const rotors=[-1,1].map(s=>{
    const rotor=new T.Group()
    rotor.position.x=.081*s
    for(let i=0;i<6;i++){
      const lens=new T.Mesh(ring,colors[s===1?i:5-i]),a=i*pi/3
      lens.position.set(.056*Math.cos(a),.056*Math.sin(a),0)
      lens.rotation.x=half
      rotor.add(lens)
    }
    wheels.add(rotor)
    return rotor
  })
  const [x,z]=local(u+.063,d+.069)
  wheels.position.set(x,1.409,z)
  wheels.rotation.y=half
  wheels.name='Museum trial wheels'
  r.group.add(wheels)
  r.cleanup.push(()=>{ring.dispose();colors.forEach(q=>q.dispose())})
  r.block(...local(u,.687),1.25,1.62,0,1.79)
  let turns=0,angle=0
  r.activity.animate(dt=>{
    if(turns===angle)return
    angle=Math.min(turns,angle+dt*3.64)
    rotors[0].rotation.z=angle
    rotors[1].rotation.z=-angle
  })
  return ()=>{turns+=pi/3}
}

export function visionMuseum(r:Room){
  const {m}=r
  const inspect=(u:number,v:number,y:number,w:number,h:number,pitch:number,caption:BoardField,turn?:()=>void)=>{
    const p=r.world(...local(u,v+(turn?.882:.51))),[x,z]=r.world(...local(u,v))
    const a=r.activity.interact(p[0],r.y,p[1],caption,note=>{
      note(turn?424:523,.025,.163,0)
      if(turn){turn();note(565,.023,.139,.269)}
    },1.624)
    a.inspect={x,y:r.y+y,z,yaw:r.yaw+half,pitch,width:w,height:h,seconds:10}
    a.repeat=!!turn
    if(!turn)a.inspect.dismiss='Step back'
  }
  m.frame(wall,0,axis,half,()=>{
    m.box(1.008,2.665,.021,3.124,1.056,.054,0xb09d7a,STEEL)
    m.box(1.008,2.665,.053,3.089,1.017,.026,cream)
    r.label('Museum of',1.008,2.906,.067,2.998,.476,0,cream,0x282b28)
    r.label('Vision Science',1.008,2.427,.067,2.998,.476,0,cream,0x282b28)
    plinth(r,-2.283,2.334,.91,.674)
    m.frame(-2.692,.996,.342,0,()=>trialCase(m))
    m.box(-1.921,1.043,.334,.254,.095,.221,0x562738,UPHOLSTERY)
    m.frame(-1.92,1.095,.342,-.232,()=>opera(m))
    r.label('Trial lenses   /   c. 1875',-2.721,.919,.675,.747,.088,0,cream,ebony)
    r.label('Paris opera glasses',-1.91,.919,.675,.681,.088,0,cream,ebony)
    inspect(-2.657,.368,1.125,.796,.456,.391,boardText('city.counter.inspect-the-trial-lenses'))
    inspect(-1.92,.374,1.108,.494,.379,.204,boardText('city.counter.inspect-the-opera-glasses'))
    const turn=refractor(r,-.016)
    inspect(.045,.743,1.291,1.196,1.104,.087,boardText('city.counter.turn-the-refractor-wheels'),turn)
    plinth(r,2.392,1.884,1.114,.556)
    m.frame(2.392,1.114,0,0,()=>{
      frames(m,-.337,.229,.178,0)
      frames(m,.002,.232,0,3)
      frames(m,.339,.229,-.207,2)
      frames(m,-.19,.423,.174,1)
      frames(m,.188,.423,-.177,4)
    })
    r.label('Hall of Frame',2.392,1.117,.559,.926,.123,0,cream,ebony)
    inspect(2.392,.351,1.333,1.026,.655,.119,boardText('city.counter.inspect-the-hall-of-frame'))
  })
}

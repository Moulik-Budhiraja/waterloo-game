import {reflectedProps} from './vehicle-reflections.ts'
import {ref} from './things/localized-text-system/index.ts'
import {label as words,choice as option} from './things/localized-text-system/city.ts'
import {fixed,english} from './things/localized-text-system/screen.ts'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {Group} from 'three'
import {Person} from './people.ts'
import {advance,conflict,crew,ride} from './picnic.ts'
import {gazebo,gazeboY,gazeboYaw} from './park-pavilion-plan.ts'
import type {Connections} from './connections.ts'
import {platforms} from './rail-line.ts'
import type {Transit} from './transit.ts'
import type {Waterloo} from './weather.ts'
import type {Sound} from './sound.ts'

const spots=[[1152.46,343.8],[1149.12,340.25],[1153.68,339.92],[1151.29,337.36]] as const
const paper=[[1150.9,344.16],[1151.78,344.31],[1150.62,344.54],[1151.98,344.73]]
export async function picnicView(city:Connections,models:Group[],weather:Waterloo,transit:Transit,sound:Sound,avatar:Person){
  const {p,life,scene,state,cam}=city,phys=city.crowd.phys
  const actors=crew.map((id,i)=>{
    const person=city.workers.find(r=>r.id===id)!
    const a=new Person(models[i===0?1:0],Number(person.appearance.palette)).resident(['town',id])
    a.npc=true
    scene.add(a.group)
    return a
  })
  const kit=(await new GLTFLoader().loadAsync('/assets/picnic.glb')).scene
  const bag=kit.getObjectByName('Bag')!
  scene.add(bag)
  reflectedProps.add(bag)
  const liners=['Liner','Band'].map(name=>kit.getObjectByName(name)!)
  const scrap=kit.getObjectByName('Scrap')!
  scrap.removeFromParent()
  const scraps=paper.map(([x,z],i)=>{
    const sheet=scrap.clone()
    sheet.position.set(x,phys.height(x,z)+.013,z)
    sheet.rotation.y=i*1.27
    scene.add(sheet)
    return sheet
  })
  const [x,z]=gazebo(-.099,1.691)
  kit.position.set(x,gazeboY+.794,z)
  kit.rotation.y=gazeboYaw+.045
  scene.add(kit)
  const floor=(x:number,z:number)=>phys.height(x,z)
  const distance=(x:number,z:number)=>Math.hypot(x-p.x,z-p.z)
  const free=()=>city.allows('use','picnic',1)&&!city.out&&!city.drive.car&&!state.data.custody&&!state.data.item&&
    !city.otherDuty()&&!city.satchels.move&&city.crowd.encounters.carrying===undefined&&
    !life.motion&&!life.product&&!life.reading&&!life.seat&&p.grounded&&!phys.passage
  function near(x:number,z:number,r:number){
    const y=floor(x,z)
    return distance(x,z)<r&&Math.abs(p.y-y)<.5&&life.visible(p,phys,x,y,z)
  }
  function target(){
    const s=state.data.picnic
    if(!s||s.checked||!free()||weather.value.storm)return
    if(Math.floor((city.workDay()-s.day)*1440+city.clock())!==s.minute)return
    if(s.bag&&near(1143.1,342.94,1.25)&&Math.sin(cam.yaw)>.65&&life.visible(p,phys,1142.1, floor(1142.1,342.94),342.94))return fixed('interaction.picnic.empty')
    if(!near(1151.414,344.771,1.25))return
    if(s.minute>=1980)return s.loose?fixed('interaction.picnic.pick'):s.bag?fixed('interaction.picnic.bag'):fixed('interaction.picnic.inspect')
    if(s.permit!=='confirmed'||!near(...spots[0],2.4))return
    if(s.minute<1080){
      if(!s.helper)return fixed('interaction.picnic.talk')
      if(s.helper==='player'&&s.minute>=1050&&(!s.pads||!s.liner))return s.pads?fixed('interaction.picnic.liners'):fixed('interaction.picnic.pads')
    }else if(s.minute<1200){
      if(s.music===2&&s.minute>=1140)return fixed('interaction.picnic.talk')
      if(!s.present.includes('player'))return fixed('interaction.picnic.check')
    }else{
      if(!s.packed)return fixed('interaction.picnic.pack')
      if(s.loose)return fixed('interaction.picnic.pick')
    }
    return fixed('interaction.picnic.talk')
  }
  function act(){
    const label=target(),event=state.data.picnic
    if(!label||!event)return false
    const s=event
    // The event revision advances every minute, and Talk covers several different requests.
    function request(){
      if(s.permit!=='confirmed')return
      if(!s.helper&&s.minute<1065)return 'setup'
      if(s.music===2&&s.minute>=1140&&s.minute<1145)return 'music'
    }
    const offered=request()
    function finish(text:ReturnType<typeof fixed>){
      s.revision++
      state.record(text)
      city.notify(text)
      return true
    }
    function valid(){
      city.close()
      if(state.data.picnic===s&&offered&&request()===offered&&target()===label)return true
      city.notify(words('picnic-view.notice.plans-changed-check-with-jules-again'))
      return false
    }
    function canHelp(){
      if(!valid())return false
      if(!conflict(state,s))return true
      s.helper='Dana'
      finish(fixed('picnic-view.status.conflict'))
      return false
    }
    switch(label.key){
      case 'interaction.picnic.talk':
        if(offered==='setup'){
          city.show(words('picnic-view.page.jules'),words('picnic-view.dialogue.we-have-the-east-gazebo-until-9-i-need-some'),[
            option(words('picnic-view.choice.offer-to-set-up'),()=>{
              if(!canHelp())return
              city.show(words('picnic-view.page.jules'),words('picnic-view.dialogue.thanks-come-back-here-by-5-45-or-dana-will'),[
                option(words('picnic-view.choice.confirm'),()=>{if(canHelp()){s.helper='player';finish(fixed('picnic-view.status.setup'))}}),
                option(words('picnic-view.choice.decline'),()=>{if(valid()){s.helper='Dana';finish(fixed('picnic-view.status.dana'))}})])
            }),
            option(words('picnic-view.choice.decline'),()=>{if(valid()){s.helper='Dana';finish(fixed('picnic-view.status.dana'))}})])
        }else if(offered==='music'){
          city.show(words('picnic-view.page.jules'),words('picnic-view.dialogue.they-can-hear-our-music-on-the-trail-could'),[
            option(words('picnic-view.choice.lower-volume'),()=>{if(valid()){s.music=1;finish(fixed('picnic-view.status.volume'))}}),option(words('picnic-view.choice.leave-it'),()=>city.close())])
        }else city.notify(s.minute<1080?words('picnic-view.notice.jules-drawing-starts-at-18-00'):
          s.minute<1200?ref('picnic-view.hint.jules-count-here-pack-up-at-20-00',{count:s.present.length}):
          s.bag?words('picnic-view.notice.bin-eight-metres-west-face-west'):
          words('picnic-view.notice.northbound-ion-from-laurier-to-uw-check-her'))
        return true
      case 'interaction.picnic.pads':s.pads='player';return finish(fixed('picnic-view.status.pads'))
      case 'interaction.picnic.liners':s.liner='player';return finish(fixed('picnic-view.status.liners'))
      case 'interaction.picnic.check':
        if(conflict(state,s))return finish(fixed('picnic-view.status.duty'))
        s.present.push('player')
        return finish(ref('picnic-view.status.attendance',{count:s.present.length}))
      case 'interaction.picnic.pack':s.packed=true;return finish(ref('picnic-view.status.packed',{count:s.loose}))
      case 'interaction.picnic.pick':
        s.loose--;s.bag++
        return finish(s.loose?ref('picnic-view.status.loose',{count:s.loose}):fixed('picnic-view.notice.bin-eight-metres-west-face-west'))
      case 'interaction.picnic.bag':city.notify(words('picnic-view.notice.bin-eight-metres-west-face-west'));return true
      case 'interaction.picnic.empty':
        s.bin+=s.bag;s.bag=0
        return finish(s.minute>=1980?fixed('picnic-view.status.inspect'):fixed('picnic-view.status.train'))
      case 'interaction.picnic.inspect':s.checked=true;return finish(fixed('picnic-view.status.clean'))
    }
    return false
  }
  function separate(oldX:number,oldZ:number){
    for(const actor of actors){
      if(!actor.group.visible)continue
      const {x,z,y}=actor.group.position,d=distance(x,z)
      if(Math.abs(p.y-y)>.8||d>=.65||d>=Math.hypot(oldX-x,oldZ-z))continue
      if(!d){p.x=oldX;p.z=oldZ;continue}
      const [nextX,nextZ]=phys.move(oldX,oldZ,p.y,x+(p.x-x)*.65/d-oldX,z+(p.z-z)*.65/d-oldZ)
      p.x=nextX;p.z=nextZ
    }
  }
  let beat=-1,last=''
  function update(){
    const day=city.workDay(),minute=Math.floor(city.clock()),storm=weather.value.storm
    const stamp=[day,minute,storm,state.data.employment?.phase,!!state.data.work].join('/')
    if(stamp!==last){
      const was=state.data.picnic?.minute??0
      const event=advance(state,city.workers,day,minute,storm)
      if(event&&was<1140&&event.minute>=1140&&event.music===2&&distance(x,z)<16)
        city.notify(words('picnic-view.notice.jules-can-we-turn-that-down-meet-me-by-the'))
      last=stamp
    }
    const s=state.data.picnic
    if(s?.bag&&(distance(x,z)>24||state.data.item||state.data.custody||city.drive.car||city.crowd.encounters.carrying!==undefined)){
      s.loose+=s.bag
      s.bag=0
      s.revision++
      state.record(words('picnic-view.history.unfinished-sweep-paper-left-at-east-gazebo'))
    }
    const here=s?.permit==='confirmed'&&distance(x,z)<85
    kit.visible=!!(here&&s?.pads&&!s.packed)
    for(const liner of liners)liner.visible=!!s?.liner
    bag.visible=!!s?.bag&&avatar.group.visible&&!life.seat
    if(bag.visible){
      avatar.bones.HandL.getWorldPosition(bag.position)
      bag.position.x-=.08*Math.cos(p.heading)
      bag.position.z+=.08*Math.sin(p.heading)
    }
    scraps.forEach((sheet,i)=>sheet.visible=!!s&&i<s.loose&&distance(x,z)<85)
    actors.forEach((a,i)=>{
      const [x,z]=spots[i]
      a.group.visible=!!(here&&s&&(s.minute<1080?i===0:s.present.includes(crew[i])))
      if(a.group.visible)a.pose({x,y:floor(x,z),z,heading:[2.3,-1.65,1.4,Math.PI][i],moving:0,running:0,
        phase:0,grounded:true,land:0,vy:0,elapsed:p.elapsed+i},floor,true,'talk')
    })
    if(s?.music&&distance(x,z)<18&&Math.floor(p.elapsed*2)!==beat){
      beat=Math.floor(p.elapsed*2)
      sound.engine?.picnic(beat,s.music,{x,y:floor(x,z)+1,z})
    }
    if(s?.trip==='pending'){
      const [u,v]=platforms[0].uv(p.x,p.z)
      ride(state,transit.trains,p.grounded&&Math.abs(u)<platforms[0].half&&Math.abs(v)<2.6)
    }
  }
  const anchor=()=>state.data.picnic?.bag&&near(1143.1,342.94,1.25)?[1143.1,342.94]:[1151.414,344.771]
  return {update,act,promptText:target,prompt(){
    const field=target()
    return field&&english(field)
  },separate,anchor}
}

import {observerDraw} from './things/third-person-camera/observer.ts'
import {reflectionMasks} from './things/ground-surfaces/reflections.ts'
import {clipSurfaces} from './things/level-of-detail/clip.ts'
import {doorBanks} from './things/level-of-detail/entrances.ts'
import {depthBatch} from './things/level-of-detail/depth.ts'
import {bindInstances} from './things/level-of-detail/instances.ts'
import {bindFurniture} from './things/level-of-detail/furnishings.ts'
import {fleetViews} from './things/level-of-detail/fleet.ts'
import {plantViews} from './things/level-of-detail/plants.ts'
import {shareSceneUniforms} from './scene-uniforms.ts'
import {walkingShadow} from './walking-shadow.ts'
import {classifiedsQA} from './things/classifieds-and-marketplace/registry.ts'
import {mailQA} from './things/email-and-notices/registry.ts'
import {labs as timetableLabs} from './things/grt-network-and-timetables/thing.ts'
import {labs as grtLabs} from './things/grt-bus-fleet/thing.ts'
import {checkoutCase} from './things/checkout-counters-and-tills/view.ts'
import {finishBench} from './things/sitting-leaning-lying-poses/thing.ts'
import {calls as liftCalls} from './things/reach-and-press/surfaces.ts'
import {boards} from './things/sit-anywhere/bench.ts'
import {admissions} from './things/smart-object-actions/city.ts'
import {labs as homeLightLabs} from './things/home-lighting-fixtures/thing.ts'
import {labs as utilityLabs} from './things/home-utilities-and-hvac/thing.ts'
import {deskPose} from './things/desks-and-office-chairs-home/pose.ts'
import {labs as deskLabs} from './things/desks-and-office-chairs-home/thing.ts'
import {labs as plumbingLabs} from "./things/plumbing-fixtures/thing.ts"
import {labs as officeLabs} from './things/office-furniture/thing.ts'
import {worlds as restWorlds,labs as restLabs} from './things/furniture-interactions/thing.ts'
import {labs as seatingLabs} from "./things/sofas-and-armchairs/thing.ts"
import {smartCourts} from './things/smart-object-actions/thing.ts'
import {hosts as vehicleHosts} from './things/vehicle-framework/providers.ts'
import {catalogueLabs} from './things/vehicle-catalogue/lab.ts'
import {vehicleAudioLabs} from './things/vehicle-audio/lab.ts'
import {vehicleLabs} from './things/vehicle-framework/lab.ts'
import {ambientView,prepareReflection} from './things/ambient-light-and-occlusion/view.ts'
import {drawNight} from './things/night-light-rendering/view.ts'
import {presentations} from './things/night-light-rendering/live.ts'
import {probes as plateProbes} from './things/room-plates/qa.ts'
import {drawFlight} from './things/time-of-day-lighting/flight.ts'
import {receiver} from './things/night-light-rendering/material.ts'
import {lightingScenes} from './things/time-of-day-lighting/thing.ts'
import {moonQA} from './things/moon-and-moonlight/thing.ts'
import {aerialSky,linkFlight,prepareSky,skyQA} from './things/sky-and-atmosphere/thing.ts'
import {fogQA} from './things/fog-and-mist/thing.ts'
import {junction} from './things/junction-control-and-signal-timing/thing.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {primaryText,caption} from './things/localized-text-system/controls.ts'
import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {copy,english,fixed,phrase} from './things/localized-text-system/screen.ts'
import {presentDetail} from './things/level-of-detail/thing.ts'
import {beforeServicePhysics} from './things/offscreen-city-simulation/thing.ts'
import {cityServicesQA} from './things/offscreen-city-simulation/qa.ts'
import {groupQA} from './things/group-walking-and-formations/thing.ts'
import {navigationQA,navigationTraffic} from './things/navigation/thing.ts'
import {worlds,roomPoint} from './things/environment-state/geometry.ts'
import {environmentQA,readers} from "./things/environment-state/thing.ts"
import {groundFeelQA} from './things/ground-material-behaviour/thing.ts'
import {forests} from "./things/surface-weather-layer/render.ts"
import {morningQA} from "./things/frost-and-dew/thing.ts"
import {surfaceWeatherQA} from "./things/surface-weather-layer/thing.ts"
import {iceQA} from "./things/ice-and-black-ice/thing.ts"
import {weatherQA} from "./things/weather-system/thing.ts"
import {phenologyQA} from './things/seasonal-phenology/thing.ts'
import {comfortQA} from "./things/temperature-and-comfort/thing.ts"
import {worlds as gossipWorlds} from './things/reputation-and-gossip/thing.ts'
import {labs as behaviourLabs} from './things/animal-behaviour-framework/thing.ts'
import {qaWorlds as perceptionWorlds} from './things/perception/thing.ts'
import {parts as reachParts} from './things/reach-and-press/fit.ts'
import {reaches,labs as reachLabs} from './things/reach-and-press/thing.ts'
import {tables,labs as tableLabs} from './things/tabletop-minigames/thing.ts'
import {chairBack} from './things/interaction-arbitration/geometry.ts'
import {pointKey,choices,action as actionOffer,space} from './things/interaction-arbitration/live.ts'
import {pickups,pickupQA} from './things/pick-up-and-hold/thing.ts'
import {gripQA} from './things/held-props-and-grips/thing.ts'
import {inventoryQA,primary as inventoryPrimary} from './things/inventory-and-ownership/thing.ts'
import {voiceQA} from './things/voice-pipeline/thing.ts'
import {residentQA} from './things/resident-model/thing.ts'
import {traitsQA} from './things/personality-traits/thing.ts'
import {moodsQA} from './things/moods-and-emotions/thing.ts'
import {ephemerisQA} from './things/sun-moon-ephemeris/thing.ts'
import {createView,views} from './things/sun-moon-ephemeris/live.ts'
import {timetableQA} from './things/uw-course-timetable/qa.ts'
import {clockQA,bridge,links} from './things/game-clock/thing.ts'
import {probes as resultsProbes} from './things/simulated-local-sports-results/qa.ts'
import {mantleTests} from './things/ledge-grab-and-mantle/thing.ts'
import {jumpTests} from './things/jump-and-landing/thing.ts'
import {gaitTests} from './things/locomotion-gaits/thing.ts'
import {rideTests} from './things/moving-platform-riding/thing.ts'
import {controllers,controllerTests} from './things/player-controller/thing.ts'
import {doorWorlds} from './things/door-handling/thing.ts'
import {sports as sportLabs} from './things/sports-equipment-physics/lab.ts'
import {labs as bodyLabs} from './things/physics-and-ragdoll/lab.ts'
import {handlingLabs} from './things/vehicle-handling-physics/lab.ts'
import {labs as animalLabs} from './things/animal-rigs-and-locomotion/thing.ts'
import {impactLabs} from './things/material-impact-sounds/qa.ts'
import {breakageLabs} from './things/breakage-and-debris/lab.ts'
import {courts,finishPose,finishResidents,resetTravel} from './things/character-animation/thing.ts'
import {graphics as materialGraphics} from './things/material-library/bridge.ts'
import {gesture,reconcile} from './things/player-activity-state/live.ts'
import type {Snapshot} from './things/player-activity-state/index.ts'
import {probes as socialProbes} from './things/relationships/thing.ts'
import {fixtures} from './things/player-activity-state/fixtures.ts'
import {createHost} from './things/feature-modules/index.ts'
import {catalogue} from './things/feature-modules/catalog.ts'
import {drawGround} from './things/ground-surfaces/flight.ts'
import {Surfaces} from './things/ground-surfaces/index.ts'
import {groundQA} from './things/ground-surfaces/thing.ts'
import {terrainQA} from './things/city-terrain-elevation/qa.ts'
import {practiceTable} from './porter-practice.ts'
import {dressStudent} from './eng-hoodie.ts'
import {tryFrames} from './optical-frames.ts'
import {Exchange,staffed} from './renison-exchange.ts'
import {renison} from './west-renison-plan.ts'
import {worlds as residentWorlds} from './things/resident-model/bodies.ts'
import {TrailHost} from './trail-host.ts'
import {picnicView} from './picnic-view.ts'
import {onDuty} from './terminal-plan.ts'
import {Learning} from './learning.ts'
import {shift as busShift} from './shift.ts'
import {start as newDuty,saveSignOn,clock,duty} from './duty.ts'
import {stops} from './fleet.ts'
import {installFleet} from './fleet-world.ts'
import {Shift} from './ion.ts'
import {Cabins} from './cabins.ts'
import {probes as bicycleProbes} from './things/bicycle-riding/thing.ts'
import {installCycles} from './cycles.ts'
import {neighbours} from './neighbours.ts'
import {meadow} from './grass.ts'
import {grassQA} from './things/lawn-grass-system/thing.ts'
import {lake} from './things/wind-field/water.ts'
import {mapWalls} from './things/wind-field/walls.ts'
import {advanceWind} from './things/wind-field/motion.ts'
import {snowQA} from './things/snowfall-rendering/thing.ts'
import {coverQA} from './things/snow-cover-accumulation/thing.ts'
import {windQA} from './things/wind-field/thing.ts'
import {treeQA} from './things/tree-framework/thing.ts'
import {rainQA} from './things/rain-rendering/thing.ts'
import {Repairs,shop as repairShop} from './repairs.ts'
import {prices} from './city-state.ts'
import {Connections} from './connections.ts'
import {installTerminalModels} from './terminal-models.ts'
import {YardLife} from './yard-life.ts'
import {loadFountain,loadLounge} from './fountain-model.ts'
import {HomeLife} from './home-life.ts'
import {installLamps} from './campus-lamps.ts'
import {Atmosphere} from './atmosphere.ts'
import {Waterloo} from './weather.ts'
import {conditionsPanel} from './conditions.ts'
import {silverMirror} from './park-water.ts'
import {lawnPartner} from './west-lawn-game.ts'
import {practicePartner} from './eng-ping.ts'
import {Recovery} from './recovery.ts'
import {Life} from './life.ts'
import {Traffic} from './traffic.ts'
import {Transit} from './transit.ts'
import {Districts} from './districts.ts'
import {courtMirror,atriumMirror} from './eng-court.ts'
import './main.css'
import * as T from 'three'
import {Plan} from './layout.ts'
import {controls as areaControls} from './things/world-streaming/qa.ts'
import {bootstrap,sessions,startTarget} from './things/world-streaming/ground.ts'
import {install,Unreachable,unreachable,watchLink} from './steady.ts'
import {below} from './things/ui-framework/index.ts'
import {Physics,Walker} from './physics.ts'
import {Chase} from './camera.ts'
import {Sound} from './sound.ts'
import {mixQA} from '../tools/things/audio-mix-and-priorities/qa.ts'
import {audioQA} from './things/audio-system/qa.ts'
import {settingsQA} from './things/settings-menu/qa.ts'
import {displays,fitting} from './things/settings-menu/display.ts'
import {onMotion,reduced} from './motion.ts'
import {Lens} from './lens.ts'
import {drawTimer,FrameBudget,Pace,renderSettings} from './frame-budget.ts'
import {graphicsDetail,isQuality,quality,resetDetails,setDetail,setQuality,type DetailKey} from './graphics-quality.ts'
import {hosts as exposureHosts} from './things/exposure-and-tonemapping/binding.ts'
import {LiftPanel} from './lift.ts'
import {Controls} from './input.ts'
import {landing} from './travel.ts'
import {Aerial} from './aerial.ts'
import {Hud,el,places,type Destination} from './hud.ts'
import {Graphics,URL_BASE} from './graphics.ts'
import {Response as StationResponse} from './response.ts'
import {responseView} from './response-view.ts'
import {Crowd} from './crowd.ts'
import {Motors,motorModels} from './motors.ts'
import {addPorcellino} from './porcellino.ts'
import {CampusProps} from './site.ts'
import {getModels,humans,Person} from './people.ts'
import {reflectedPeople,streetReaders} from './vehicle-reflections.ts'
import {Terrain} from './terrain.ts'
import {Interiors} from './interiors.ts'
import {liftCallAvailable} from './room.ts'
import {Architecture} from './buildings.ts'
import {Woods} from './trees.ts'
import type {Campus} from './data.ts'
import {PetWalk} from './pet-walk.ts'
import {leadBlocksTravel} from './care.ts'
import {clamp,wrap} from './geo.ts'
import {versioned} from './asset-versions.ts'

async function asset(path:string) {
  const r=await fetch(URL_BASE+path)
  if(!r.ok)throw Error('Could not load '+path)
  return r
}
// The browser fetches these itself, where nothing asks again, and a face that
// failed stays failed. Supply that one by hand, like any other asset.
async function face(family:string,weight:string){
  const faces=await document.fonts.load(weight+' 16px "'+family+'"').catch(()=>[])
  if(faces.length)return
  const file=family.toLowerCase().replace(' ','-')+'-'+weight+'.woff2'
  const bytes=await asset(file).then(r=>r.arrayBuffer())
  document.fonts.add(await new FontFace(family,bytes,{weight}).load())
}
const status=el('status')
let phase:Parameters<typeof copy>[0]='shell.boot.loading',offline=false,held=0,failed=false
function progress(next=phase){
  phase=next
  if(!failed)status.textContent=copy(offline?'shell.play.waiting':phase)
}
// Streaming holds the player at the edge of the loaded area. Say so when
// that lasts, or when the link is down. Ordinary loads finish sooner.
function waiting(on:boolean){
  if(on)held||=performance.now()
  else held=0
  const n=el('connection')
  n.hidden=!offline&&!(held&&performance.now()-held>1500)
  if(n.hidden)return
  // A hint, such as the warning that saving stopped, can be up at the same time.
  const {x,width,height}=n.getBoundingClientRect()
  const top=below({x,y:innerHeight*.24,width,height},['boundary','routeHint'].map(id=>el(id).getBoundingClientRect()))+'px'
  if(n.style.top!==top)n.style.top=top
}
function fail(error:unknown) {
  console.error(error)
  failed=true
  status.textContent=copy(error instanceof Error&&/WebGL/.test(error.message)?'shell.boot.graphics':'shell.boot.connection')
  el('retry').hidden=false
  el('retry').onclick=()=>location.reload()
  document.body.classList.remove('ready')
  // While walking, every click goes to the scene and there is no cursor.
  document.exitPointerLock?.()
}
async function start(){
  install()
  watchLink(1500,down=>{offline=down;progress();waiting(!!held)})
  const qa=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  const recording=qa&&'__take' in window
  if(recording)Object.assign(window,{captureLoads:T.DefaultLoadingManager})
  T.DefaultLoadingManager.setURLModifier(versioned)
  const waterloo=new Waterloo()
  const scene=new T.Scene()
  scene.background=new T.Color(0xc0d5e3)
  scene.fog=new T.FogExp2(0xb4cbde,.002865)
  const canvas=el<HTMLCanvasElement>('scene')
  // Lens owns scene antialiasing. The canvas only receives a fullscreen pass.
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false})
  shareSceneUniforms(renderer)
  const mobile=matchMedia('(pointer:coarse)').matches
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const sun=new T.DirectionalLight(0xffefdb,3.36)
  sun.castShadow=true
  const {extent,centreShadow}=walkingShadow(sun,mobile)
  const dome=new T.HemisphereLight(0xbedaff,0xf1d9cf,1.52)
  scene.add(dome,sun,sun.target)
  const gfx=new Graphics()
  materialGraphics.set(gfx,{renderer})
  const origin=startTarget(places[0],onDuty)
  // Body text. It can change face later, so nothing waits for it.
  void face('Inter','600').catch(console.warn)
  const [session,models,vehicles]=await Promise.all([
    bootstrap(origin),
    getModels(),motorModels(),gfx.load(renderer),loadFountain(),loadLounge(),face('Barlow Condensed','700'),face('Inter','700')
  ])
  progress('shell.boot.trees')
  const data:Campus=session.campus
  data.assembly=session.local?.assembly??await asset('assembly.json').then(r=>r.json())
  const ground=session.ground
  ground.surfaces=new Surfaces(data,ground)
  await ground.surfaces.connect(session.world,data.date)
  const plan=new Plan(data,ground)
  sessions.set(plan,session)
  const p=new Walker(),phys=new Physics(plan,!!session.local),chase=new Chase(),avatar=new Person(models.student)
  const camera=chase.camera
  const lens=new Lens(renderer,mobile,gfx.inside)
  clipSurfaces(renderer,lens)
  const terrain=new Terrain(data,ground,gfx)
  session.bind(terrain)
  session.onError=fail
  // The next frame asks again for a tile that the network failed to deliver.
  terrain.onError=error=>unreachable(error)?console.warn(error):fail(error)
  const initial=terrain.loadStart(origin.x,origin.z,410)
  await initial // Place the first outdoor props on the committed faces.
  const grass=await meadow(phys,gfx,mobile)
  terrain.group.add(grass.mesh)
  const arch=new Architecture(plan,gfx,mobile),woods=new Woods(plan,gfx,!!session.local)
  phys.shellCast=arch.viewCast.bind(arch)
  phys.shellMeshes=arch.cameraMeshes.bind(arch)
  const rooms=new Interiors(phys,gfx,mobile)
  const budget=new FrameBudget()
  let adaptive=false
  const mirror=courtMirror(plan,camera,mobile,budget)
  if(mirror)scene.add(mirror)
  const atrium=atriumMirror(plan,camera,mobile,gfx,budget)
  if(atrium)scene.add(atrium)
  practicePartner(models.street[3])
  lawnPartner(models.street[4])
  const site=new CampusProps(phys,gfx,models.sign,undefined,!!session.local)
  const motors=new Motors(site.cars,vehicles,mobile,ground)
  bindInstances(renderer,scene,camera,[...fleetViews(motors),...plantViews(woods,grass.mesh)],
    {sun,streams:fleetViews(motors,true)},motors.sky)
  bindFurniture(renderer,scene,rooms.group,camera,sun)
  depthBatch(renderer,scene,camera,gfx.walls,[arch.group,site.group])
  doorBanks(renderer,scene,camera,arch)
  const masks=reflectionMasks(renderer,terrain,motors.sky)
  canvas.addEventListener('webglcontextrestored',motors.invalidateReflection)
  const silver=silverMirror(plan,camera,mobile,motors.sky.renderTarget.texture,gfx.time,gfx.air)
  if(silver){scene.add(silver);lake(gfx,silver)}
  addPorcellino(site,models.statue,motors.sky.renderTarget.texture)
  const scenario=new URLSearchParams(location.search).get('ion')
  const shift=onDuty?undefined:new Shift()
  if(shift)shift.scenario=scenario??''
  const transit=new Transit(phys,site.tracks,gfx,motors.sky.renderTarget.texture,shift)
  const atmosphere=new Atmosphere(scene,plan,[terrain.group,arch.group,site.group],gfx,sun,dome,mobile)
  const traffic=new Traffic(phys,waterloo.value.minute/60,waterloo.value.dayOfWeek,!!session.local),life=new Life()
  life.watcard=models.watcard
  life.fareMessage=text=>city.notify(text)
  life.ride=transit.chairs
  const crowd=new Crowd(phys,models.street,mobile,transit,session.local?.town.riderStart)
  session.local?.bind(crowd,woods,site,motors,traffic)
  const pets=life.pets=new PetWalk(crowd,avatar)
  window.addEventListener('pagehide',()=>pets.save())
  const yardLife=new YardLife(scene,phys,models.street,site)
  const homeLife=new HomeLife(scene,phys,models.street,rooms)
  crowd.air=gfx.air
  receiver(gfx.air,avatar.material,'person')
  receiver(gfx.air,grass.mesh.material,'grass')
  for(const batch of motors.bins)if(!Array.isArray(batch.material))receiver(gfx.air,batch.material,'motor')
  scene.add(transit.group,crowd.group,motors.group,gfx.sky,rooms.group,terrain.group,arch.group,woods.group,site.group,avatar.group)
  let paused=false,travelling=false,freeze=false,dirty=true,lastDraw=0,steps=0
  let nextWorld=0,lastYaw=Infinity,lastLook=0
  const sound=new Sound(el<HTMLButtonElement>('audio'),data)
  sound.architecture=arch
  const trail=new TrailHost(scene,crowd,phys,sound)
  const hud=new Hud(data,travel,toggle,()=>!!controls.activity?.can('menuChoice',{owner:'map'}).allowed,session.mapBlocks,mobile)
  if(session.mapBlocks)mapWalls(plan,session.mapBlocks)
  session.mapBlocks=undefined
  const skyView=createView(waterloo,p,(c,observer)=>atmosphere.set(c,p.elapsed,observer))
  const closeWeather=conditionsPanel(waterloo,()=>{
    hud.map(p)
    hud.mapEvent?.(el('weather').hidden?'back':'weather')
  },open=>{
    if(paused)controls.activity?.sync('map',{focus:{owner:'map',page:open?'conditions':'map'}})
  },()=>!!controls.activity?.can('menuChoice',{owner:'map'}).allowed,skyView.times,(...args)=>hud.feedback?.(...args))
  const lift=new LiftPanel((level,otherSide)=>{
    if(!controls.activity?.can('menuChoice',{owner:'lift'}).allowed)return
    const from=rooms.active?.y
    hud.recordInput?.('floor')
    rooms.choose(level,p,chase,otherSide)
    const to=rooms.active?.y
    // Commit the destination before starting either note of its arrival chime.
    update(0,true)
    if(from!==undefined&&to!==undefined&&from!==to)sound.engine?.elevator(to>from,{x:p.x,y:to+1.6,z:p.z})
    render()
  })
  const guest=new Person(models.street[0]).owner('player','dish'),server=new Person(models.street[5],3).resident(['dish','server',undefined,'kitchen'])
  guest.ambient.value=server.ambient.value=1
  const dishDrop=Exchange.nearby(rooms,guest,server,life.returns)
  life.takeawayOpen=()=>{
    const t=waterloo.value
    return t.year===2026&&t.month===12&&staffed(t.day,t.minute)
  }
  function release(){
    if(!dishDrop.playing)return
    dishDrop.cancel()
    const action=controls.activity?.read().action
    if(action?.owner==='return')controls.activity?.cancel(action.token,'released')
    avatar.group.visible=true
  }
  function available(){
    const r=rooms.active
    if(!r||!dishDrop.ready||dishDrop.root.parent!==r.group||!p.grounded||!controls.activity?.can('use',{owner:'return',hands:2}).allowed||
      city.otherDuty()||life.seat||leadBlocksTravel(pets.s)||life.returns.item!=='renison-empty'||!life.takeawayOpen())return false
    const [x,z]=r.toRoom([p.x,p.z])
    const [u,v]=r.world(-17.45,13.43)
    return !city.state.data.item&&life.visible(p,phys,u,r.y,v)&&Math.abs(p.y-r.y)<.15&&x<=-18.03&&Math.hypot(x+18.06,z-13.43)<.55&&Math.sin(chase.yaw-r.yaw)<-.54
  }
  const controls:Controls=new Controls(chase,()=>failed||onDuty||travelling||controls.blocked||!controls.permits('look'),toggle,travel)
  lift.allowed=()=>!!controls.activity?.can('menuChoice',{owner:'lift'}).allowed
  lift.focus=open=>{
    const a=controls.activity
    if(!a||open&&!a.can('openMenu',{owner:'lift'}).allowed)return false
    a.sync('lift',{focus:open?{owner:'lift',page:'lift'}:null})
    return true
  }
  const servicePoint=()=>repairs.inside&&repairs.closed?undefined:life.servicePoint(p,chase,rooms,site,crowd)
  const city:Connections=new Connections(life,p,crowd,chase,motors,scene,()=>{controls.clear();dirty=true},
    ()=>!!controls.activity&&!onDuty&&!paused&&!travelling&&!lift.visible,()=>servicePoint()?.product)
  city.servicePoint=servicePoint
  city.state.returns=life.returns
  const repairs=new Repairs(city,rooms)
  const homes=await neighbours(scene,phys,p,life,avatar,traffic,waterloo.value,chase,city,session.local?.town)
  life.commute=shift
  if(shift)shift.connect(city.state)
  city.devices.day=()=>waterloo.value.dayOfWeek
  const localDay=()=>{
    const {year,month,day}=waterloo.value
    return Date.UTC(year,month-1,day)/86400000
  }
  city.clock=()=>waterloo.value.minute
  city.map=weather=>{toggle();if(weather)el('conditions').click()}
  pets.permitted=()=>!!controls.activity?.can('use',{owner:'pets'}).allowed
  pets.city=city.state
  pets.notify=text=>city.notify(text)
  const fleet=await installFleet(site,motors,p,models.street[1],city.state,
    (x,y,z)=>Math.hypot(p.x-x,p.z-z)<55&&
      (p.x-x)*Math.sin(chase.yaw)+(p.z-z)*Math.cos(chase.yaw)>.5*Math.hypot(p.x-x,p.z-z)&&
      life.visible(p,phys,x,y+.36,z),()=>waterloo.value.minute,chase,avatar,()=>controls.activity)
  life.vehicle=fleet
  const drive=city.drive
  const response=crowd.station=new StationResponse(phys,undefined,city.state)
  const drawResponse=await responseView(scene,models.street,avatar,response)
  const detained=()=>city.state.custody.held
  const stationOffer=()=>detained()||controls.permits('interact')&&(!drive.car&&!homes.busy&&!homes.carrying&&!life.motion&&!life.seat&&!life.product&&!life.reading&&p.grounded)
    ?response.offer(p):undefined
  const cycles:Awaited<ReturnType<typeof installCycles>>=await installCycles(scene,p,phys,chase,life,
    ()=>!!controls.activity?.can(cycles?.mounted?'control':'enter',{owner:'transport'}).allowed&&!city.out&&!onDuty&&!drive.car&&!travelling,
    ()=>crowd.selected,city.state,avatar)
  const reflections=reflectedPeople(motors.sky,scene,humans,cycles.root.children,()=>cycles.mounted?avatar:undefined,
    mesh=>prepareReflection(city,mesh,lens))
  const readsStreet=streetReaders(models.statue,silver)
  let localStreet=false,deferredStreet=false
  cycles.station=response
  cycles.feedback=(...args)=>hud.feedback?.(...args)
  city.workDay=localDay
  city.setMinute=minute=>waterloo.set({...waterloo.choice,minute})
  city.otherDuty=()=>{
    const s=controls.activity?.read()
    return !s||!!(s.status.duty||s.status.shift||s.status.household||s.support)
  }
  cycles.changed=()=>controls.reconcile?.()
  phys.cycle=()=>{
    if(!cycles.mounted)return
    const {at:{x,y:z},yaw}=cycles.vehicles[cycles.active]
    return {x,z,yaw,speed:cycles.speed,half:cycles.active?.745:.57}
  }
  const learning=city.learning=new Learning(city,rooms)
  city.atTill=()=>servicePoint()?.till==='biryani'
  const recovery=new Recovery(city,()=>waterloo.value.sky==='Snow',async()=>{
    if(!controls.activity?.can('travel',{owner:'recovery'}).allowed||travelling||city.out||detained()||city.passage?.active||cabins.pulling||cabins.exiting||city.satchels.move||leadBlocksTravel(pets.s)||life.product||life.seat||life.motion||city.otherDuty()||crowd.encounters.carrying!==undefined)return false
    release()
    travelling=true
    sound.travel(true,{x:-908.63092,z:-118.15566})
    controls.clear()
    const a=controls.activity,token=a.begin('travel',{owner:'recovery',target:'MKV'})
    try{return !!token&&await go(-908.63092,-118.15566,-1.47,.18,true,token)}
    finally{if(token)a.finish(token);travelling=false;sound.travel(false)}
  })
  const account=city.state.data
  const study=practiceTable(models.street,p,()=>waterloo.value.minute,
    (x,y,z)=>life.visible(p,phys,x,y,z),city.notify.bind(city),()=>!!controls.activity?.can('use',{owner:'practice'}).allowed)
  const picnic=await picnicView(city,models.street,waterloo,transit,sound,avatar)
  window.addEventListener('pagehide',()=>{if(account.custody||account.health)city.state.save()})
  const day=account.busDuty??newDuty()
  day.inventory=account.keys
  const run=onDuty?await busShift(scene,gfx,models.street,data.drives!,phys,p,traffic,transit,crowd,day,city.state,()=>!!controls.activity?.can('control',{owner:'transport'}).allowed&&!paused&&!travelling&&!freeze,(...args)=>hud.feedback?.(...args)):undefined
  life.used=point=>controls.activity?.begin('use',{owner:'life',instant:true,subtype:point.motion??'point',target:[point.x,point.y,point.z].join('/')})
  life.permits=()=>controls.permits('interact')&&!drive.car&&!cycles.mounted
  controls.reconcile=()=>{
    const a=controls.activity
    if(!a||test?.isolated())return
    const train=phys.riding?transit.trains.find(t=>t.boarded):undefined
    const legacyRide:Snapshot['support']=run?{role:'driver',id:'duty-30'}:
      drive.car?{role:'driver',seat:'driver',id:drive.car.parking?.key??'traffic'}:
      cycles.mounted?{role:'rider',id:'cycle-'+cycles.active}:
      train?{role:'passenger',id:'train-'+transit.trains.indexOf(train)}:
      shift?.aboard?{role:'passenger',id:'bus-'+shift.aboard}:
      fleet.moving?{role:'passenger',id:'fleet'}:undefined
    const support=city.passage?.support??(legacyRide&&city.transfers?{...legacyRide,id:(drive.car&&city.passage?.driverFit(drive.car)?.id)??city.transfers.identify(legacyRide.id)}:legacyRide)
    const chair=life.seat?.point,bag=crowd.encounters.carrying
    const hands:Snapshot['hands']=pickups.get(city)?.held('player')??city.propHands?.()??(homes.carrying?{owner:'household',id:'books',kind:'books',hands:2}:
      pets.s.phase==='walking'?{owner:'pets',id:'lead/'+pets.s.index,kind:'prop',hands:1}:
      bag!==undefined?{owner:'bag',id:String(bag),kind:'satchel',hands:1}:
      life.product?{owner:'life',id:life.product,kind:'food',hands:life.hands.plate?2:1}:
      life.reading?{owner:'life',id:String(life.reading.id),kind:'reading',hands:1}:
      account.picnic?.bag?{owner:'picnic',id:'picnic',kind:'picnic',hands:1}:city.referenceHands?.())
    reconcile(a,support,support?.seat??life.bench?.key??(chair?[chair.x,chair.y,chair.z].join('/'):undefined),hands,{
      duty:!!run,shift:day.owner==='driver',receipt:!!account.custody,down:city.out,injured:city.out,
      moving:!!(city.passage?.passengerSpeed||drive.speed||cycles.speed||cycles.airborne||train?.state.speed||fleet.moving||run),household:homes.busy||homes.carrying,
      working:!!account.work,wanted:response.active?.state==='follow',sliding:!!chair?.slide,equipped:!!life.product
    },detained()?'detained':'free')
    const use=dishDrop.playing?'return':homes.busy?'books':cabins.pulling?'door':
      ['taking','finishing'].includes(pets.s.phase)?'lead':life.gesture
    gesture(a,use,life.anchored||homes.busy?'anchored':use&&['tap','return','door','reading','folding'].includes(use)?'cancel-on-move':'free',
      dishDrop.playing?'return':homes.busy?'household':use==='lead'?'pets':'life')
  }
  const dutyButton=document.createElement('button')
  const atDesk=()=>Math.hypot(p.x-162.86,p.z+488.18)<2.8&&!travelling&&!city.out&&!homes.busy&&!homes.carrying&&
    !!controls.activity?.can('work',{owner:'work',subtype:'resume'}).allowed
  let requested=false
  const paintDesk=()=>{
    if(run)return
    const field=day.owner==='relief'?ref('bus.desk.relief',{amount:day.receipts[duty],plan:literal(day.residents[3].plan)}):
      day.owner==='depot'&&!requested?fixed('bus.desk.ask'):
        ref(day.owner==='driver'?'bus.desk.resume':'bus.desk.start',{time:literal(clock(day.seconds))})
    dutyButton.textContent=phrase(field)
  }
  if(!run){
    dutyButton.hidden=true
    paintDesk()
    dutyButton.disabled=day.owner==='relief'
    dutyButton.style.cssText='position:fixed;left:50%;bottom:92px;transform:translateX(-50%);padding:12px;background:#ffcf36;color:#192123;border-radius:6px;z-index:4'
    dutyButton.onclick=e=>{
      if(!atDesk()||day.owner==='relief')return
      hud.feedback?.('desk','duty','select')
      if(day.owner==='depot'&&!requested){
        requested=true
        paintDesk()
        if(e.detail)el('scene').focus({preventScroll:true})
        return
      }
      if(!saveSignOn(day,city.state)){
        city.notify(words('main.notice.bus-duty-save-failed'))
        return
      }
      const url=new URL(location.href)
      url.searchParams.set('shift','1')
      location.assign(url)
    }
    dutyButton.dataset.uiBody='desk'
    document.body.append(dutyButton)
    addEventListener('keydown',e=>{
      if(!controls.blocked&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.code==='KeyJ'&&atDesk())dutyButton.click()
    })
  }
  traffic.obstacles=drive.obstacles
  const cabins=new Cabins(models.street,models.student)
  cabins.latch=(car,sign)=>sound.roadAdapter?.latch?.(car,sign)
  scene.add(cabins.group)
  drive.impact=(r,vx,vz)=>city.collision(r,vx,vz)
  const choice=choices()
  const free=()=>!controls.blocked&&!onDuty&&!paused&&!travelling&&!lift.visible&&!city.open&&!city.out&&!fleet.moving&&!cabins.exiting&&
    !cycles.mounted&&!cycles.takingKey&&!(cycles.helmet&&cycles.near()>=0)
  const world=()=>free()&&!dishDrop.playing&&!account.custody&&!city.satchels.move&&controls.permits('interact')
  const ordinary=()=>!city.passage?.support&&!city.passage?.active&&world()&&!drive.car&&!cabins.pulling&&!homes.carrying&&!homes.busy
  const use=(q:import('./life.ts').Offer,h:import('./things/interaction-arbitration/index.ts').Handle)=>{
    const a=controls.activity
    if(!a||!life.permits())return false
    const intent=q.consume?'use':h.winner.verb==='stand'?'stand':q.point?.seat!==undefined&&!q.perform?'sit':undefined
    const target=q.consume?'gesture':h.winner.key
    if(intent==="sit"&&q.point&&pickups.get(city)?.canSit(q.point)===false)return false
    const bench=life.bench?.use(q,h)
    if(bench!==undefined)return bench
    const result=restWorlds.get(life)?.use(q,h,q.point?pointKey(q.point,q.scope):'')
    if(result!==undefined)return result
    if(!intent)return life.execute(p,chase,rooms,site,crowd,sound,q)
    const token=a.begin(intent,{owner:'life',target,subtype:q.consume?'eat':intent,movement:q.consume?'free':'anchored'})
    if(!token)return false
    try{
      if(q.consume){
        const food=account.item?.exchange?undefined:city.state.food,portion=food?.gesture()
        if(food&&!portion){a.cancel(token,'refused');return false}
        life.execute(p,chase,rooms,site,crowd,sound,q,true)
        const stamp=food?.stamp()
        life.portionReceipt=stamp&&JSON.stringify([stamp,life.portions])
        const receipt=life.portionReceipt
        life.checkPortion=portion?()=>!h.signal.aborted&&life.portionReceipt===receipt&&portion.valid():undefined
        if(life.bench?.key)life.cancelServing=()=>{
          life.cancelServing=life.checkPortion=life.finishPortion=life.portionReceipt=undefined
          life.motion=undefined
          h.report('cancel')
          a.cancel(token,'interrupted')
        }
        life.finishPortion=()=>{
          if(h.signal.aborted||!a.commit(token,{effect:portion?.commit})){
            a.cancel(token,'interrupted')
            if(!h.signal.aborted){h.report('miss');h.report('finish')}
            return false
          }
          h.report('commit');h.report('finish')
          a.finish(token)
          return true
        }
        return 'pending'
      }
      const chair=q.point
      const ok=a.commit(token,{finish:true,seat:chair?[chair.x,chair.y,chair.z].join('/'):null,effect:()=>{
        life.execute(p,chase,rooms,site,crowd,sound,q,true)
        return chair?life.seat?.point===chair:!life.seat
      }})
      if(!ok)a.cancel(token,'refused')
      return !!ok
    }catch(error){a.cancel(token,'interrupted');throw error}
  }
  city.canApproach=()=>ordinary()&&!cabins.returning&&city.canDrive()
  controls.sources={
    custody:()=>free()&&account.custody?[actionOffer('property','review',fixed(account.custody.escaped?'interaction.custody.check':'interaction.custody.review'),240,()=>city.review(),
      {intent:'review',context:{owner:'custody'}})]:[],
    exchange:()=>{
      if(!free())return []
      const a=controls.activity?.read().action
      if(dishDrop.playing&&a)return [actionOffer('container',dishDrop.elapsed>=3?'finish':'cancel',fixed(dishDrop.elapsed>=3?'interaction.container.finish':'interaction.container.cancel'),240,release,
        {intent:'cancel',context:{owner:a.owner,token:a.token}})]
      if(!ordinary()||!available())return []
      return [actionOffer('container','return',fixed('interaction.container.return'),220,()=>{
        if(!rooms.active||!available()||!dishDrop.start(waterloo.value.day,waterloo.value.minute))return false
        const [x,z]=rooms.active.world(-18.05,13.43)
        resetTravel(avatar)
        p.teleport(x,rooms.active.y,z,rooms.active.yaw-Math.PI/2)
        controls.clear();avatar.group.visible=false
      },{intent:'use',context:{owner:'return',hands:2}})]
    },
    repairs:()=>{
      const label=ordinary()&&repairs.promptText(),j=repairs.job
      if(!label||!j)return []
      const anchor=repairs.anchor()
      return [actionOffer(anchor?.id??'lester',j.phase,label,220,()=>repairs.act(),{revision:j.step,
        space:anchor&&space(anchor,anchor.reach,.79,anchor.height)})]
    },
    station:()=>{
      if(!world()||!stationOffer())return []
      return response.cases.flatMap(c=>{
        const q=response.offer(p,c)
        if(!q)return []
        const resume=q.act==='resume'
        return [actionOffer(String(c.index),q.act,q.text??q.label,resume?240:210,()=>{
          const result=response.act(p,c)
          if(result==='push'||result==='repeat'){life.motion='push';life.started=p.elapsed}
        },resume?{intent:'review',context:{owner:'custody'}}:{space:space({...c.owner,y:phys.height(c.owner.x,c.owner.z)},3.3,2,1.34)})]
      })
    },
    neighbours:()=>{
      const q=world()&&!drive.car&&homes.offerText()
      if(!q)return []
      const box=q[0]==='pickup'&&homes.s.ground
      const anchor=q[0]==='hello'&&homes.actors[2].group.position
      const target=box?homes.pickupSpace(box):anchor?space({x:anchor.x,y:phys.height(anchor.x,anchor.z),z:anchor.z},1.65,.5,1.34):undefined
      return [actionOffer('household',q[0],q[1],homes.carrying?240:200,()=>homes.act(),
        {intent:'use',context:{owner:'household'},revision:homes.s.revision,space:target})]
    },
    practice:()=>ordinary()&&!life.seat&&!life.reading?study.contacts().flatMap(q=>{
      const label=study.promptText(q.i)
      return label?[actionOffer([q.x,q.y,q.z].join(':'),'study',label,200,()=>study.act(q.i),
        {intent:'use',context:{owner:'practice'},revision:english(label),space:space(q,1.24,.35,1.18)})]:[]
    }):[],
    picnic:()=>{
      const label=ordinary()&&picnic.promptText()
      if(!label)return []
      const [x,z]=picnic.anchor()
      return [actionOffer('outing','use',label,200,()=>picnic.act(),{revision:account.picnic?.revision??0,intent:'use',context:{owner:'picnic'},
        space:space({x,y:phys.height(x,z),z},1.25,.5,.92)})]
    },
    satchel:v=>ordinary()?city.bags().flatMap(b=>{
      const aim=pickups.get(city)?.bagAim(v,b)
      if(aim===null)return []
      return [actionOffer(String(b.id),'pickup',fixed('interaction.bag.pickup'),190,()=>city.pickup(b.id),
        {space:space(b,1.6,.65,.22,aim?0:.484,aim),directOnly:!!aim,revision:[b.x,b.y,b.z,b.angle].join('/'),
          intent:'pickup',context:{owner:'bag',target:String(b.id)}})]
    }):[],
    vehicle:()=>{
      if(cycles.enabled()&&cycles.near()===0){
        if(cycles.airborne)return []
        const riding=cycles.mounted,{verb,label}=cycles.bicycleAction(),brake=verb==='brake'
        return [actionOffer('cycle-0',verb,label,riding?240:185,()=>cycles.act(),
          {intent:riding?brake?'control':'exit':'enter',context:{owner:'transport',speed:cycles.speed}})]
      }
      const continuation=city.passage?.continuation
      if(continuation&&free())return [actionOffer(continuation.id,'hurry',continuation.prompt,240,
        h=>city.passage?.hurry(h.device),{intent:'exit',context:{owner:'transport',token:continuation.token}})]
      if(!world()||city.passage?.active)return []
      if(city.passage?.support)return [actionOffer(city.passage.support.id,'exit',fixed('interaction.car.exit'),240,
        h=>city.passage?.beginExit(city.passage.passengerCar!,cabins,h.device),{intent:'exit',context:{owner:'transport',speed:city.passage.passengerSpeed}})]
      if(drive.car){
        const speed=drive.exitSpeed,brake=drive.brakeBeforeExit
        return [actionOffer(drive.car.parking?.key??'traffic',brake?'brake':'exit',brake?ref('interaction.car.brake',{speed:Math.round(speed*3.6)}):fixed('interaction.car.exit'),240,
          h=>{
            if(brake)drive.braking=true
            else if(drive.car&&city.passage?.bound(drive.car))return city.passage.beginExit(drive.car,cabins,h.device)
            else cabins.exit(city)
          },{intent:brake?'control':'exit',context:{owner:'transport',speed:brake?speed:Math.min(speed,.55)}})]
      }
      if(cabins.pulling){
        const a=controls.activity?.read().action,label=cabins.prompt(p.elapsed)
        return a&&label?[actionOffer(String(cabins.pulling.driver.id),'advance',fixed(cabins.pulling.phase==='vacant'?'interaction.car.enter':'interaction.car.pull'),240,()=>cabins.advance(p.elapsed),
          {intent:'cancel',context:{owner:a.owner,token:a.token}})]:[]
      }
      if(!ordinary()||!city.canDrive())return []
      const doors=[...cabins.eligibleDoors(traffic,p,phys)].map(q=>actionOffer('driver-'+q.driver.id,'open',fixed('interaction.car.open'),180,
        ()=>cabins.start(traffic,p,phys,q.driver),{intent:'enter',context:{owner:'transport'},space:space(q,4,.8,1)}))
      if(!cabins.returning)drive.nearby(p,undefined,(car,x,z)=>!city.passage?.bound(car)&&doors.push(actionOffer(car.parking!.key,'enter',fixed('interaction.car.enter'),180,
        ()=>{if(!cabins.resume(car,city))city.vehicle(car)},{intent:'enter',context:{owner:'transport'},space:space(car,2.41,.54,1,.484,{x,y:car.y+1,z})})))
      return doors
    },
    lift:()=>ordinary()&&canLift()?rooms.active!.elevators.filter(l=>rooms.liftAt(p,l)).flatMap(l=>{
      const id=[l.x,l.z,rooms.active!.level].join(':'),open=()=>{controls.clear();lift.open(rooms,p,l)}
      const points=liftCalls.get(l),reach=reaches.get(p)
      if(!points||!reach)return [actionOffer(id,'use',fixed('lift.picker.name'),180,open,
        {intent:'openMenu',context:{owner:'lift'},space:space({x:l.x,y:rooms.active!.y,z:l.z},1.82,.79,1.18)})]
      return points.flatMap((point,i)=>{
        const part=reachParts.get(point)
        if(!part||!liftCallAvailable(rooms.active!,l,i,points.length))return []
        part.guard=()=>!!rooms.liftAt(p,l)&&rooms.active===part.room
        part.panel=open
        const key=id+'/'+i
        const o=actionOffer(key,'use',fixed('lift.picker.name'),180,()=>false,
          {intent:'use',context:{owner:'lift',target:key},space:space(point,1.82,.79,1.18)})
        reach.decorate(o,point)
        return [o]
      })
    }):[],
    life:v=>{
      const stopping=life.bench?.key&&(life.cancelServing||life.bench.shifting)&&free()&&!drive.car&&!cycles.mounted
      if(!ordinary()&&!stopping||repairs.inside&&repairs.closed)return []
      const a=controls.activity?.read().action
      const aim=v.touch&&{...v.touch,pad:0}
      return life.candidates(p,chase,rooms,site,crowd,aim).map(q=>{
        const product=q.point?.product
        if(product&&q.order){
          const amount=prices[product]*100
          const price=q.point?.till==='biryani'?ref(q.relief?'interaction.till.lee':'interaction.till.price',{amount}):
            ref('interaction.action.price',{action:literal(q.label,'en-CA'),amount})
          Object.assign(q,caption(price))
        }
        const o=choice(q,!!aim,h=>use(q,h),!!life.seat,life.gesture==='folding')
        if(q.point&&q.scope==='terrain')life.bench?.aim(o,q.point,v)
        if(o.verb==='stand')life.bench?.decorate(o)
        const reach=reaches.get(p)
        if(reach)reach.decorate(o,q.point)
        else if(q.point&&reachParts.has(q.point))o.eligible=()=>false
        restWorlds.get(life)?.decorate(o,q.point)
        if(q.pet&&!['bag','check','call','report'].includes(q.pet)){
          const dog=q.pet==='sight'||q.pet==='tag',at=pets.at(dog?pets.s.t:0)
          const base={x:at.hx,y:phys.plan.floor(at.hx,at.hz),z:at.hz}
          o.space=space(base,1.65,1,1.4,.484,dog?{x:at.x,y:phys.plan.floor(at.x,at.z)+.4,z:at.z}:undefined)
        }
        if(chase.lawn&&q.point?.lawn?.view===chase.lawn&&!aim){
          delete o.space
          o.continuation=true
        }
        if(q.consume)o.context.target='gesture'
        // Aim above the Williams high chair's setback rail. Keep both
        // visibility casts, the original feet, radius and reach.
        if(o.space&&q.point?.seat!==undefined&&rooms.active?.l.b.id===39606059&&Math.abs(q.point.y-rooms.active.y-.224)<.001)
          o.space.aim={x:q.point.x,y:rooms.active.y+1.112,z:q.point.z}
        if(o.space&&q.point?.seat!==undefined)o.space.terminal=boards.get(q.point)?.()?.terminal??chairBack(phys,q.point)
        if(a&&['folding','reading'].includes(a.subtype!)){
          o.intent='cancel';o.context={owner:a.owner,token:a.token};o.continuation=true
        }
        return o
      })
    },
    equipment:v=>{
      if(!free()||repairs.inside&&repairs.closed||life.motion||life.reading||!p.grounded)return []
      if(life.product&&v.item===life.product){
        if(life.canConsume&&!life.canConsume())return []
        const label=fixed(['coffee','drink','tea'].includes(life.product)?'interaction.action.sip':'interaction.action.bite')
        return [actionOffer(v.item,'eat',label,0,h=>use({consume:true,...caption(label)},h),{slot:'primary',item:v.item,intent:'use',context:{owner:'life',target:'gesture'}})]
      }
      const pickup=pickups.get(city),load=pickup?.held("player")
      if(pickup&&load)return [actionOffer(load.id,"use","Use",0,()=>pickup.use(),{slot:"primary",item:v.item,intent:"use",context:{owner:"pick-up-and-hold",target:load.id}})]
      if(life.seat||city.boundMelee||p.elapsed-city.strike<.48)return []
      if(v.item!=='fists'&&controls.activity?.read().hands?.kind!=='satchel')return []
      return [actionOffer('fists','swing',fixed('interaction.action.punch'),0,h=>{
        const before=city.strike
        hud.recordInput?.('strike')
        inventoryPrimary(city,()=>{
          if(city.fistsReady?.()!==false)city.punch({...h.view.touch??{x:0,y:0},pad:0},h.view.yaw)
        })
        if(city.strike===before)return !!city.satchels.move
        city.strikeReport=h
        return 'pending'
      },{slot:'primary',item:v.item,intent:'fight',context:{owner:'combat',target:'aim'}})]
    }
  }
  city.isolatedCombat=()=>!!test?.isolated()
  city.meleeAvailable=()=>free()&&!pickups.get(city)?.held("player")&&!(repairs.inside&&repairs.closed)&&!life.motion&&!life.reading&&!life.seat&&!life.product&&
    !test?.isolated()&&!controls.arbitration?.qa?.isolated
  controls.afterAction=()=>{controls.reconcile?.();dirty=true}
  controls.overridden=()=>!!lift.override?.()
  controls.display=(w)=>{
    if(test?.isolated()||lift.override?.())return
    lift.prompt.classList.toggle('petAction',w?.kind==='pet')
    const chair=life.seat?.point
    const adjacent=chair&&life.reading?.opened===undefined?[chair.left?'A':'',chair.right?'D':''].filter(Boolean).join(' '):''
    lift.sync(w?.label,adjacent,w&&[w.key,w.owner,w.generation,w.revision,w.activity].join(':'),'E',w?.text)
  }
  let resolution=1,direct=false
  // Whether the world stands still while another window has the keyboard.
  const pace=new Pace()
  let away=false
  // The usual time between frames, in milliseconds.
  let avg=16.7
  const baseRatio=()=>Math.min(Math.sqrt((mobile?1400000:3350000)/(innerWidth*innerHeight)),devicePixelRatio,mobile?1.6:1.5)
  const scaleLimit=()=>renderer.capabilities.maxTextureSize/(Math.max(innerWidth,innerHeight)*baseRatio())
  function sizeTargets(){
    const chosen=fitting(resolution,scaleLimit())
    const own=graphicsDetail()
    const view=renderSettings(budget.level,innerWidth,innerHeight,devicePixelRatio,mobile)
    const {samples=view.samples,shadow=view.shadow}=own
    // A chosen share is of the full picture, whatever the ladder says.
    const {output,scale}=own.scale===undefined?view:
      {output:renderSettings(0,innerWidth,innerHeight,devicePixelRatio,mobile).output,scale:own.scale}
    const ratio=output*chosen
    if(canvas.width!==Math.floor(innerWidth*ratio)||canvas.height!==Math.floor(innerHeight*ratio)||renderer.getPixelRatio()!==ratio)
      renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)
    lens.resize(renderer,scale,samples)
    const light=sun.shadow
    if(!mobile&&light.mapSize.x!==shadow){
      light.map?.dispose()
      light.map=null
      light.mapSize.setScalar(shadow)
      light.normalBias=3.7*extent/shadow
    }
  }
  function settle(){
    // All percentage choices request a fixed scene, including 100%.
    const {level,people,rooms:indoors,shadowEvery,fresh}=graphicsDetail()
    budget.floor=level;budget.every=shadowEvery;budget.fresh=!!fresh
    crowd.reach=people
    crowd.mobile=people?people.most<30:mobile
    rooms.mobile=indoors?indoors==='near':mobile
    motors.invalidateReflection()
    budget.level=adaptive?new FrameBudget(innerWidth,innerHeight,devicePixelRatio,mobile,level).level:level
    resize()
  }
  function resize() {
    if(!innerWidth||!innerHeight){lens.size.set(0,0);return}
    budget.reset()
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
    sizeTargets()
    if(paused)hud.map(p)
    dirty=true
  }
  resize()
  addEventListener('resize',resize)
  function toggle(){
    if(run||travelling)return
    if(city.passage?.active){city.passage.cancel();return}
    if(city.open){city.close();return}
    if(lift.visible)lift.close()
    closeWeather()
    release()
    if(!controls.activity?.can(paused?'closeMenu':'openMenu',{owner:'map'}).allowed)return
    paused=!paused
    controls.activity.sync('map',{focus:paused?{owner:'map',page:'map'}:null})
    sound.pause(paused)
    controls.clear()
    lens.exposure?.preview(paused)
    if(paused)hud.map(p)
    else {bridge(city)?.resume();hud.resume();steps=0;document.body.classList.remove('walking')}
  }
  function canLift(){return controls.activity?.can('openMenu',{owner:'lift'}).allowed&&life.reading?.opened===undefined&&!life.seat&&!life.motion&&rooms.liftAvailable(p)}
  function action(){
    controls.arbitration?.edge('interact',true,'action')
    controls.arbitration?.edge('interact',false,'action')
  }
  const districts=new Districts(plan,places)
  function placeName(describe:(text?:Reference)=>void){
    const info=pets.statusText(p)??response.statusText(p)??
      (scenario!==null?shift?.titleText():undefined)??transit.titleText()
    if(info){describe(info);return english(info)}
    const room=rooms.title(p,(name,level)=>describe(level>0?ref('map.location.floor',{name:literal(name),floor:literal(String(level))}):ref('map.location.lower',{name:literal(name)})))
    if(room)return room
    const [,,,,x,,z]=stops.petro
    if(Math.hypot(p.x-x,p.z-z)<4)return 'Petro-Canada'
    let field:Reference|undefined
    const title=districts.title(p.x,p.z,chase.yaw,value=>field=value)
    if((!title||field?.key==='map.location.city'||field?.key==='map.location.campus')&&homes.onLester()){
      const street=fixed('map.location.lester')
      describe(street)
      return english(street)
    }
    describe(field)
    return title
  }
  let terminalModels:((x:number,z:number)=>void)|undefined
  function refresh(force=false) {
    arch.update(p.x,p.z,force)
    terrain.update(p.x,p.z)
    grass.update(p.x,p.z,false,!force)
    site.update(p.x,p.z)
    terminalModels?.(p.x,p.z)
    motors.update(p.x,p.z)
    city.damage?.refreshMaterials?.()
    nextWorld=p.elapsed+.133
  }
  const events:unknown[]=[]
  let current=waterloo.value
  hud.lift=lift
  lift.filter=e=>{if(city.classifieds?.key(e))return true;if(!controls.filter)return false;controls.filter(e);return true}
  if(run)run.clock.sample=seconds=>bridge(city)?.api.sampleDuty(seconds)
  navigationTraffic.set(crowd,traffic)
  residentWorlds.set(crowd,{traffic,care:pets.s})
  forests.set(city,woods)
  worlds.set(city,{terrain,groups:atmosphere.roof.groups,grass:grass.mesh})
  views.set(city,skyView)
  // A flash caught by the pause must not outlast the choice to have none.
  onMotion(()=>{if(reduced()&&gfx.air.flash.value)skyView.draw()})
  lightingScenes.set(city,atmosphere)
  exposureHosts.set(city,{lens,renderer,scene,atmosphere,instant:()=>waterloo.projection?.()??NaN,
    flight:()=>document.body.classList.contains('flying')})
  // The paused view in Settings shows a new choice at once. Play brings its own
  // at the next step.
  function repose(){
    if(!paused)return
    grass.update(p.x,p.z)
    woods.update(p.x,p.z,camera)
    if(atmosphere.drops.visible){advanceWind(gfx,p.elapsed);atmosphere.view(renderer,camera)}
  }
  displays.set(city,{canvas:renderer.domElement,coarse:mobile,scaleLimit,render,
    setScale(scale,adjust=false){
      if(scale===resolution&&adjust===adaptive)return
      resolution=scale
      adaptive=adjust
      settle()
    },
    setQuality(value){
      if(value===quality())return
      setQuality(value)
      settle();repose()
    },
    setDetail(key,value){
      const before=graphicsDetail()
      setDetail(key,value)
      if(graphicsDetail()===before)return
      settle();repose()
    },
    resetDetails(){resetDetails();settle();repose()},
    setLimit(rate){pace.limit=rate;budget.reset()},
    setTraffic(share){traffic.share=share},
    setAway(on){away=on},
    rate:()=>1000/avg,
    setDirect(on){direct=on}})
  links.set(city,{weather:waterloo,homes,transit,qa,scenario:scenario!==null,duty:run?()=>run.s.seconds:undefined,
    refresh(){
      trail.close()
      current=waterloo.value
      skyView.draw()
      traffic.clock(current.minute/60,current.dayOfWeek)
    }})
  hud.controlsText=()=>{
    closeWeather.refreshText()
    cycles.refreshText()
    paintDesk()
    run?.refreshText()
    sound.ui()
    primaryText(el('primary'),controls.arbitration?.service.current().primary)
  }
  vehicleHosts.set(city,{site,traffic,cycles,transit,fleet,run,yardLife})
  const host=createHost(catalogue(),{scene,ground,physics:phys,people:crowd,player:p,avatar,rooms,
    plan,camera,controls,sound,hud,gfx,city,clock:{current:()=>current}},undefined,qa?event=>events.push(event):undefined)
  let savedPrompt:boolean|undefined
  const test=qa?fixtures(controls,p,chase,async()=>{
    freeze=true
    if(paused)toggle()
    if(lift.visible)lift.close()
    if(city.open)city.close()
    controls.clear()
    host.stop()
    await host.start()
    waterloo.set({sky:'Clear',minute:720})
    city.until=0
    await go(57.8,58.1,1.438,.084)
  },dt=>update(dt),render,isolated=>{
    if(isolated){
      savedPrompt=lift.prompt.hidden
      lift.prompt.hidden=true
    }else if(savedPrompt!==undefined){
      lift.prompt.hidden=savedPrompt
      savedPrompt=undefined
      dirty=true
    }
  }):undefined
  controls.capture=test?.api
  const dutyDelta=(dt:number)=>Math.min(.4,dt*5)
  let audioFixture=false
  function update(dt:number,snap=false) {
    const part=pickups.get(city)?.slice(dt)??dt
    if(!snap&&dt-part>1e-9){
      update(part)
      update(dt-part)
      return
    }
    const reach=reaches.get(p)
    if(!snap&&reach?.active){
      let slice=reach.slice(dt)
      while(dt-slice>1e-9){
        update(slice)
        dt-=slice
        slice=reach.slice(dt)
      }
    }
    const controller=controllers.get(p),door=doorWorlds.get(phys)
    controller?.frame()
    if(qa&&!snap&&bodyLabs.get(phys)?.active&&!controllerTests.get(p)?.active&&!jumpTests.get(p)?.ordinary){
      // Explicit lab updates bypass the frame that normally refreshes current.
      if(dt>0){
        const jump=jumpTests.get(p)
        if(!jump?.move(dt))p.elapsed+=dt
        host.update({dt,elapsed:p.elapsed,local:waterloo.value})
        jump?.pose()
      }
      return
    }
    if(!snap&&dt>0){
      const ready=session.supported(p,Math.min(30,6+Math.max(45,p.speed)*dutyDelta(dt)))
      if(!ready||held||offline)waiting(!ready)
      if(!ready)return
    }
    if(snap)budget.reset()
    if(sound.service&&(snap||dt>0))sound.service.batching=true
    if(run){dt=dutyDelta(dt);p.elapsed+=dt}
    if(!snap&&dt>0)beforeServicePhysics(city)
    const interval=bridge(city)?.begin(dt,snap)
    if(!snap&&dt>0)city.advanceDamage?.(dt)
    junction(city)?.begin(interval,p.elapsed+(run||snap?0:dt))
    const sample=readers.get(city)
    current=waterloo.value
    if(!snap&&!run){
      const raw=controls.tick(dt,chase)
      pickups.get(city)?.input(raw.jump||Math.hypot(raw.forward,raw.right)>.075)
      const movement=city.satchels.movement(p,city.propMotion?.(raw)??raw)
      // At a dining bank end an outward shift is a no-op. Forward and jump still exit.
      const bank=life.seat?.point
      const input=bank&&rooms.active?.l.b.id===39606059&&Math.abs(bank.y-rooms.active.y-.224)<.001&&
        !movement.jump&&Math.abs(movement.forward)<Math.abs(movement.right)*.72&&
        !(movement.right<0?bank.left:bank.right)?{...movement,right:0,forward:0}:movement
      if(chase.ordinary&&Math.hypot(input.right,input.forward)>.075)
        input.facing=crowd.encounters.swing?.yaw??chase.yaw
      else delete input.facing
      const walk=controller&&!p.swimming&&(!p.mantle||p.mantle.stroke)?controller.collect:undefined
      if(door?.isolated||test?.isolated()){
        if(input.jump)test?.effect(controls.activity?.read().body==='swimming'?'dive':'jump')
        if(controls.synthetic){p.elapsed+=dt;input.jump=false}
        else{
          const n=walk&&dt>0?1:Math.ceil(dt*72)
          for(let i=0;i<n;i++){
            life.step(dt/n,p,input,chase,phys,walk)
            if(!controller?.pending)controls.binding?.sample()
          }
        }
        const reaching=door?.isolated&&door.reaching
        if(door?.isolated){
          door.prepare(dt,chase.yaw)
          // The hand must reach its marker before the resolver tests it.
          if(reaching)life.pose(p,avatar,phys,chase)
          door.resolver.advance(p.elapsed)
          door.solver.advance(dt)
          if(door.slide)rooms.scan(p,false)
          door.update()
        }else{
          city.resolveStrike(avatar,true)
          if(dt>0)host.update({dt,elapsed:p.elapsed,local:current})
        }
        const pose=controller?.presentation()??p
        if(!reaching&&!phys.bodies?.falls?.player)life.pose(pose,avatar,phys,chase)
        chase.tick(dt,pose,phys,false,false)
        life.bench?.draw();finishBench(avatar)
        finishPose(avatar,p.elapsed)
        controls.arbitration?.present(chase.bearing,host.ready)
        return
      }
      if(cabins.pulling&&(Math.abs(input.forward)>.2||Math.abs(input.right)>.2||input.jump))cabins.retreat(p.elapsed)
      phys.bodies?.falls?.input(input,chase.yaw)
      if(detained()||city.out||homes.busy||cabins.pulling){input.right=input.forward=0;input.jump=input.run=false}
      if(dishDrop.playing&&(input.jump||input.forward||input.right||city.open||detained()||city.out))release()
      if(dishDrop.playing)p.elapsed+=dt
      const assisted=dt>0&&reach?.step(dt,input)
      const n=dishDrop.playing||assisted?0:Math.ceil(dt*72)
      const held=life.product
      const separate=(x:number,z:number)=>{
        if(!audioFixture&&controller?.pending)city.boundMelee?.stride(x,z)
        if(!audioFixture&&crowd.encounters.active.size)crowd.encounters.separate(p,x,z)
        if(!audioFixture)crowd.separateContacts(p,x,z)
        picnic.separate(x,z)
      }
      controller?.frame(separate)
      for(let i=0;i<n;i++){
        if(phys.bodies?.falls?.player){if(city.passage?.active)city.passage.cancel(true);p.elapsed+=dt/n;continue}
        if(fleet.step(dt/n)||cycles.step(dt/n,input))continue
        if(city.passage?.step(dt/n))continue
        if(cabins.exiting){p.elapsed+=dt/n;continue}
        if(drive.car)drive.step(dt/n,p,input,chase,crowd.selected,traffic.visible,sample)
        else if(pets.step(dt/n,p,input.forward,waterloo.value.minute)){
          chase.yaw+=wrap(p.heading-pets.headingBefore)
          input.jump=false
        }else{
          const {x,z}=p
          recovery.limit()
          const rest=restWorlds.get(life)
          rest?.tick(dt/n)
          if(!rest?.work.player.step(dt/n,input)&&!rest?.player.step(dt/n,input))pets.stepOnFoot(life,dt/n,p,input,chase,phys,walk)
          if(!controller?.pending){
            controls.binding?.sample()
            separate(x,z)
            recovery.step(dt/n,x,z)
          }
        }
      }
      if(drive.car||cycles.mounted)input.jump=false
      if(held&&!life.product&&account.item)city.remove()
      if(steps<3){
        steps+=p.speed*dt
        if(steps>=3)document.body.classList.add('walking')
      }
    }
    if(shift)shift.people=[p,...traffic.cars,...crowd.crossingUsers(transit,p.elapsed,snap?0:dt)]
    if(!audioFixture&&transit.tick(snap?0:dt,p,chase)&&!snap&&sound.engine?.active){
      sound.engine.transit()
    }
    run?.tick(snap?0:dt)
    if(run){
      const dutyInterval=bridge(city)?.begin(0,true)
      junction(city)?.begin(dutyInterval,p.elapsed)
    }
    dutyButton.hidden=!atDesk()
    if(requested&&dutyButton.hidden){
      requested=false
      paintDesk()
    }
    if(shift){
      shift.platform(p)
      site.route13?.(shift,p,life.seat)
    }
    if(p.elapsed>=nextWorld||snap)refresh(snap)
    else grass.advance()
    const local=waterloo.value
    pets.westOpen=site.westOpen=skyView.westOpen()
    sun.target.position.set(Math.round(p.x),Math.round(p.y),Math.round(p.z))
    current=local
    skyView.draw()
    traffic.clock(local.minute/60,local.dayOfWeek)
    cabins.step(traffic,p,city)
    city.passage?.presentExit()
    traffic.playerCar=drive.car
    junction(city)?.contact(cycles.mounted)
    if(!audioFixture)traffic.tick(snap?0:dt,p,transit,[...crowd.selected,...homes.walkers,...crowd.encounters.active.values()])
    const prior=city.state.data.custody
    city.reviewTick(snap?0:dt)
    if(response.active?.state==='custody'&&!detained())response.change(response.active,'closed')
    response.tick(snap?0:dt,p,traffic,transit)
    if(controls.activity?.read().restraint!==(detained()?'detained':'free')){
      controls.activity?.sync('custody',{restraint:detained()?'detained':'free'})
      if(detained()){
        cabins.cancel(city)
        cycles.cancel()
        city.satchels.move=undefined
        release()
      }
    }
    if(!prior&&detained()){
      city.close()
      life.product=undefined
      life.portions=life.hotLines=0
    }
    fleet.draw()
    fleet.collide()
    motors.weather(gfx.air.twilight.value,gfx.air.wetness.value,gfx.air.toSun.value,drive.moving,drive.road?.wetness)
    // The solver commits traffic, passengers and the chase target together.
    const presentCars=()=>{
      const opening=cabins.showDoor(motors,p.elapsed,city.passage?.door)
      const moving=opening?traffic.visible.filter(d=>d!==opening):traffic.visible
      const playerCar=drive.moving&&!cabins.exiting&&!city.passage?.door?drive.moving:undefined
      motors.drive(playerCar?[playerCar,...moving]:moving,p.x,p.z,p.elapsed,
        playerCar?[playerCar,...traffic.cars]:traffic.cars)
    }
    const solving=!!phys.bodies?.cars&&!snap&&dt>0&&!audioFixture
    if(!solving)presentCars()
    advanceWind(gfx,p.elapsed)
    site.tick(snap?0:dt,p)
    if(!life.seat)rooms.scan(p,snap)
    const room=rooms.active
    if(room?.l.b.id===renison&&room.level===1){
      if(dishDrop.root.parent!==room.group)room.group.add(dishDrop.root)
    }else{
      if(dishDrop.playing)release()
      dishDrop.root.removeFromParent()
    }
    if(!city.state.data.item)life.emptyMeal()
    repairs.tick(snap||run?0:dt)
    door?.prepare(snap?0:dt,chase.yaw)
    rooms.animate(snap?0:dt,p)
    if(!controller?.pending)sound.tick(p,ground,rooms.active,chase.yaw,snap,sample)
    sound.listener(p,rooms.active,local.rain,sample)
    sound.engine?.train(p,chase.yaw,transit,snap)
    if(!sound.engine)sound.roadAdapter?.sample(traffic)
    sound.engine?.road(p,chase.yaw,traffic,!!rooms.active,snap,drive.car&&{car:drive.car,speed:drive.speed})
    terrain.group.visible=!(rooms.active&&!rooms.active.ground&&!rooms.active.joined&&rooms.active.level<2)
    arch.upstairs(rooms.active?.l,rooms.active?.level)
    gfx.inside.value+=(+(!!rooms.active)-gfx.inside.value)*(snap?1:1-Math.exp(-dt*5))
    dome.intensity=(atmosphere.lighting?1:dome.intensity)+gfx.inside.value*.66
    if(snap&&!life.seat&&!p.swimming&&!p.mantle&&!p.support)p.y=phys.height(p.x,p.z)
    gfx.time.value=p.elapsed
    silver?.userData.swim(p.x,p.z,p.heading,p.swimming?.25+.75*p.moving+.48*p.dive:0,p.swimPhase)
    arch.doors(p,snap?1:dt,l=>{
      const room=rooms.live.get(l)
      return !!room?.group.visible&&(room.ground||!!room.layers)
    },l=>l.b.id!==repairShop?undefined:repairs.job?.phase==='fire'?true:repairs.locked?false:undefined)
    const engaged=!drive.car&&!life.seat&&!rooms.active&&[...crowd.encounters.active.values()].some(f=>Math.hypot(f.x-p.x,f.z-p.z)<3.6)
    chase.encounter+=(+engaged-chase.encounter)*(snap?1:1-Math.exp(-dt*7))
    // Ease around the backpack while both people reach for the order.
    if(city.exchange&&city.exchange.kind!=='message'){
      const angle=wrap(chase.yaw-p.heading)
      if(Math.abs(angle)<.94)chase.yaw+=((angle<0?-.94:.94)-angle)*(1-Math.exp(-dt*5))
    }
    const transfer=city.satchels.move
    const receiver=transfer?.returned&&crowd.selected.find(r=>r.id===transfer.id)
    const passing=city.devices.handoff??(receiver?{
      start:transfer.start,reverseAt:transfer.reverseAt,x:receiver.x,z:receiver.z
    }:undefined)
    const ridingBike=cycles.active===0&&!snap&&dt>0
    const immediateView=!ridingBike&&!controller?.pending&&(!solving||!drive.car)
    // A level placement can move the feet a whole storey before the rig.
    // Resolve a standing snap after posing, once, against the new head.
    const placedView=immediateView&&snap&&!life.seat&&life.reading?.opened===undefined&&!passing&&!!chase.safety.resolver
    if(immediateView&&!placedView)chase.tick(dt,p,phys,snap,!!life.seat,passing)
    avatar.ambient.value=gfx.inside.value+(1-gfx.inside.value)*gfx.air.person(p.x,p.z)
    cycles.resetPose()
    // A door reach owns the contact pose before the hinge decision.
    // Ordinary gait instead consumes this frame's solved motion below.
    // Satchel contact and reversal need the posed wrist before a buffered
    // punch. Reposing after the solver also erases the free-arm carry.
    // Present and withdraw the order after gait, so both wrists stay in contact.
    const poseAfterSolve=controller?.pending&&!door?.reaching&&!transfer&&!city.presentingOrder&&crowd.encounters.carrying===undefined
    if(!poseAfterSolve)life.pose(p,avatar,phys,chase)
    if(placedView)chase.tick(dt,p,phys,true,false)
    fleet.handoff()
    drawResponse(p)
    homeLife.update(p,local,(id,open)=>{
      const admit=admissions.get(city)
      const allowed=admit?admit(id,open):open
      const used=restWorlds.get(life)?.work.kitchenUse(allowed)??allowed
      if(allowed&&!used)admit?.(id,false)
      return used
    })
    homes.update(local,snap?0:dt,waterloo.choice.minute!==undefined)
    crowd.reserved=homes.count
    yardLife.update(p,local,homes.held,sample,admissions.get(city))
    learning.tick()
    study.update(rooms.active)
    picnic.update()
    city.before(snap?0:dt)
    trail.protect(snap?0:dt,p.elapsed)
    if(!audioFixture)crowd.tick(p,rooms,camera,snap,local.minute/60)
    const path=sample?.('trail',roomPoint(p,rooms.active))
    trail.tick(dt,snap,p,path?{...local,...path}:local,camera,!rooms.active&&!(path?path.snowDepthM:gfx.air.snowpack.value)&&!(path?path.wetness:gfx.air.wetness.value))
    if(!solving)cabins.update(traffic,p,city,avatar,mobile)
    city.tick(snap?0:dt,avatar)
    if(transfer&&!city.out)avatar.feet.refit(avatar)
    recovery.restore(rooms.active?.activity)
    if(fleet.moving||cabins.pulling?.phase==='enter')avatar.group.visible=false
    // Register parked cycles for collision before the walk. Pose
    // the hand and check the menu after the controller places the player.
    const cyclesAfterStep=!!controller?.pending&&!ridingBike
    if(!ridingBike)cycles.draw(cyclesAfterStep)
    pets.open=local.minute>=360&&local.minute<1380
    pets.draw(p)
    if(snap||Math.abs(lastYaw-chase.yaw)>.08||p.elapsed>lastLook+.23||dirty){
      woods.update(p.x,p.z,camera);lastYaw=chase.yaw;lastLook=p.elapsed
    }
    if(run){avatar.group.visible=false;run.camera(camera)}
    if(dishDrop.playing&&room){
      dishDrop.tick(dt)
      if(!dishDrop.playing)avatar.group.visible=true
      else{
        avatar.group.visible=false
        dressStudent(guest.model,p)
        tryFrames(guest.model,guest.bones.Head,p)
        const blend=T.MathUtils.smoothstep(Math.min(dishDrop.elapsed,4-dishDrop.elapsed),0,.42)
        const [x,z]=room.world(-17.97,camera.aspect<.8?16.25:15.26),[u,v]=room.world(-17.45,13.43)
        const eye=new T.Vector3(x,room.y+1.83,z)
        camera.position.lerp(eye,blend)
        const view=new T.Matrix4().lookAt(eye,new T.Vector3(u,room.y+1.11,v),camera.up)
        camera.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(view),blend)
      }
    }
    woods.reveal(avatar.bones.Head,avatar.group.visible&&avatar.model.visible?1-chase.inside:0)
    gfx.sky.position.copy(camera.position)
    atmosphere.view(renderer,camera,snap)
    if(snap)sound.pose(p,camera,true)
    if(snap)controls.binding?.update()
    residentWorlds.get(crowd)?.sync?.()
    const oldX=p.x,oldZ=p.z
    // An interaction (including voluntary rest) can commit a clock skip
    // after the lighting sample. Give every host owner the reached instant.
    if(!snap&&dt>0)host.update({dt,elapsed:p.elapsed,local:waterloo.value})
    if(ridingBike){
      // Publish the stopped/moving revision before presenting the exit edge.
      controls.reconcile?.()
      cycles.draw()
      chase.tick(dt,p,phys,false,false)
      gfx.sky.position.copy(camera.position)
    }
    if(controller?.pending){
      recovery.step(dt,oldX,oldZ)
      sound.tick(p,ground,rooms.active,chase.yaw,snap,sample)
      const pose=controller.presentation()
      // An open book eases the lens from the chase view to the pages.
      // Resolve that starting view before posing the reader.
      const reading=life.reading?.opened!==undefined
      if(reading)chase.tick(dt,pose,phys,false,!!life.seat,passing)
      if(poseAfterSolve&&!phys.bodies?.falls?.player){
        if(pose!==p)pose.land=Math.max(pose.land,city.boundMelee?.plant()??0)
        life.pose(pose,avatar,phys,chase)
      }
      if(!reading)chase.tick(dt,pose,phys,false,!!life.seat,passing)
      gfx.sky.position.copy(camera.position)
    }
    if(cyclesAfterStep)cycles.present()
    if(solving){
      presentCars()
      cabins.update(traffic,p,city,avatar,mobile)
      if(drive.car){
        chase.tick(dt,p,phys)
        gfx.sky.position.copy(camera.position)
      }
    }
    if(snap||!(budget.frame%graphicsDetail().every))presentations.get(city)?.()
    city.passage?.pose(avatar)
    city.melee?.step()
    finishResidents(avatar,p.elapsed)
    restWorlds.get(life)?.player.draw()
    restWorlds.get(life)?.work.player.draw()
    life.bench?.draw();finishBench(avatar)
    pickups.get(city)?.draw()
    finishPose(avatar,p.elapsed)
    deskPose(avatar,life.seat?.point)
    reach?.after()
    tables.get(life)?.draw()
    if(qa)pickupQA.get(city)?.focus()
    controls.arbitration?.present(chase.bearing,host.ready)
    if(snap||dirty||p.elapsed-lastDraw>1/30) {
      let text:Reference|undefined
      const place=placeName(value=>text=value)
      hud.draw(p,chase.yaw,place,rooms.active,!!phys.passage,text)
      document.body.classList.toggle('reading',life.reading?.opened!==undefined)
      lastDraw=p.elapsed
    }
    dirty=false
  }
  function render(progressive=false){
    budget.frame++
    const eye=prepareSky(gfx,materialGraphics.get(gfx)?.camera??camera)
    centreShadow(eye)
    gfx.surfaceStage.prepare?.()
    const court=!rooms.active&&!!mirror&&camera.position.distanceToSquared(mirror.position)<65**2
    const hall=!rooms.active&&!!atrium&&camera.position.distanceToSquared(atrium.position)<(mobile?65:138)**2
    function street(value:boolean){
      if(mirror)mirror.visible=value&&court
      if(atrium)atrium.visible=value&&hall
      transit.group.visible=value
      if(silver)silver.visible=value&&terrain.group.visible
    }
    street(false)
    presentDetail(scene,{arch,woods,terrain,site,grass},renderer)
    const defer=localStreet&&!motors.moved&&!rooms.active&&!travelling&&!hall&&!court&&
      !renderer.xr.isPresenting&&eye===camera&&lens.presentation?.primary!==false&&
      !readsStreet(eye,terrain.group.visible)
    if(!defer)captureStreet(eye,progressive)
    street(true)
    // The recorder can reuse the player's camera for a second observer.
    // Tree selection stays cached, but cutouts belong only to this draw.
    const reveal=woods.sitter.value,mask=gfx.followMask.lens.value
    const strength=reveal.w,scale=mask.w
    if(lens.presentation?.primary===false){reveal.w=0;mask.w=0}
    try{
      const drawView=()=>ambientView(city,scene,lens,eye,local=>{
        localStreet=!!local
        if(defer){
          if(local)deferredStreet=true
          else{
            // The binding can fail or be suspended between two draws.
            motors.moved=true
            street(false)
            try{captureStreet(eye,progressive)}finally{street(true)}
          }
        }
        drawGround(terrain,eye,()=>lens.draw(renderer,scene,eye),ground.surfaces?.full)
      })
      if(lens.presentation?.primary===false)observerDraw(avatar,chase,drawView)
      else drawView()
    }finally{reveal.w=strength;mask.w=scale}
  }
  function captureStreet(eye:T.PerspectiveCamera,progressive:boolean){
    // Rebuild the whole backdrop before a flight or on loss of local
    // lighting. Otherwise compare sky and poses with the last capture.
    if(deferredStreet&&(travelling||!localStreet))motors.moved=true
    motors.staggerReflections=progressive
    motors.reflect(renderer,scene,gfx.air,draw=>{
      prepareReflection(city,scene,lens)
      masks.capture(eye,draw,!(travelling&&deferredStreet))
    },graphicsDetail().mirrored?reflections:undefined,gfx.finishes)
    deferredStreet=false
  }
  function prepareUniforms(){
    // Three defers link checks and uniform discovery until the first draw.
    // Finish those queries on arrival, before a turn can block on the GPU.
    for(const program of renderer.info.programs??[])program.getUniforms()
  }
  async function go(x:number,z:number,yaw:number,pitch=.18,pin=false,token?:string){
    const a=controls.activity
    if(city.passage?.active||![x,z,yaw,pitch].every(Number.isFinite))return false
    if(!a||a.read().action?.kind==='travel'&&a.read().action?.token!==token)return false
    const valid=()=>a===controls.activity&&(!token||a.read().action?.token===token)
    if(life.product&&city.state.property&&!city.state.property.canStowFood())return false
    if(pin&&!await session.preview({x,z},()=>landing(phys,x,z)?.offset===0))return false
    if(!valid())return false
    const pet=pets.s.phase==='pending'||pets.s.phase==='finishing'||pets.s.release
    if(pet){
      const q=pets.at(pets.s.t)
      x=q.hx;z=q.hz;yaw=q.a
    }
    await session.move({x,z})
    if(!valid())return false
    await terrain.loadStart(x,z,410)
    if(!valid())return false
    // Validate the unloaded-room destination against the newly published
    // pages before consuming the activity ticket or giving up the origin.
    const movement=controllers.get(p)
    const validate=(token||!qa)&&movement
    const arrival=validate&&!city.passage?.rejectArrival()?movement.arrivalY(x,z):undefined
    async function restoreOrigin(){
      await session.move(p,'restore')
      if(valid())await terrain.loadStart(p.x,p.z,410)
      return false
    }
    if(validate&&arrival===undefined)return restoreOrigin()
    if(a!==controls.activity||token&&!a.commit(token,{world:!pin||landing(phys,x,z)?.offset===0}))return valid()?restoreOrigin():false
    if(cycles.mounted&&!cycles.releaseForTravel())return restoreOrigin()
    if(city.message==='Travel unavailable. Try again.')city.until=0
    if(city.state.data.picnic)city.state.data.picnic.train=-1
    if(response.active?.state==='follow')response.change(response.active,'search')
    cabins.cancel(city)
    pets.leave()
    city.close()
    city.passage?.releaseForTravel()
    if(drive.car)city.leave(true)
    release()
    if(life.product&&city.state.property&&!city.state.property.equip(false))return restoreOrigin()
    life.reset()
    rooms.reset()
    controls.clear()
    city.melee?.travel()
    resetTravel(avatar)
    ground.surfaces?.commitContact(p,null,p.elapsed)
    p.teleport(x,arrival??phys.height(x,z),z,yaw)
    const support=ground.surfaces?.contactAt(x,z,p.y)
    if(support&&Math.abs(support.y-p.y)<.001)ground.surfaces?.commitContact(p,support,p.elapsed)
    chase.place(yaw,pitch)
    steps=0;document.body.classList.remove('walking')
    update(0,true)
    if(!document.body.classList.contains('flying')){
      lens.exposure?.cut()
      render()
      if(!document.body.classList.contains('ready')){
        // A courtyard turn can reveal a second mirror or the first moving
        // door before its material has been linked for the scene target.
        const previous=renderer.getRenderTarget()
        renderer.setRenderTarget(lens.screen)
        try{
          if(mirror)renderer.compile(mirror,camera,scene)
          if(atrium)renderer.compile(atrium,camera,scene)
          const pane=new T.Mesh(avatar.footShade.geometry,arch.doorGlass)
          renderer.compile(pane,camera,scene)
          prepareUniforms()
        }finally{renderer.setRenderTarget(previous)}
      }
    }
    return true
  }

  let journey:string|undefined
  hud.preview=([x,z],query)=>session.preview({x,z},query)
  hud.mark=(x,z)=>{
    const point=landing(phys,x,z)
    if(!point)return
    let text:Reference|undefined
    const label=districts.title(point.x,point.z,undefined,value=>text=value)||'Waterloo'
    return {...point,label,text,yaw:chase.yaw,pitch:.16}
  }
  async function travel(i:number,q:Destination=places[i]) {
    if(detained()||travelling||!q)return
    controls.reconcile?.()
    if(homes.carrying||homes.busy){toggle();city.notify(words('main.notice.set-the-books-down-before-fast-travel'));return}
    const a=controls.activity
    if(!a)return
    const initial=!document.body.classList.contains('ready')
    if(!initial&&leadBlocksTravel(pets.s)){
      if(paused)toggle()
      city.notify(words('main.notice.return-lead-before-travel'))
      return
    }
    const kind=a.read().hands?.kind
    const token=initial?undefined:a.begin('travel',{owner:'map',target:q.x+'/'+q.z,keep:kind==='satchel'||kind==='prop'?'keep':kind==='food'?'stow':undefined})
    if(!initial&&!token){
      if(paused)toggle()
      city.notify(words(a.read().status.moving?'main.notice.travel-while-moving':'main.notice.travel-unavailable-try-again'))
      return
    }
    if(token&&life.product&&city.state.property&&!city.state.property.canStowFood()){
      a.cancel(token,'refused')
      if(paused)toggle()
      city.notify(words('main.notice.stow-food-before-travel'))
      return
    }
    journey=token
    const flight=new AbortController()
    // Turn back when the network is gone for this long, and keep the player
    // where they were. The first arrival has nowhere to turn back to.
    let arrived=false
    const unwatch=initial?undefined:watchLink(10000,down=>{if(down&&!arrived)flight.abort(new Unreachable('Travel'))})
    const current=()=>a===controls.activity&&journey===token&&(!token||a.read().action?.token===token)
    const unsubscribe=a.subscribe(({current})=>{
      if(token&&journey===token&&current.action?.token!==token){
        journey=undefined
        flight.abort()
        travelling=false
        chase.place(chase.yaw,chase.pitch)
        skyView.draw()
      }
    })
    closeWeather()
    release()
    travelling=true
    lens.exposure?.preview(false)
    if(paused)hud.mapEvent?.('travel')
    sound.travel(true,q)
    controls.clear()
    try{
      const arrive=async()=>{if(a!==controls.activity||token&&a.read().action?.token!==token)return
        arrived=await go(q.x,q.z,q.yaw,q.pitch,i===-1,token)}
      if(document.body.classList.contains('ready')&&!reduced()&&!direct){
        // The aerial pass draws other camera angles without calling render.
        if(deferredStreet)render()
        const destination=session.world.prepare(q,'flight')
        const loaded=destination.staged.then(()=>({ok:true as const}),error=>({ok:false as const,error}))
        const start={x:p.x,y:p.y,z:p.z,yaw:chase.yaw}
        let aerial:Aerial|undefined,releaseImages:(()=>void)|undefined
        let exposure:ReturnType<NonNullable<Lens['exposure']>['travel']>
        try{
          ground.flight=flight.signal
          aerial=await Aerial.stream(camera,start,q,!!rooms.active,ground,mobile,session.aerial.bind(session),!!atmosphere.lighting,view=>{
            const sample=atmosphere.lighting?.flight()
            if(!sample||!exposure||!aerialSky(gfx))return
            // Link the overview's lit materials during a pause in the climb.
            // The sky pass replaces fog and uses a linear offscreen target.
            const {scene}=view,target=renderer.getRenderTarget()
            try{
              renderer.setRenderTarget(lens.screen)
              drawNight(city,scene,sample.twilight,()=>{
                prepareReflection(city,scene,lens)
                linkFlight(gfx)?.(scene,camera)
                prepareUniforms()
              })
            }finally{renderer.setRenderTarget(target)}
          })
          flight.signal.throwIfAborted()
          releaseImages=session.prepareLanding(q,flight.signal)
          exposure=lens.enabled?lens.exposure?.travel(camera,flight.signal):undefined
          await aerial.fly(renderer,camera,start,q,gfx.air.twilight.value,!!rooms.active,
            ()=>{
              gfx.sky.position.copy(camera.position)
              if(atmosphere.drops.visible&&camera.position.y<160)atmosphere.view(renderer,camera)
              // Keep the edge of the on-foot shadow map outside the flight view.
              const light=sun.shadow.camera,centre=sun.target.position
              const radius=Math.max(extent,camera.position.distanceTo(centre)*Math.hypot(camera.aspect,1)*.72)
              const bias=sun.shadow.normalBias
              const setRadius=(r:number)=>{
                Object.assign(light,{left:-r,right:r,top:r,bottom:-r})
                light.updateProjectionMatrix()
              }
              setRadius(radius)
              sun.shadow.normalBias=bias*Math.sqrt(radius/extent)
              try{
                presentDetail(scene,{arch,woods,terrain,site,grass},renderer)
                drawNight(city,scene,atmosphere.lighting?.flight()?.twilight,()=>
                  ambientView(city,scene,lens,camera,()=>drawGround(terrain,camera,()=>lens.draw(renderer,scene,camera),ground.surfaces?.full),atmosphere.lighting?.flight()))
              }
              finally{setRadius(extent);sun.shadow.normalBias=bias}
            },
            async()=>{
              const load=await loaded
              if(!load.ok)throw load.error
              if(!current()){destination.cancel();return}
              if(i===-1&&!session.withTicket(destination,q,()=>landing(phys,q.x,q.z)?.offset===0)){destination.cancel();return}
              await session.arrive(destination,q)
              await arrive()
              // Upload the landing meshes and textures before the first zoom.
              // Keep the overhead frame on screen while the ground view warms.
              if(arrived){
                update(0,true)
                prepareSky(gfx,camera)
                // Discover the new weather receivers before warming the landing.
                // A bare glass or door program cannot serve its coated draw.
                gfx.surfaceStage.prepare?.()
                presentDetail(scene,{arch,woods,terrain,site,grass},renderer)
                await lens.warmLanding(renderer,scene,camera,()=>
                  ambientView(city,scene,lens,camera,()=>renderer.render(scene,camera),atmosphere.lighting?.flight()))
                prepareUniforms()
              }
            },radius=>{
              site.railFlight={from:[start.x,start.z],to:[q.x,q.z],radius}
              site.updateCells(start.x,start.z)
            },light=>{
              if(!current())return
              skyView.draw(camera.position)
              prepareSky(gfx,camera,true)
              if(!atmosphere.lighting?.flight())light.position.copy(sun.position).sub(sun.target.position)
              if(aerialSky(gfx))document.body.style.setProperty('--haze',gfx.air.lowSky.value.getStyle())
            },(view,output)=>{
              const draw=aerialSky(gfx)
              const sample=atmosphere.lighting?.flight()
              if(sample){
                drawNight(city,view.scene,sample.twilight,()=>drawFlight(view,sample,()=>{
                  ambientView(city,view.scene,lens,camera,()=>{
                    if(draw)draw(view,sun,dome,lens,renderer,camera,output)
                    else lens.draw(renderer,view.scene,camera,output)
                  },sample)
                }))
                return true
              }
              draw?.(view,sun,dome,lens,renderer,camera,output)
              return !!draw
            },flight.signal,skyQA(gfx)?.record.flight,exposure)
        }finally{
          if(ground.flight===flight.signal)ground.flight=undefined
          releaseImages?.()
          exposure?.finish(arrived)
          destination.cancel();aerial?.dispose();if(current()||!journey)skyView.draw()
        }
      }else{
        let stop!:(e:unknown)=>void
        const stopped=new Promise<never>((_,reject)=>{stop=reject})
        flight.signal.addEventListener('abort',()=>stop(flight.signal.reason),{once:true})
        await Promise.race([arrive(),stopped])
      }
      if(!current())return
      if(!arrived){
        bridge(city)?.cancel()
        hud.clearPin()
        el('conditions').hidden=true
        el('pinTravel').hidden=false
        el('depart').hidden=true
        hud.rejectPin()
        hud.mapEvent?.('failed')
        chase.place(chase.yaw,chase.pitch)
        update(0,true)
        render()
        return
      }
      controls.activity?.sync('map',{focus:null})
      bridge(city)?.resume()
      paused=false;sound.pause(false);hud.resume()
    }catch(e){
      if(initial)throw e
      if(current()){
        bridge(city)?.cancel()
        city.notify(words('main.notice.travel-unavailable-try-again'))
        // The flight borrowed the chase camera. Recompute its ground pose
        // before presenting the recovery frame, even while the map is paused.
        chase.place(chase.yaw,chase.pitch)
        update(0,true)
        render()
      }
    }finally{
      unsubscribe();unwatch?.()
      if(journey===token){
        journey=undefined
        if(token)a.finish(token)
        travelling=false
      }
      if(!journey&&paused&&el('overlay').inert)hud.mapEvent?.('cancel')
      if(!journey)sound.travel(false)
      // A cancelled approach may already have published the destination
      // pages while waiting for its landing meshes. Reacquire the player's
      // neighbourhood before rebuilding fixtures for the first street draw.
      if(flight.signal.aborted&&!journey){
        try{
          await session.move(p,'restore')
          if(!journey)await terrain.loadStart(p.x,p.z,410)
        }catch(error){
          if(!journey&&!(error instanceof DOMException&&error.name==='AbortError'))console.warn('Travel recovery',error)
        }
        if(!journey){
          update(0,true)
          // The snap restores the chase camera. Selecting openings from
          // that eye can synchronously load a room that was hidden above.
          camera.updateMatrixWorld()
          presentDetail(scene,{arch,woods,terrain,site,grass},renderer)
          presentations.get(city)?.()
          render()
        }
      }
      if(!journey&&site.railFlight){
        site.railFlight=undefined
        site.updateCells(p.x,p.z)
      }
    }
  }
  try{
    const [,modelsAt,lampsAt]=await Promise.all([initial,installTerminalModels(scene,site.stopFaces,site.coachGroup),installLamps(scene,gfx.walls,site.lamps),site.parking.load(),site.furniture.load().then(model=>site.southTables.adopt(model)),site.waste.load(),site.edgeStones.load(),site.patioPosts.load(),site.couttsSteps.load(),site.artsSteps.load(),site.surrounds.load(),site.cage.load(),host.start().then(async()=>{
      if(qa&&new URLSearchParams(location.search).has('legacyCheckouts'))return
      try{await checkoutCase.start(rooms)}catch(error){console.warn('Using authored registers',error)}
    })])
    terminalModels=(x,z)=>{modelsAt(x,z);lampsAt(x,z)}
    if(pets.restoreGroceries())pets.save()
    bridge(city)?.ready()
    progress('shell.boot.opening')
    if(!run)response.restore()
    if(detained()&&!run){
      const {x,z}=account.custody!.pose
      await go(x,z,1.25)
    }
    else if(run||location.hash==='#platform5'){
      if(run)document.body.classList.add('duty')
      await go(162.86,-488.18,0)
    }
    else if(homes.carrying)await go(homes.s.position.x,homes.s.position.z,0)
    else if(shift&&scenario!==null)await go(53.933,-376.45,2.18)
    else await travel(0)
  }catch(error){
    host.rollback()
    throw error
  }
  let last=performance.now()
  if(qa)Object.assign(window,{walk:{
    get quality(){return budget.level},
    checkoutCase,
    get mantleTest(){return mantleTests.get(p)},
    get jumpTest(){return jumpTests.get(p)},
    get gaitTest(){return gaitTests.get(p)},
    get rideTest(){return rideTests.get(p)},
    get controllerTest(){return controllerTests.get(p)},
    get doorQA(){return doorWorlds.get(phys)?.qa?.attach({update,render,renderer})},
    get passageLab(){return city.passage?.lab},
    get vehicleAudioLab(){return vehicleAudioLabs.get(city)},
    get grtQA(){return timetableLabs.get(city)},
    get grtLab(){return grtLabs.get(city)},
    get vehicleLab(){return vehicleLabs.get(city)},
    get catalogueLab(){return catalogueLabs.get(city)},
    get bodyLab(){return bodyLabs.get(phys)},
    get handling(){return handlingLabs.get(phys)},
    get animalRigQA(){return animalLabs.get(phys)},
    get impactLab(){return impactLabs.get(phys)},
    get sportLab(){return sportLabs.get(phys)},
    get breakageLab(){return breakageLabs.get(phys)?.attach(render,renderer)},
    get characterCourt(){return courts.get(avatar)},
    get ui(){return hud.ui},
    get gossipQA(){
      const api=gossipWorlds.get(city)
      return api&&{...api,action,capture:render,restart:async()=>{host.stop();await host.start()}}
    },
    get animals(){return behaviourLabs.get(city)?.api},
    get perception(){return perceptionWorlds.get(city)},
    get datingQA(){
      const qa=city.dating?.qa
      const resident=residentQA(city,camera,render,()=>{freeze=true},async()=>{host.stop();await host.start()})
      return qa&&{...qa,pin:resident?.pin,renderPair:resident?.renderPair,reload:()=>location.reload()}
    },
    get messagingQA(){
      const qa=city.devices.conversations?.qa
      const resident=residentQA(city,camera,render,()=>{freeze=true},async()=>{host.stop();await host.start()})
      return qa&&{...qa,pin:resident?.pin,renderPair:resident?.renderPair,reload:()=>location.reload()}
    },
    get phoneQA(){
      const api=city.numbers as typeof city.numbers&{fixture:typeof import('./things/phone-network-and-numbers/fixture.ts').fixture}
      if(!api)return
      const residents=residentQA(city,camera,render,()=>{freeze=true},async()=>{host.stop();await host.start()})
      return {...api,reset:api.fixture,seed:api.fixture,pin:residents?.pin,renderPair:residents?.renderPair,restart:residents?.restart,flush:host.flush}
    },
    get homeLightsQA(){return homeLightLabs.get(life)},
    get utilitiesQA(){return utilityLabs.get(life)},
    get homeDesksQA(){return deskLabs.get(life)},
    get officeFurnitureQA(){return officeLabs.get(avatar)},
    get furnitureQA(){return restLabs.get(life)},
    get tabletopQA(){return tableLabs.get(life)?.attach({update,render})},
    get plumbingQA(){return plumbingLabs.get(life)},
    get softSeatingQA(){return seatingLabs.get(life)},
    get smartQA(){return smartCourts.get(city)},
    get residents(){return residentQA(city,camera,render,()=>{freeze=true},async()=>{host.stop();await host.start()})},
    get traits(){return traitsQA(city,camera,render)},
    get moods(){return moodsQA(city,camera,render)},
    get voiceQA(){return voiceQA(city,async x=>{
      await go(x,-688.55,-.32,.17)
      chase.distance=2.7;chase.place(-.32,.17);update(0,true);render()
    },residentQA(city,camera,render,()=>{freeze=true},async()=>{host.stop();await host.start()}))},
    get environmentQA(){return environmentQA(city)},
    get morningQA(){return morningQA(city)},
    get surfaceWeatherQA(){return surfaceWeatherQA(city)},
    get iceQA(){return iceQA(city)},
    get weatherQA(){return weatherQA(city)},
    get phenologyQA(){return phenologyQA(city)},
    get snowQA(){return coverQA(city,snowQA(city))},
    get snowCoverQA(){return coverQA(city)},
    get windQA(){return windQA(city)},
    get treeQA(){return treeQA(city)},
    get rainQA(){return rainQA(city)},
    get comfortQA(){return comfortQA(city)},
    get relationshipProbe(){
      const api=socialProbes.get(city)
      return api&&{...api,pin:()=>{freeze=true},renderPair:residentQA(city,camera,render,()=>{freeze=true},async()=>{host.stop();await host.start()})?.renderPair,reload:()=>location.reload()}
    },
    get bicycleQA(){return bicycleProbes.get(cycles)},
    get groundQA(){return groundQA.get(ground)},
    get terrainQA(){return terrainQA.get(ground)},
    get groundFeel(){return groundFeelQA(city)},
    get grassQA(){return grassQA(city)},
    get moonQA(){return moonQA.get(gfx)},
    get skyQA(){return skyQA(gfx)},
    get fogQA(){return fogQA(gfx)},
    get plateQA(){return plateProbes.get(rooms)},
    get materialQA(){return materialGraphics.get(gfx)?.qa},
    get pickupQA(){return pickupQA.get(city)},
    get gripQA(){return gripQA(city,render)},
    get meleeQA(){return city.melee?.qa},
    get classifiedsQA(){return classifiedsQA.get(city)},
    get mailQA(){return mailQA.get(city)},
    get inventoryQA(){return inventoryQA(city,render)},
    get clockQA(){return clockQA(city)},
    get resultsQA(){return resultsProbes.get(city)},
    get timetableQA(){return timetableQA(city,camera,render)},
    get ephemerisQA(){return ephemerisQA(city)},
    get reachQA(){return reachLabs.get(p)},
    get arbitrationQA(){return host.ready?controls.arbitration?.qa:undefined},
    get activityTest(){return host.ready?test?.api:undefined},
    things:{get ready(){return host.ready},trace:()=>structuredClone(events),flush:host.flush,
      stop:host.stop,restart:host.start,dutyDelta},
    study,trail,run,response,fleet,cabins,cycles,homes,yardLife,pets,grass,city,waterloo,atmosphere,go,travel,life,action,sound,p,phys,plan,rooms,lift,avatar,chase,scene,gfx,sun,dome,arch,site,woods,terrain,transit,traffic,motors,crowd,renderer,controls,hud,lens,update,render,
    ...(recording?{advance:()=>{if(!paused&&!travelling&&!lift.visible)update(1/60)}}:{}),
    get mixQA(){return mixQA.get(sound)},
    get settingsQA(){return settingsQA(city)},
    set graphics(value:string){if(isQuality(value))displays.get(city)?.setQuality(value)},
    detail:(key:DetailKey,value:string)=>displays.get(city)?.setDetail(key,value),
    audioQA:audioQA(sound,p,()=>rooms.active,()=>chase.yaw,go,update,render,v=>audioFixture=v,async()=>{sound.enable(false);host.stop();await host.start()}),
    get cityServices(){return cityServicesQA.get(city)},
    get groupQA(){return groupQA.get(crowd)},
    get navigation(){return navigationQA.get(crowd)},
    get junctionQA(){return junction(city)?.qa},
    streaming:areaControls(session),
    freeze:(value=true)=>freeze=value,
    step:(dt:number)=>{update(dt);render()},
    info:()=>({x:p.x,y:p.y,z:p.z,arm:chase.arm,yaw:chase.yaw,pitch:chase.pitch,inside:phys.current?.b.name,blocked:phys.blocked(p.x,p.y+.2,p.z),wet:phys.wet(p.x,p.z),ms:Math.round(avg),...renderer.info.render,...renderer.info.memory})
  }})
  const timer=drawTimer(renderer.getContext())
  const previousEye=new T.Vector3(),previousLook=new T.Quaternion()
  function frame(now:number){
    if(!pace.ready(now)){requestAnimationFrame(frame);return}
    const delta=now-last;last=now
    if(!document.hidden)waterloo.tick()
    if(!paused&&!travelling&&!lift.visible&&!freeze&&!document.hidden&&(!away||document.hasFocus())){
      if(delta>1&&delta<300)avg+=.05*(delta-avg)
      const turn=1-Math.abs(camera.quaternion.dot(previousLook))
      const moving=camera.position.distanceToSquared(previousEye)>.0001||turn>1e-6
      previousEye.copy(camera.position);previousLook.copy(camera.quaternion)
      if(adaptive&&budget.sample(pace.cost(delta),moving,timer?.ms,turn>1e-5))sizeTargets()
      update(clamp(delta*.001,.001,graphicsDetail().longest))
      const shadow=sun.shadow,auto=shadow.autoUpdate
      const endTiming=adaptive?timer?.begin(now,budget.level>=2||budget.level===1&&!moving):undefined
      if(!budget.refreshShadow(now,!!shadow.map))shadow.autoUpdate=false
      try{render(adaptive||budget.floor>0)}finally{shadow.autoUpdate=auto;endTiming?.()}
    }else budget.reset()
    requestAnimationFrame(frame)
  }
  document.body.classList.add('ready')
  if(!recording)requestAnimationFrame(frame)
}
start().catch(fail)

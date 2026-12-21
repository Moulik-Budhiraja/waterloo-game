import {kit,piece,eye,box,sides} from './kit.mjs'
import {axes,rail,coil,height as H,section as P,run,tangent,slat} from '../../../src/things/exterior-door-family/tracks.ts'
const housing='https://www.regionofwaterloo.ca/media/eh4apibh/wrh-affordable-housing-design-guidelines.pdf#page=15'
const garage='https://www.garaga.com/ca/information/steps-change-door/step-3-installation'
const rolling='https://www.overheaddoor.com/commercial/commercial-details/rolling-steel-service-doors-610'
const W=2.7432
const build=(name,parts,sockets=[],ref=housing,paths)=>kit(name,parts,sockets,['stock'],ref,paths)
const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const roller=(s,k,y=0)=>box('axle-'+k,s*(W/2+.027),y,0,.066,.036,.036)
build('section',[
  piece('skin','panel',17.5,box('pressed',0,P/2,0,W,P-.004,.04445)),
  piece('joint','nickel',.5,...sides(roller),...[-1,0,1].map(i=>box('axle-pin-'+(i+1),i*1.18,0,-.022,.105,.019,.019))),
  piece('weather','seal',0,box('lip',0,.002,0,W,.012,.025)),
  piece('cap','nickel',0,...sides((s,k)=>roller(s,k,P))),
  piece('rubber','seal',0,box('shoe',0,.011,0,W,.022,.055))
],[],garage)
build('curtain',[
  piece('slat','aluminium',3,box('flute',0,slat/2,0,W,slat-.003,.012)),
  piece('seam','seal',0,box('axle-seam',0,.001,0,W,.006,.006)),
  piece('weight','enamel',0,box('bottom',0,.022,0,W,.044,.028)),
  piece('rubber','seal',0,box('shoe',0,.005,0,W,.010,.032))
],[],rolling)
const top=path(28,t=>axes(false,t)[4])
const lower=path(12,t=>rail(tangent+(run-tangent)*t))
build('rails',[
  piece('guide','nickel',0,box('channel',0,tangent/2,0,.044,tangent,.056),
    box('bend',0,tangent+.15,-.15,.044,.356,.356),
    box('overhead',0,H+.20,-1.41,.044,.056,2.22)),
  piece('rocker','enamel',0,box('upper',0,H+.112,-1.2168,.018,.254,2.46)),
  piece('drive','enamel',0,box('bead-motor',0,H+.315,-2.428,.40,.16,.29),
    ...sides((s,k)=>box('mount-'+k,s*.135,H+.421,-2.428,.03,.07,.045))),
  piece('chain','seal',0,box('rail',0,H+.341,-1.20,.038,.026,2.4)),
  piece('carriage','nickel',0,box('shoe',0,0,0,.10,.058,.12)),
  piece('link','nickel',0,box('strut',0,0,0,.026,1,.026))
],[],garage,{lower,top})
build('drum',[
  piece('guide','nickel',0,box('channel',0,H/2,0,.07,H,.056)),
  piece('hood','enamel',0,box('canopy',0,H+.24,-.17,W+.14,.48,.48)),
  piece('core','nickel',0,box('axle-core',0,H+.22,-.17,W+.154,.24,.24)),
  piece('drive','seal',0,box('axle-drive',W/2+.16,H+.22,-.17,.17,.19,.19))
],[],rolling,{coil:path(112,t=>coil(H+.22+2.63*t))})
build('switches',[
  piece('switch','enamel',0,box('bead-plate',0,1.20,-.083,.115,.14,.026),box('pad',0,1.20,-.104,.08,.08,.016)),
  piece('key','nickel',0,box('plate',0,1.20,.083,.08,.08,.026),box('rose-key',0,1.20,.104,.032,.032,.016)),
  piece('release','red',0,box('plate',0,1.75,-.089,.086,.105,.038),box('handle',0,1.75,-.128,.046,.044,.040)),
  piece('receiver','seal',0,box('case',0,2.04,-.095,.095,.15,.05)),
  piece('beam','seal',0,box('eye',0,.15,-.162,.068,.068,.066)),
  piece('grip','enamel',0,box('pull',0,0,-.034,.184,.035,.068))
],[eye('press-in','switch',0,1.20,-.113),eye('key-out','key',0,1.20,.113),eye('release-in','release',0,1.75,-.149),
  eye('lift-in','grip',0,0,-.069)],garage)
build('lights-row',[
  piece('frame','panel',8.5,...sides((s,k)=>box('rail-'+k,0,P/2+s*(P+.22)/4,0,W,(P-.22)/2-.002,.04445)),
    ...[0,1,2,3,4].map(i=>{
      const w=W/4-.40,end=i===0||i===4
      return box('web-'+i,(i-2)*(W/4-(end?w/8:0)),P/2,0,end?w/2:w,.22,.04445)
    })),
  ...[0,1,2,3].map(i=>piece('pane-'+i,'glass',2.25,box('light',(i-1.5)*W/4,P/2,0,.4,.22,.006)))
],[],garage)
build('service',[
  piece('skin','enamel',45.75,box('fold',0,1.075,0,.994,2.132,.045)),
  piece('kick','nickel',.50,...sides((s,k)=>box('plate-'+k,0,.14,s*.0235,.97,.25,.002))),
  piece('lever','nickel',.25,box('rose-out',.432,.99,.029,.060,.06,.013),
    box('cylinder-out',.432,.99,.052,.022,.022,.045),box('handle',.382,.99,.074,.12,.022,.017)),
  piece('bolt','nickel',.25,box('rose-key',.432,1.14,.031,.043,.043,.017),box('slot',.432,1.14,.04,.004,.015,.001)),
  piece('vision','enamel',21.75,box('bottom',0,.6045,0,.994,1.191,.045),box('top',0,1.9705,0,.994,.341,.045),
    ...sides((s,k)=>box('side-'+k,s*.2985,1.50,0,.397,.6,.045))),
  piece('pane','glass',24,box('wired',0,1.5,0,.20,.60,.006))
],[eye('grip-out','lever',.382,.99,.083),eye('lock-out','bolt',.432,1.14,.041)])
function lite(w,h,y,s,t,b){
  const inner=w-2*s,H=h-t-b,Y=y+b+H/2
  return [
    piece('frame','aluminium',14,...sides((a,k)=>box('stile-'+k,a*(w-s)/2,y+h/2,0,s,h,.045)),
      box('top',0,y+h-t/2,0,inner,t,.045),box('bottom',0,y+b/2,0,inner,b,.045)),
    piece('gasket','seal',0,...sides((a,k)=>[box('v-'+k,a*(inner-.006)/2,Y,0,.006,H,.02),
      box('h-'+k,0,Y+a*(H-.006)/2,0,inner-.012,.006,.02)])),
    piece('pane','glass',12,box('glass',0,Y,0,inner-.012,H-.012,.006))]
}
build('public',[
  ...lite(.994,2.272,.009,.0889,.0889,.1651),
  piece('pull','nickel',.25,box('barrel-pull',.45255,1.05,.0925,.0254,.3048,.0254),
    ...sides((s,k)=>box('cylinder-'+k,.45255,1.05+s*.1524,.0574,.0254,.0254,.0698)))
],[eye('grip-out','pull',.45255,1.05,.106)])
build('exit',[
  piece('bar','nickel',1,box('axle-bar',0,1.05,-.0925,.9051,.0254,.0254),
    ...sides((s,k)=>box('cylinder-'+k,s*.45255,1.05,-.0574,.0254,.0254,.0698))),
  piece('hinges','nickel',.5,...[.20,1.10,2.05].map((y,i)=>box('barrel-'+i,-.497,y,.0255,.013,.085,.013))),
  piece('latch','nickel',.25,box('keeper',.497,1.05,0,.006,.041,.017)),
  piece('closer','enamel',0,box('bead-case',-.318,2.228,-.056,.266,.057,.067)),
  piece('arm','nickel',0,box('link',0,0,0,1,.015,.025)),
  piece('sweep','seal',0,box('foot',0,.005,0,.994,.01,.036))
],[eye('grip-in','bar',0,1.05,-.106)])
build('controls',[
  piece('motor','enamel',0,box('bead-head',0,2.357,-.135,2,.142,.13)),
  ...sides((s,k)=>[
    piece('plate-'+k,'nickel',0,box('rose-button',0,.86,s*.084,.152,.152,.028)),
    piece('reader-'+k,'seal',0,box('bead-case',0,1.16,s*.084,.09,.14,.028)),
  ]),
  piece('indicator','red',0,...sides((s,k)=>box('lamp-'+k,0,1.197,s*.099,.056,.012,.003)))
],sides((s,k)=>[eye('press-'+k,'plate-'+k,0,.86,s*.099),eye('card-'+k,'reader-'+k,0,1.16,s*.099)]))
build('slider',[
  ...lite(1.02,2.26,.012,.055,.065,.10),
  piece('recess','seal',.5,...sides((s,k)=>box('flush-'+k,.473,1.05,s*.023,.036,.18,.001))),
  piece('detector','seal',0,...sides((s,k)=>box('bead-lens-'+k,0,2.341,s*.107,.15,.052,.074)))
])
build('cord',[
  piece('string','seal',0,box('line',0,.5,0,.006,1,.006)),
  piece('handle','red',0,box('axle-grip',0,0,0,.105,.028,.028))
],[eye('lower-in','handle',0,0,-.015)],garage)

build('screen-wire',[piece('wire','nickel',0,
  ...Array.from({length:7},(_,i)=>box('wire-v-'+i,(i-3)*.025,1.5,0,.0015,.60,.0015)),
  ...Array.from({length:23},(_,i)=>box('wire-h-'+i,0,1.5+(i-11)*.025,.001,.20,.0015,.0015)))])

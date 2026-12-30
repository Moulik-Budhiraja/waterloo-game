import * as T from 'three'
import {lerp} from '../../geo.ts'
import {copy} from '../localized-text-system/screen.ts'
import {display} from '../localized-text-system/displays.ts'

// Local fallback using the game's original broadcast art (src/west-tv.ts).
// Keep the authored owner's closure and its private lazy canvas intact.
function broadcast(g:CanvasRenderingContext2D,channel:number,t:number,percent?:number,connected=true){
  const rect=(c:string,x:number,y:number,w:number,h:number)=>{
    g.fillStyle=c;g.fillRect(x,y,w,h)
  }
  const dot=(c:string,x:number,y:number,r:number)=>{
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  if(channel===3){
    rect('#236b86',0,0,512,288)
    for(let i=0;i<45;i++)rect('#4293aa',(i*137+t*18)%560-48,i*83%288,28,3)
    dot('#efd29b',256,144,68);dot('#738c52',256,144,59)
    for(const s of [-1,1]){
      const x=256+s*181*Math.cos(t*Math.PI/4),y=144+s*99*Math.sin(t*Math.PI/4)
      g.save();g.translate(x,y);g.rotate(t*Math.PI/4+(s===1?0:Math.PI))
      rect('#142f46',-11,-21,22,44);rect(s===1?'#fc7744':'#f7cc43',-9,-22,18,40)
      rect('#fff5de',-7,-9,14,13);g.restore()
    }
    return
  }
  if(channel>=4){
    rect('#19334a',0,0,512,288)
    if(channel===4){
      for(let i=0;i<3;i++){
        const x=33+154*i,y=42+i*13
        rect(['#f5d88c','#b0e2c6','#edac9b'][i],x,y,134,160);dot('#c74934',x+65,y+9,6)
        for(let j=0;j<5;j++)rect('#40546c',x+16,y+39+j*18,j%2?65:97,4)
      }
      if(connected)for(let i=0;i<4;i++)rect('#77d8a2',443+i*10,32-i*5,7,6+i*5)
      if(Math.floor(t*2)%2===0)rect('#253440',365,193,3,18)
    }else if(channel===5){
      g.save();g.translate(256,110);g.scale(1,.27);g.translate(-256,-144)
      dot('#7dcbbd',256,112,44);dot('#19334a',256,112,29);rect('#7dcbbd',193,114,126,94)
      dot('#19334a',256,155,11);rect('#19334a',252,155,8,24)
      g.restore()
      if(percent!==undefined){
        g.save();g.translate(256,204);g.scale(1,.27)
        g.fillStyle='#fada72';g.beginPath();g.moveTo(-94,-60);g.lineTo(-129,3);g.lineTo(-97,3);g.lineTo(-104,52);g.lineTo(-58,-12);g.lineTo(-90,-12);g.fill()
        const digits=String(percent)
        for(let i=0;i<digits.length;i++){
          const bits=[63,6,91,79,102,109,125,7,127,111][Number(digits[i])]
          ;[[0,0,36,6],[30,0,6,38],[30,38,6,38],[0,70,36,6],[0,38,6,38],[0,0,6,38],[0,35,36,6]].forEach(([x,y,w,h],j)=>{
            if(bits&(1<<j))rect('#f3ffef',x-40+47*i,y-38,w,h)
          })
        }
        g.restore()
      }
    }else{
      rect('#ffffff',215,104,82,69);rect('#ffffff',227,78,14,34);rect('#ffffff',270,78,14,34)
      rect('#ffffff',249,170,14,49)
      g.save();g.translate(256,144);g.rotate(-.8);rect('#ff9053',-104,-6,208,12);g.restore()
    }
    return
  }
  if(channel===1){
    rect('#285c51',0,0,512,288)
    rect('#427993',58,48,396,192)
    g.strokeStyle='#fffaea';g.lineWidth=3;g.strokeRect(58,48,396,192)
    g.strokeRect(58,68,396,152);g.strokeRect(153,68,206,152)
    rect('#fffaea',153,142,206,3)
    rect('#27434d',252,46,7,184);rect('#fffaea',252,46,3,184)
    const f=t/1.163,j=Math.floor(f),d=f-j
    const strike=(n:number)=>142+Math.sin(n*1.6123+.335)*61
    for(const k of [0,1]){
      const hold=j+(k===j%2?0:1)
      const y=lerp(strike(hold-2),strike(hold),Math.min(1,(f-hold+1.95)*.605))
      const x=k?475:37,s=k?-1:1
      dot('#153840',x+6,y+12,10)
      rect(k?'#e95d38':'#ffbd45',x-8,y-4,16,17);dot('#eab984',x,y-7,6)
      const hit=Math.max(0,1-Math.abs(f-hold)*4.1)
      dot('#253b48',x+s*(3+hit*13),y+5,7)
      dot('#e6dbad',x+s*(3+hit*13),y+5,5)
    }
    const x=lerp(j%2?456:56,j%2?56:456,d)
    const y=lerp(strike(j),strike(j+1),d)
    const h=d<.69?10+41*d-80.41*d*d:66.4*(d-.69)-107.54*(d-.69)**2
    dot('#24394a',x+2,y+7,3);dot('#f6fd56',x,y+4-h,5)
    rect('#203249',12,13,178,28);g.fillStyle='#fff';g.font='bold 18px sans-serif';g.fillText(copy('display.west-tv.waterloo-park'),21,33)
  }else{
    const sky=g.createLinearGradient(0,0,0,211)
    sky.addColorStop(0,'#519bc1');sky.addColorStop(1,'#f7e3ae')
    g.fillStyle=sky;g.fillRect(0,0,512,288)
    dot('#fce3aa',378,59,26)
    for(let j=0;j<15;j++){
      const h=39+23*Math.sin(j*8.441)+29*(j%4===0?1:0),x=j*37
      rect(j%3?'#627c90':'#917467',x,177-h,36,h)
      for(let i=1;i<h/9;i++)rect('#36485b',x+2,177-h+9*i,31,4)
    }
    rect('#709841',0,174,512,114)
    for(let j=0;j<20;j++){
      const x=j*27,y=162+Math.sin(j*4.245)*11
      rect('#485241',x-2,y,4,35)
      dot(j%2?'#3a643c':'#3b773d',x,y,17)
    }
    const dark='#21364a',blue='#0864aa'
    rect('#d9d0c0',0,216,512,21);rect(dark,0,220,512,4)
    for(const x of [116,399])rect('#606777',x,119,4,121)
    rect('#4c5561',0,126,512,2)
    const u=538-(t*93)%953
    for(let i=0;i<5;i++){
      const x=u+74*i
      rect('#b8c3c3',x-3,164,79,51)
      rect('#eae9e2',x,159,73,58)
      rect(blue,x,161,73,5);rect(blue,x,201,73,13)
      rect(dark,x+3,169,68,27)
      for(const k of [8,46]){
        rect('#254967',x+k,168,16,41)
        rect('#98b4c7',x+1+k,171,13,21)
        dot('#343e45',x+k+6,217,5)
      }
    }
    g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText(copy('display.west-tv.ion'),u+25,212)
    rect('#094777',21,233,255,39);g.fillStyle='#fff';g.font='bold 21px sans-serif';g.fillText(copy('display.west-tv.university-of-waterloo'),32,260)
  }
}

export function programmes(){
  let time=0,uploads=0,percent:number|undefined,connected=true
  function create(channel:number){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=288
    const g=canvas.getContext('2d',{alpha:false})!
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
    let last=-Infinity
    function paint(){
      if(last<0)return
      broadcast(g,channel,last,percent,connected);map.needsUpdate=true;uploads++
    }
    display(map,paint)
    return {map,invalidate(){last=-Infinity},refresh(){
      if(time-last<1/23)return
      last=time;paint()
    }}
  }
  const feeds=[1,2,3,4,5,6].map(create)
  return {status(network:boolean,charge?:number){
    if(network!==connected){connected=network;feeds[3].invalidate()}
    if(charge!==percent){percent=charge;feeds[4].invalidate()}
  },advance(dt:number){time+=dt},stats:()=>({time,uploads}),
    speaker(note:(hz:number,duration:number)=>void){
      let on=false,previous=time
      return {paint(_picture:number,sound:number){on=sound===3;previous=time},tick(){
        if(on&&Math.floor(time)>Math.floor(previous))note([262,330,392,440,392,330,294,330][Math.floor(time)%8],.12)
        previous=time
      },dispose(){on=false}}
    },
    panel(pane:T.Mesh,tube:boolean,note:(hz:number,duration?:number)=>void,top=false){
      const dark=pane.material
      const lit=new T.MeshBasicMaterial({toneMapped:false})
      if(tube){
        const uv=pane.geometry.getAttribute('uv')
        for(let i=0;i<uv.count;i++)uv.setY(i,(.5-uv.getY(i))/.75+.5)
        uv.needsUpdate=true
        lit.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
            '#include <map_fragment>\nif(vMapUv.y<0.0||vMapUv.y>1.0) diffuseColor.rgb=vec3(0.002);')
        }
      }else{
        // The panel is a shallow solid. Map the front in support coordinates,
        // independent of the default Blender cube island layout.
        pane.geometry.computeBoundingBox()
        const bounds=pane.geometry.boundingBox!,uv=pane.geometry.getAttribute('uv'),points=pane.geometry.getAttribute('position')
        for(let i=0;i<uv.count;i++){
          const v=bounds.getParameter(new T.Vector3().fromBufferAttribute(points,i),new T.Vector3())
          uv.setXY(i,v.x,top?1-v.z:v.y)
        }
        uv.needsUpdate=true
      }
      let audio=0,previous=time
      pane.onBeforeRender=()=>{if(lit.map&&pane.material===lit)feeds.find(f=>f.map===lit.map)?.refresh()}
      return {paint(picture:number,sound:number){
        if(sound!==audio)previous=time
        audio=sound
        lit.map=feeds[picture-1]?.map??null
        pane.material=picture?lit:dark
      },tick(){
        const crossed=(period:number,delay=0)=>Math.floor((previous-delay)/period)<Math.floor((time-delay)/period)
        if(audio===3&&crossed(1))note([262,330,392,440,392,330,294,330][Math.floor(time)%8],.12)
        if(audio===1&&crossed(1.163))note(330)
        if(audio===2&&(crossed(8)||crossed(8,.2)))note(440)
        previous=time
      },dispose(){pane.material=dark;pane.onBeforeRender=()=>{};lit.dispose()}}
    },dispose(){for(const f of feeds)f.map.dispose()}}
}

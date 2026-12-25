import * as T from 'three'
import {lerp} from '../../geo.ts'
import {copy} from '../localized-text-system/screen.ts'
import {display} from '../localized-text-system/displays.ts'

// Local fallback using the game's original broadcast art (src/west-tv.ts).
// Keep the authored owner's closure and its private lazy canvas intact.
function broadcast(g:CanvasRenderingContext2D,channel:number,t:number){
  const rect=(c:string,x:number,y:number,w:number,h:number)=>{
    g.fillStyle=c;g.fillRect(x,y,w,h)
  }
  const dot=(c:string,x:number,y:number,r:number)=>{
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  const label=(text:string,x:number,y:number,size:number,colour='#fff')=>{
    g.fillStyle=colour;g.font='bold '+size+'px sans-serif';g.fillText(text,x,y)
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
    rect('#203249',12,13,178,28);label(copy('display.west-tv.waterloo-park'),21,33,18)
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
    label(copy('display.west-tv.ion'),u+25,212,12)
    rect('#094777',21,233,255,39);label(copy('display.west-tv.university-of-waterloo'),32,260,21)
  }
}

export function programmes(){
  let time=0,uploads=0
  function create(channel:number){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=288
    const g=canvas.getContext('2d',{alpha:false})!
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
    let last=-Infinity
    function paint(){
      if(last<0)return
      broadcast(g,channel,last);map.needsUpdate=true;uploads++
    }
    display(map,paint)
    return {map,refresh(){
      if(time-last<1/23)return
      last=time;paint()
    }}
  }
  const feeds=[create(1),create(2)]
  return {advance(dt:number){time+=dt},stats:()=>({time,uploads}),
    panel(pane:T.Mesh,tube:boolean,note:(hz:number)=>void){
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
          uv.setXY(i,v.x,v.y)
        }
        uv.needsUpdate=true
      }
      let audio=0,previous=time
      pane.onBeforeRender=()=>{if(lit.map&&pane.material===lit)feeds[lit.map===feeds[0].map?0:1].refresh()}
      return {paint(picture:number,sound:number){
        if(sound!==audio)previous=time
        audio=sound
        lit.map=feeds[picture-1]?.map??null
        pane.material=picture?lit:dark
      },tick(){
        const crossed=(period:number,delay=0)=>Math.floor((previous-delay)/period)<Math.floor((time-delay)/period)
        if(audio===1&&crossed(1.163))note(330)
        if(audio===2&&(crossed(8)||crossed(8,.2)))note(440)
        previous=time
      },dispose(){pane.material=dark;pane.onBeforeRender=()=>{};lit.dispose()}}
    },dispose(){for(const f of feeds)f.map.dispose()}}
}

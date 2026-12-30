import * as T from 'three'
import type {Manifest,destination} from './index.ts'

// Five vertical bit columns per glyph. The low bit is the top LED.
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -/.?'
const font=[
 [126,9,9,9,126],[127,73,73,73,54],[62,65,65,65,34],[127,65,65,34,28],
 [127,73,73,73,65],[127,9,9,9,1],[62,65,73,73,122],[127,8,8,8,127],
 [65,65,127,65,65],[32,64,65,63,1],[127,8,20,34,65],[127,64,64,64,64],
 [127,2,12,2,127],[127,4,8,16,127],[62,65,65,65,62],[127,9,9,9,6],
 [62,65,81,33,94],[127,9,25,41,70],[70,73,73,73,49],[1,1,127,1,1],
 [63,64,64,64,63],[31,32,64,32,31],[127,32,24,32,127],[99,20,8,20,99],
 [3,4,120,4,3],[97,81,73,69,67],[62,81,73,69,62],[0,66,127,64,0],
 [98,81,73,73,70],[34,65,73,73,54],[24,20,18,127,16],[39,69,69,69,57],
 [60,74,73,73,48],[1,113,9,5,3],[54,73,73,73,54],[6,73,73,41,30],
 [0,0,0,0,0],[8,8,8,8,8],[32,16,8,4,2],[0,96,96,0,0],[2,1,81,9,6]]
type State=ReturnType<ReturnType<typeof destination>['read']>
export function signs(mesh:T.Mesh<T.BufferGeometry,T.Material>,a:Manifest){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const c=canvas.getContext('2d')!,texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false})
  mesh.material.dispose()
  mesh.material=mat
  const p=mesh.geometry.getAttribute('position'),normal=mesh.geometry.getAttribute('normal'),uv=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    let u=0,v=0
    if(z>4.27&&z<4.31&&y>2.25){
      u=620-350*x/.74;v=272-41*(y-2.386)/.0825
    }else if(z>5.2&&z<5.35&&y>1.27&&y<1.38&&x>0){
      u=990;v=270
    }else if(z<0&&x< -1&&y>2.4){
      u=990;v=300
    }else if(y<1.05||y>2.6&&Math.abs(x)>1.14||y<2.2&&x>0&&z>4){
      const cabin=y>2&&y<2.2
      const lateral=Math.abs(x)>1.14
      u=300+300*(cabin?(.78-x)/.1375:lateral?Math.sign(x)*(a.axles[0]-z)/.295:Math.sign(z)*x/.285)
      v=371-42*(y-(cabin?2.12:lateral?2.685:z>0?.925:.91))/(cabin?.036:.077)
    }else if(y<1.5){
      u=500+Math.sign(x)*500*(.861-z)/1.155;v=466-43*(y-1.185)/.075
    }else if(z>5){
      u=480+480*x/1.075;v=60-60*(y-2.664)/.15
    }else if(z<0){
      u=120-120*x/.24;v=270-48*(y-2.52)/.1
    }else{
      u=384+384*(z-2.966)/.775;v=174-54*(y-2.254)/.135
    }
    // Only the outward-facing side matrix carries the destination.
    if(x< -1.2&&z>2&&z<3.8&&y>2&&y<2.41&&normal.getX(i)>0){u=900;v=180}
    uv.push(u/1024,1-v/512)
  }
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const rejected=new Set<string>()
  let previous=''
  return (s:State,night:boolean,lit:boolean,green:boolean,next:string)=>{
    const key=JSON.stringify([s,night,lit,green,next])
    if(key===previous)return
    previous=key
    c.fillStyle='#090d10';c.fillRect(0,0,1024,512)
    c.fillStyle=a.model.endsWith('ion')?'#f2f7ff':'#ffb84c'
    c.globalAlpha=night?.4:1
    function line(text:string,x:number,y:number,scale=1,ink=false){
      const dot=(ink?6:5)*scale
      for(const ch of text.toUpperCase()){
        const bits=font[letters.indexOf(ch)]
        if(!bits&&!rejected.has(text)){console.warn('GRT glyph fallback',text);rejected.add(text)}
        ;(bits??font.at(-1)!).forEach((column,j)=>{
          for(let k=0;k<7;k++)if(column&(1<<k))c.fillRect(x+j*6*scale,y+k*6*scale,dot,dot)
        })
        x+=36*scale
      }
    }
    for(const [msg,y,n] of [[s.front,12,21],[s.side,126,16]] as const){
      if(!msg)continue
      line(s.route,5,y+(s.route.length<3?4:24),s.route.length<3?2:1)
      line(msg.slice(0,n),192,y);line(msg.slice(n),192,y+48)
    }
    line(s.rear,6,229,s.rear.length<4?2:1)
    if(s.front){
      const message=lit?'STOP REQUESTED':next?'NEXT '+next:''
      line(message.slice(0,18),620-18*Math.min(message.length,18),251)
      c.fillStyle=lit?'#ff3434':'#401c21';c.fillRect(980,260,20,20)
      c.fillStyle=green?'#32ff83':'#193726';c.fillRect(980,290,20,20)
    }
    c.globalAlpha=1
    c.fillStyle='#191e24';c.fillRect(0,324,610,94)
    c.fillStyle='#f6f5ec'
    line(String(a.number),300-36*String(a.number).length,329,2,true)
    c.fillStyle='#21529d';c.fillRect(0,420,1024,92)
    c.fillStyle='white'
    const legend=a.model.endsWith('ion')?'ION Bus':a.model.endsWith('express')?'iXpress':a.model==='hev'?'Hybrid Electric':a.model==='lfse'?'Battery Electric':'Grand River Transit'
    line(legend,500-25.2*legend.length,436,1.4)
    texture.needsUpdate=true
  }
}

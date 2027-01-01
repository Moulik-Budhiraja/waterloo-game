import {SPRIGS,sprig,chance,type Blade} from './growth.ts'

// Print whole blades at their true size on a transparent sheet, one cell per
// sprig. A sprig grows from the lower left corner of its cell toward the
// opposite one. Linear shade is kept relative to the average leaf, so that the
// average of the sheet takes exactly the colour of the species.
export const SIDE=1024,CUT=.43,GAIN=2
// Left, bottom and side of each cell in pixels. Small sprigs stand on small
// trees at eye level, so they are printed a little finer.
export const cells=[[8,8,560],[576,8,430],[8,576,370],[386,576,300],[694,446,240],[694,694,190],[892,694,120],[576,446,100]]
  .map(([x,y,side])=>({x,y,side}))
// A blade from its stalk at (0,0) to its tip at (0,1), one unit wide.
function outline(form:Blade['form']){
  const edge:[number,number][]=[]
  if(form==='lobed'){
    // Five pointed lobes around the heart of the leaf, with a notch at the stalk.
    const rays=[[0,.72],[14,.49],[27,.33],[40,.52],[54,.70],[67,.47],[80,.31],[96,.38],[112,.46],[135,.32],[180,.30]]
    for(let i=-60;i<60;i++){
      const a=3*Math.abs(i),j=Math.max(1,rays.findIndex(r=>r[0]>=a)),[a0,r0]=rays[j-1],[a1,r1]=rays[j]
      const r=r0+(a-a0)/(a1-a0)*(r1-r0)+(i%4?0:.025),turn=3*i*Math.PI/180
      edge.push([r*Math.sin(turn),.34+r*Math.cos(turn)])
    }
  }else for(let i=0;i<48;i++){
    const t=i<24?i/24:2-i/24
    edge.push([(i<24?1:-1)*Math.sin(Math.PI*t**.8)*(1-.35*t**3)*(i%4?1:1.03),t])
  }
  const xs=edge.map(e=>e[0]),ys=edge.map(e=>e[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0
  return edge.map(([x,y])=>[(x-x0)/w-.5,(y-y0)/h] as const)
}
const STAMP=64,PAD=.12
// Distance to the outline in metres, positive inside, and the relief of the veins.
function stamp(b:Blade){
  const n=STAMP,edge=outline(b.form),out=new Float32Array(2*n*n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i/(n-1)-.5)*b.width*(1+2*PAD),y=(j/(n-1)*(1+2*PAD)-PAD)*b.length
    let best=Infinity,inside=false
    for(let k=0,l=edge.length-1;k<edge.length;l=k++){
      const px=edge[l][0]*b.width,py=edge[l][1]*b.length,qy=edge[k][1]*b.length,dx=edge[k][0]*b.width-px,dy=qy-py
      const t=Math.min(1,Math.max(0,((x-px)*dx+(y-py)*dy)/(dx*dx+dy*dy||1))),ex=x-px-t*dx,ey=y-py-t*dy
      best=Math.min(best,ex*ex+ey*ey)
      if(py>y!==qy>y&&x<px+(y-py)*dx/dy)inside=!inside
    }
    // The midrib and its branches are paler, and each half catches the light.
    let vein=Math.abs(x)
    if(b.form==='lobed')for(const a of [54,112]){
      const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),u=Math.abs(x),v=y-.3*b.length
      if(u*s+v*c>0)vein=Math.min(vein,Math.abs(u*c-v*s))
    }else{
      const step=.15*b.length,v=y-.75*Math.abs(x)
      vein=Math.min(vein,.8*Math.abs(v-step*Math.round(v/step))+.0006)
    }
    out[2*(j*n+i)]=Math.sqrt(best)*(inside?1:-1)
    out[2*(j*n+i)+1]=.16*Math.max(0,1-vein/.0016)-.1*Math.max(0,1-Math.abs(vein-.004)/.004)+(x>0?.05:-.05)
  }
  return out
}
// Where each blade is attached, in metres from the corner of its cell, and the
// direction it points.
export type Print={cell:number,x:number,y:number,turn:number}
export function sheet(b:Blade){
  const ink=new Float32Array(4*SIDE*SIDE).fill(1/GAIN),prints:Print[]=[],full=sprig(b)
  const needle=b.form==='needle',twig=[.44,.30,.24] as const,leaf=needle?undefined:stamp(b)
  for(let i=3;i<ink.length;i+=4)ink[i]=0
  function lay(at:number,cover:number,r:number,g:number,bl:number){
    if(cover<=0)return
    ink[at]+=(r-ink[at])*cover;ink[at+1]+=(g-ink[at+1])*cover;ink[at+2]+=(bl-ink[at+2])*cover
    ink[at+3]+=(1-ink[at+3])*cover
  }
  for(const [cell,{x:left,y:bottom,side}] of cells.entries()){
    const w=SPRIGS[cell]*full,scale=side/w,long=Math.SQRT2*w,part=(a:number,b:number)=>chance(1000*cell+a,b,cell)
    const inside=(x:number,y:number)=>x>=0&&y>=0&&x<=w&&y<=w
    // A tapered stroke in metres from one point of the cell to another.
    function stroke(ax:number,ay:number,bx:number,by:number,ra:number,rb:number,r:number,g:number,bl:number){
      const x0=ax*scale,y0=ay*scale,dx=(bx-ax)*scale,dy=(by-ay)*scale,l=dx*dx+dy*dy||1,pad=Math.max(ra,rb)*scale+1
      const top=Math.min(side-1,Math.max(y0,y0+dy)+pad),right=Math.min(side-1,Math.max(x0,x0+dx)+pad)
      for(let j=Math.max(0,Math.floor(Math.min(y0,y0+dy)-pad));j<=top;j++)
        for(let i=Math.max(0,Math.floor(Math.min(x0,x0+dx)-pad));i<=right;i++){
          const px=i+.5-x0,py=j+.5-y0,t=Math.min(1,Math.max(0,(px*dx+py*dy)/l)),ex=px-t*dx,ey=py-t*dy
          const cover=(ra+(rb-ra)*t)*scale+.5-Math.sqrt(ex*ex+ey*ey)
          if(cover>0)lay(4*((bottom+j)*SIDE+left+i),Math.min(1,cover),r,g,bl)
        }
    }
    // Side twigs leave the vein on alternate sides and fill a pointed oval
    // that just fits the cell. s runs along the vein and q across it.
    const X=(s:number,q:number)=>(s-q)*Math.SQRT1_2,Y=(s:number,q:number)=>(s+q)*Math.SQRT1_2
    const half=(s:number)=>s>0&&s<long?.41*long*Math.sin(Math.PI*s/long)**1.1:0
    const end=.86*long,gap=needle?.0375:.062,twigs:{s:number,a:number,l:number}[]=[{s:0,a:0,l:end}]
    for(let s=.6*gap,i=0;s<end-.5*gap;s+=gap*(.85+.3*part(i,1)),i++){
      const a=(i%2?1:-1)*(.72+.22*part(i,2)),sin=Math.abs(Math.sin(a)),cos=Math.cos(a)
      let l=0
      while(l*sin<half(s+l*cos)*(.5+.3*part(i,3)))l+=.01
      if(l>.02)twigs.push({s,a,l})
    }
    if(needle)for(const [k,{s,a,l}] of twigs.entries()){
      const count=Math.round(l/.0032),cos=Math.cos(a),sin=Math.sin(a)
      stroke(X(s,0),Y(s,0),X(s+l*cos,l*sin),Y(s+l*cos,l*sin),k?.0016:.0032,.0011,...twig)
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,key=5000*(k+1)+i,x=X(s+t*l*cos,t*l*sin),y=Y(s+t*l*cos,t*l*sin)
        // Needles stand all around the twig, so many of them are seen at a slant.
        const turn=a+Math.PI/4+(i%2?1:-1)*(.3+.9*part(key,0))*(1-.5*t*t)
        const ex=x+b.length*Math.cos(turn),ey=y+b.length*Math.sin(turn),light=.3+.42*part(key,1)
        if(!inside(ex,ey)||!inside(x,y))continue
        stroke(x,y,ex,ey,b.width/2,b.width/2.6,light,1.02*light,.96*light)
        prints.push({cell,x,y,turn})
      }
    }else{
      for(const [k,{s,a,l}] of twigs.entries())
        stroke(X(s,0),Y(s,0),X(s+l*Math.cos(a),l*Math.sin(a)),Y(s+l*Math.cos(a),l*Math.sin(a)),k?.0017:.0034,.0010,...twig)
      // Whole blades on a staggered grid, which overlap a little as on a living
      // shoot. Keep those inside the oval and lean each away from its twig.
      const rows=Math.floor(long/(.86*b.length)),pitch=.93*b.width,across=Math.ceil(long/pitch),list:{s:number,q:number,turn:number,key:number}[]=[]
      for(let j=0;j<rows;j++)for(let i=-across;i<=across;i++){
        const key=64*j+i+32,s=(j+.1+.8*part(key,1))*long/rows,q=(i+(j%2?.1:-.4)+.8*part(key,2))*pitch
        if(Math.abs(q)>half(s)*(.62+.5*part(key,4))||part(key,5)<.08)continue
        let best=Infinity,turn=0,ds=0,dq=0
        for(const t of twigs){
          const cos=Math.cos(t.a),sin=Math.sin(t.a),at=Math.min(t.l,Math.max(0,(s-t.s)*cos+q*sin)-.3*b.length)
          const es=s-t.s-at*cos,eq=q-at*sin,d=Math.hypot(es,eq)
          if(at<0||d>=best)continue
          const side=Math.sign(cos*eq-sin*es)||1
          best=d;ds=t.s+at*cos;dq=at*sin;turn=t.a+side*(.45+.5*part(key,6))
        }
        // Set the stalk on its twig and let the blade reach its place.
        const stalk=Math.min(.35*b.length,.5*best),bs=s-.5*b.length*Math.cos(turn),bq=q-.5*b.length*Math.sin(turn)
        const pull=Math.hypot(bs-ds,bq-dq),k=pull>stalk?stalk/pull:1
        list.push({s:ds+k*(bs-ds),q:dq+k*(bq-dq),turn,key})
        stroke(X(ds,dq),Y(ds,dq),X(list.at(-1)!.s,list.at(-1)!.q),Y(list.at(-1)!.s,list.at(-1)!.q),.0011,.0009,...twig)
      }
      // The smallest cell holds one blade at the tip of its twig.
      if(rows<4)list.push({s:(long-b.length)/2,q:0,turn:0,key:0})
      list.sort((a,b)=>part(a.key,7)-part(b.key,7))
      for(const {s,q,turn:lean,key} of list){
        const turn=lean+Math.PI/4,c=Math.cos(turn),d=Math.sin(turn)
        // Move a blade that would cross the edge of its cell inward, whole.
        const wide=[0,b.length*c].flatMap(v=>[v-b.width/2*d,v+b.width/2*d]),tall=[0,b.length*d].flatMap(v=>[v-b.width/2*c,v+b.width/2*c])
        const fit=(v:number,e:number[])=>Math.max(-Math.min(...e),Math.min(w-Math.max(...e),v))
        const x0=fit(X(s,q),wide),y0=fit(Y(s,q),tall)
        // Too many at the edge would draw a straight line there.
        if(rows>6&&Math.hypot(x0-X(s,q),y0-Y(s,q))>.3*b.length)continue
        prints.push({cell,x:x0,y:y0,turn})
        const light=.36+.26*part(key,8),warm=.1*(part(key,9)-.5),reach=(Math.hypot(b.length,b.width/2)+.004)*scale
        const top=Math.min(side,y0*scale+reach),right=Math.min(side,x0*scale+reach),n=STAMP
        for(let j=Math.max(0,Math.floor(y0*scale-reach));j<top;j++)
          for(let i=Math.max(0,Math.floor(x0*scale-reach));i<right;i++){
            const px=(i+.5)/scale-x0,py=(j+.5)/scale-y0
            const u=((px*d-py*c)/b.width/(1+2*PAD)+.5)*(n-1),v=((px*c+py*d)/b.length+PAD)/(1+2*PAD)*(n-1)
            if(!(u>=0&&v>=0&&u<n-1&&v<n-1))continue
            const iu=u|0,iv=v|0,f=u-iu,g=v-iv,o=2*(iv*n+iu),p=o+2*n
            const mix=(k:number)=>(1-g)*((1-f)*leaf![o+k]+f*leaf![o+k+2])+g*((1-f)*leaf![p+k]+f*leaf![p+k+2])
            const far=mix(0),at=4*((bottom+j)*SIDE+left+i)
            // A blade shades what lies just under its edge.
            if(far<0&&far>-.007&&ink[at+3]>0){const k=1-.34*(1+far/.007);ink[at]*=k;ink[at+1]*=k;ink[at+2]*=k}
            const cover=far*scale+.5
            if(cover<=0)continue
            const l=light*(1+mix(1))
            lay(at,Math.min(1,cover),l*(1+warm),l,l*(1-warm))
          }
      }
    }
  }
  // Scale the covered part of the sheet to the same average in each channel.
  let r=0,g=0,bl=0,area=0
  for(let i=0;i<ink.length;i+=4){const a=ink[i+3];if(a){area+=a;r+=ink[i]*a;g+=ink[i+1]*a;bl+=ink[i+2]*a}}
  const gains=[r,g,bl].map(v=>area/GAIN/v)
  for(let i=0;i<ink.length;i+=4)for(let k=0;k<3;k++)ink[i+k]*=gains[k]
  const levels:{data:Uint8Array<ArrayBuffer>,width:number,height:number}[]=[]
  let whole=0
  // Average colour by coverage, and keep the same share of every smaller level
  // above the cutout. Thin needles would otherwise vanish a few metres away, and
  // close leaves would run together.
  for(let side=SIDE,a=ink;;side/=2){
    const bins=new Uint32Array(1025)
    for(let i=3;i<a.length;i+=4)bins[Math.min(1024,Math.ceil(1024*a[i]))]++
    let gain=1,seen=0
    if(side===SIDE)for(let k=Math.ceil(CUT*1024);k<=1024;k++)whole+=bins[k]/side/side
    else if(side>4)for(let k=1024;k>0;k--)if((seen+=bins[k]/side/side)>=whole){gain=Math.min(8,CUT*1024/k);break}
    const data=new Uint8Array(4*side*side)
    for(let i=0;i<data.length;i+=4){
      for(let k=0;k<3;k++)data[i+k]=ramp[Math.min(4095,a[i+k]*4095)|0]
      data[i+3]=Math.min(255,a[i+3]*gain*255+.5)
    }
    levels.push({data,width:side,height:side})
    if(side===1)break
    const half=side/2,b=new Float32Array(4*half*half)
    for(let y=0;y<half;y++)for(let x=0;x<half;x++){
      const o=4*(y*half+x),p=4*(2*y*side+2*x),q=p+4*side
      // A trace of weight keeps the average leaf under the gaps.
      const s=a[p+3]+1e-4,t=a[p+7]+1e-4,u=a[q+3]+1e-4,v=a[q+7]+1e-4,sum=s+t+u+v
      for(let k=0;k<3;k++)b[o+k]=(s*a[p+k]+t*a[p+4+k]+u*a[q+k]+v*a[q+4+k])/sum
      b[o+3]=sum/4-1e-4
    }
    a=b
  }
  return {levels,prints}
}
const ramp=Uint8Array.from({length:4096},(_,i)=>{const v=(i+.5)/4096;return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))})

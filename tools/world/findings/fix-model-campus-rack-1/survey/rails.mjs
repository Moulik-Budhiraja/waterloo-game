import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(process.env.SRC+'/package.json')('@napi-rs/canvas')
const S=60,U0=-43.5,V0=15,im=await loadImage('p44.jpg'),cv=createCanvas(im.width,im.height),g=cv.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,im.width,im.height).data
const L=(u,v)=>{let s=0,n=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const i=4*((Math.round((v-V0)*S)+b)*im.width+Math.round((u-U0)*S)+a);s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;n++}return s/n}
// rail ridge at each u: best v near each rail, contrast against either side
for(const [n,v0,v1] of [['inner',30.35,30.95],['outer',30.95,31.6]]){let o='';for(let u=-41.2;u<-34.4;u+=.2){let b=[-99];for(let v=v0;v<=v1;v+=.02){const c=L(u,v)-Math.max(L(u,v-.22),L(u,v+.22));if(c>b[0])b=[c,v]}o+=u.toFixed(1)+':'+b[1].toFixed(2)+'('+b[0].toFixed(0)+') '}console.log(n,o)}
let o='';for(let u=-41;u<-34.4;u+=.1){const v=30.93-.065*(u+38);o+=u.toFixed(1)+':'+((L(u,v-.12)+L(u,v)+L(u,v+.12))/3).toFixed(0)+' '}console.log('rungs',o)
o='';for(let v=15.8;v<22.8;v+=.1)o+=v.toFixed(1)+':'+((L(-41.75,v)+L(-41.6,v)+L(-41.45,v)+L(-41.2,v))/4).toFixed(0)+' ';console.log('walk rungs',o)
o='';for(let u=-42.6;u<-40.2;u+=.05){let s=0;for(let v=18.6;v<22;v+=.05)s+=L(u,v);o+=u.toFixed(2)+':'+(s/68).toFixed(0)+' '}console.log('walk across',o)
o='';for(let v=29.4;v<31.8;v+=.05){let s=0;for(let u=-39.8;u<-35.8;u+=.05)s+=L(u,v-.065*(u+38));o+=v.toFixed(2)+':'+(s/80).toFixed(0)+' '}console.log('east across at u=-38',o)

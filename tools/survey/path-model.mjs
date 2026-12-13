// Histogram boosting on colour and return strength. The classes used for
// fitting come from a different map than the path network we evaluate.
// Keep spring 2026 separate. It can veto a change the older flights suggest.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {columns} from './path-evidence.mjs'
import {samples,tiles,cacheFile,cells} from './path-source.mjs'

const count=24
const bin=x=>Math.min(255,Math.max(0,x))
const probability=x=>1/(1+Math.exp(-x))
const data=(dir)=>{
  const src=readFileSync(join(dir,'labels.bin'))
  let offset=0
  const read=()=>{
    const n=src.readInt32LE(offset)
    offset+=4
    const v=new Int16Array(src.buffer,src.byteOffset+offset,n*count)
    offset+=2*count*n
    return {n,v}
  }
  const a=[read(),read(),read()],b=[read(),read(),read()]
  if(offset!==src.length)throw Error('Bad labels file')
  return [a,b]
}

function train(labels,features,passes=14,depth=4){
  const M=Math.min(...labels.map(a=>a.n))
  const N=M*2
  const table=Array.from({length:count},()=>new Uint8Array(N))
  for(let j=0;j<N;j++){
    const group=j<M?0:(j-M)%5<4?1:2
    const {v,n}=labels[group]
    const k=Math.floor((j%M)*n/M)*count
    for(const c of features)table[c][j]=bin(v[k+c])
  }
  const rows=Int32Array.from({length:N},(_,i)=>i),z=new Float32Array(N),g=new Float32Array(N),h=new Float32Array(N)
  const model=[]
  const fit=(a,b,d)=>{
    const start=model.length
    model.push(-1,0,0)
    let totalG=0,totalH=0
    for(let i=a;i<b;i++){
      const j=rows[i]
      totalG+=g[j]
      totalH+=h[j]
    }
    let gain=totalG**2/(totalH+5)+2,cut=0,col=-1
    if(d<depth&&b-a>=150){
      for(const c of features){
        const left=new Float64Array(256),right=new Float64Array(256),f=table[c]
        for(let i=a;i<b;i++){
          const j=rows[i]
          left[f[j]]+=g[j];right[f[j]]+=h[j]
        }
        let l=0,r=0
        for(let k=0;k<255;k++){
          l+=left[k];r+=right[k]
          if(r<14||totalH-r<14)continue
          const s=l*l/(r+5)+(totalG-l)**2/(totalH-r+5)
          if(s>gain){gain=s;cut=k;col=c}
        }
      }
    }
    if(col<0){
      const shift=.38*totalG/(totalH+10)
      for(let i=a;i<b;i++)z[rows[i]]+=shift
      model[start+1]=shift
      return
    }
    const f=table[col]
    let mid=a
    for(let i=a;i<b;i++){
      const j=rows[i]
      if(f[j]<=cut){
        rows[i]=rows[mid]
        rows[mid++]=j
      }
    }
    model[start]=col;model[start+1]=cut
    fit(a,mid,d+1)
    model[start+2]=model.length
    fit(mid,b,d+1)
  }
  const tops=[]
  for(let p=0;p<passes;p++){
    for(let i=0;i<N;i++){
      const w=probability(z[i])
      g[i]=(i<M?0:1)-w
      h[i]=w*(1-w)
    }
    tops.push(model.length)
    fit(0,N,0)
  }
  return {tops,model}
}

export function classifier(tree){
  // Flatten the trees into straight JS comparisons only with numeric data
  // produced by the local fit. Keep non-numeric model data out of codegen.
  const m=Float64Array.from(tree.model)
  function expr(k){
    if(!Number.isInteger(k)||k<0||k+2>=m.length)throw Error('Invalid decision tree')
    if(m[k]<0)return String(m[k+1])
    if(m[k+2]<=k)throw Error('Cyclic decision tree')
    return '(v[o+'+m[k]+']<='+m[k+1]+'?'+expr(k+3)+':'+expr(m[k+2])+')'
  }
  const score=tree.tops.map(k=>'('+expr(k)+')').join('+')
  return new Function('v','o=0','return 1/(1+Math.exp(-('+score+')))')
}

function accuracy(tree,held){
  const predict=classifier(tree)
  return held.map(({n,v})=>{
    let above=0,below=0
    for(let i=0;i<n;i++){
      const p=predict(v,i*count)
      if(p>.74)above++
      if(p<.26)below++
    }
    return [below/n,above/n].map(p=>+(100*p).toFixed(1)).join('/')
  })
}
export function fitPaths(dir){
  const [training,holdout]=data(dir)
  const scores={
    earlier:train(training,[6,7,8,9,10,11,12,13,14,15,16,17,18,19,22]),
    recent:train(training,[0,1,2,3,4,5],9),
  }
  const summary={}
  for(const [id,tree] of Object.entries(scores))summary[id]=accuracy(tree,holdout)
  console.log('Held out',holdout.map(c=>c.n),'verge / sidewalk / drive. Low/high confidence percentages',summary)
  const name=join(dir,'evidence.json')
  writeFileSync(name,JSON.stringify({summary,scores}))
  return scores
}
function apply(dir,trees){
  const early=classifier(trees.earlier),current=classifier(trees.recent)
  const folder=join(dir,'tiles'),f=new Int16Array(count)
  for(const t of tiles()){
    const d=samples(folder,t.id)
    const out=Buffer.alloc(2*cells)
    for(let k=0;k<cells;k++){
      columns(d,k,f)
      out[2*k]=Math.round(255*early(f))
      out[2*k+1]=Math.round(255*current(f))
    }
    writeFileSync(cacheFile(folder,'path',t.id),out)
  }
}
if(import.meta.main){
  const [dir]=process.argv.slice(2)
  const score=fitPaths(dir)
  if(process.argv[3]!=='--fit')apply(dir,score)
}

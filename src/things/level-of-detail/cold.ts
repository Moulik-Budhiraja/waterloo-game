import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {files} from './cold-files.ts'
import {decodeCold} from './decode-cold.ts'

// Use the same source for every view and pass. This is a cheaper transfer,
// not permission to substitute a different mesh or skip shadow geometry.
export async function loadCold(url:string){
  const loader=new GLTFLoader()
  const local=typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)
  const reference=local&&new URLSearchParams(location.search).get('detail')==='source'
  if(!reference&&Object.hasOwn(files,url)&&globalThis.crypto?.subtle&&typeof DecompressionStream!=='undefined'){
    const file=files[url as keyof typeof files]
    const name=url.slice('/assets/'.length,-4)
    try{
      const response=await fetch('/assets/things/level-of-detail/'+name+'.bin?v='+file.digest)
      if(!response.ok)throw Error('HTTP '+response.status)
      const data=await decodeCold(new Uint8Array(await response.arrayBuffer()),file)
      return await loader.parseAsync(data,'/assets/')
    }catch(error){console.warn('Falling back to original model',url,error)}
  }
  return loader.loadAsync(url)
}

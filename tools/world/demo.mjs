import {readFileSync,lstatSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'

// Re-encode the selected local frame. Neither file metadata nor filesystem
// paths are part of a submitted photograph.
export async function demo(file){
 const st=lstatSync(file)
 if(!st.isFile()||st.size>24*1024**2)throw Error('Expected a local image up to 24 MiB')
 const img=await loadImage(readFileSync(file))
 if(img.width<300||img.height<200)throw Error('Demo must be at least 300 × 200')
 const k=Math.min(1,1440/Math.max(img.width,img.height))
 const canvas=createCanvas(Math.round(img.width*k),Math.round(img.height*k))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 for(const q of [87,74,60,45]){
  const bytes=await canvas.encode('jpeg',q)
  if(bytes.length<=320000)return bytes.toString('base64')
 }
 throw Error('Reduce the image dimensions and retry')
}

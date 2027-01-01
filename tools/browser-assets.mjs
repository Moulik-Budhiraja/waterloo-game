// Plain HTTP on the tailnet has getRandomValues, but browsers reserve
// subtle and randomUUID for secure contexts. Keep the native path on HTTPS.
import {sha256} from '@noble/hashes/sha2.js'
import {v4} from 'uuid'
import {versioned} from '../src/asset-versions.ts'

async function digest(algorithm,data){
  const subtle=globalThis.crypto.subtle
  if(subtle)return subtle.digest(algorithm,data)
  if(algorithm!=='SHA-256')throw Error('Unsupported asset digest')
  const bytes=ArrayBuffer.isView(data)?new Uint8Array(data.buffer,data.byteOffset,data.byteLength):new Uint8Array(data)
  return sha256(bytes).buffer
}

// Name the build's copy of an asset, so that a later visit need not ask about it.
function load(input,init){return globalThis.fetch(typeof input==='string'?versioned(input):input,init)}

export {load as fetch,digest as 'crypto.subtle.digest',v4 as 'crypto.randomUUID'}

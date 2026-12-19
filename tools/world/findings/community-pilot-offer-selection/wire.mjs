// Preload only in a test subprocess. Route the signed CLI request to the local API.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api} from '../../api.mjs'
import {apply} from '../../queue.mjs'

const key=readFileSync(process.env.WORLD_SIGNING_KEY+'.pub','utf8').split(' ')[1]
const state={tasks:[],history:[],roster:{keys:[{id:1,key}],until:Date.now()+60000}}
apply(state,'add',{tasks:[['fix-a','astra'],['paving-edge','opus'],['manual','neon']].map(([id,model])=>({
 id,model,role:'test',pool:id==='fix-a'?'any':'community',title:id,instructions:id
}))},true)
globalThis.fetch=async(url,init)=>{
 assert.equal(new URL(url).origin,'http://127.0.0.1:1')
 const op=new URL(url).pathname.split('/').at(-1)
 assert.ok(['offers','claim','heartbeat'].includes(op))
 if(op!=='heartbeat')console.error(JSON.stringify({op,body:JSON.parse(init.body)}))
 return api(new Request(url,init),null,fn=>fn(state))
}

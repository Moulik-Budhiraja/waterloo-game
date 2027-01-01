// The build stages that read assets and shared code, and so rarely change
// between checks. A release runs them directly. A view may reuse a result
// through build-cache.mjs.
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'

// A stage's key covers all of public, every module its entries import and the
// data files named here. tests/build-cache.test.mjs records what each stage
// really reads and fails on anything the key would miss.
export const stages={
  // The standalone view fixture has neither of these folders, so it skips this.
  // The audit always runs. It can only reuse the rows found in a source file,
  // which depend on that file and the modules below.
  text:{
    when:['src/things','package.json'],
    entries:['tools/things/localized-text-system/inventory.mjs'],
    memo:true,
    async run({memo}){(await import('./things/localized-text-system/inventory.mjs')).report(undefined,memo)}
  },
  campus:{
    when:['src/things/campus-building-registry/thing.ts'],
    entries:['tools/things/campus-building-registry/pack.mjs'],
    data:[
      'tools/things/campus-building-registry/placements/entrances/campus.json',
      'tools/world/findings/spec-campus-building-registry/survey.json'
    ],
    async run({out,scratch}){
      const {verifyPack}=await import('./things/campus-building-registry/pack.mjs')
      const verifyCopy=await verifyPack('public',scratch)
      verifyCopy(out)
    }
  },
  streaming:{
    when:['tools/things/world-streaming/pack.mjs'],
    // The world packer also packs the walking routes, so it needs their inputs.
    entries:['tools/things/world-streaming/pack.mjs','tools/things/building-classification/pages.mjs','src/things/navigation/worker.ts'],
    data:['src/things/building-classification/thing.ts','tools/things/navigation/roads.json','tsconfig.json'],
    async run({out}){
      const {version}=(await import('./things/world-streaming/pack.mjs')).pack(out)
      // Population and ground changes also change the world version. Bind the
      // staged footprint pages to this build before compressing their JSON.
      if(existsSync('src/things/building-classification/thing.ts')){
        const {tiles}=JSON.parse(readFileSync(join(out,'assets/campus.json'),'utf8'))
        const {packPages}=await import('./things/building-classification/pages.mjs')
        packPages(out,version,tiles)
      }
    }
  },
  navigation:{
    when:['tools/things/navigation/pack.mjs'],
    entries:['tools/things/navigation/pack.mjs','src/things/navigation/worker.ts'],
    // esbuild compiles the route worker with the project's TypeScript settings.
    data:['tools/things/navigation/roads.json','tsconfig.json'],
    // Navigation rewrites pages that streaming has just produced.
    after:'streaming',
    async run({out}){(await import('./things/navigation/pack.mjs')).pack(out)}
  }
}
export const applies=stage=>stage.when.some(path=>existsSync(path))

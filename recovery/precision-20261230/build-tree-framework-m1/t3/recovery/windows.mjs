// Private diagnostics only. Shim path filtering at the plugin boundary; do not change game code.
import {registerHooks} from 'node:module'
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url.endsWith('/tools/three-disposals.mjs')||url.endsWith('/tools/build.mjs')){
  const text=r.source.toString(), source=text.replace('three\\/build\\/three','three[\\\\/]build[\\\\/]three')
  if(source===text)throw Error('Check adapter filter '+url)
  return {...r,source}
 }
 return r
}})

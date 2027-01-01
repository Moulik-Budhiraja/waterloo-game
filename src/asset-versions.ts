declare global{var assetVersions:Record<string,Record<string,string>>|undefined}

// The build lists a content version for every asset with a plain name. The server
// lets a browser keep a file for good only if the version matches what it sends, so
// a wrong or missing entry costs one request and never pins old bytes. Checks run on
// this machine match plain URLs, and have no distance to save.
export function versioned(url:string){
  const cut=url.lastIndexOf('/')+1
  const v=globalThis.assetVersions?.[url.slice(0,cut)]?.[url.slice(cut)]
  return !v||['localhost','127.0.0.1'].includes(globalThis.location?.hostname)?url:url+'?v='+v
}

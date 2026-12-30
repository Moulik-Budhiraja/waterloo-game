import {registerHooks} from 'node:module'
import {execFileSync} from 'node:child_process'
import {writeFileSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
registerHooks({resolve(s,c,next){if(s==='@napi-rs/canvas'&&c.parentURL.endsWith('/tools/world/demo.mjs'))return {url:import.meta.url,shortCircuit:true};return next(s,c)}})
const cwd=fileURLToPath(new URL('.',import.meta.url))
function run(cmd){return execFileSync('powershell.exe',['-NoProfile','-Command',`Add-Type -AssemblyName System.Drawing; $im=[System.Drawing.Image]::FromFile("$pwd\\img-in.jpg");${cmd};$im.Dispose()`],{cwd,encoding:'utf8'})}
export async function loadImage(bytes){writeFileSync(new URL('img-in.jpg',import.meta.url),bytes);const [width,height]=run('$im.Width;$im.Height').trim().split(/\s+/).map(Number);return {width,height}}
export function createCanvas(w,h){return {width:w,height:h,getContext:()=>({drawImage(img,x,y,width,height){if(width!==w||height!==h||x||y||img.width!==w||img.height!==h)throw Error('Only full-size frames supported')}}),async encode(format,q){if(format!=='jpeg')throw Error('Expected jpeg');run(`$b=New-Object System.Drawing.Bitmap ${w},${h};$g=[System.Drawing.Graphics]::FromImage($b);$g.DrawImageUnscaled($im,0,0);$p=New-Object System.Drawing.Imaging.EncoderParameters 1;$p.Param[0]=New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality),([long]${q});$enc=[System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|Where-Object {$_.MimeType -eq 'image/jpeg'};$b.Save("$pwd\\img-out.jpg",$enc,$p);$g.Dispose();$b.Dispose()`);return readFileSync(new URL('img-out.jpg',import.meta.url))}}}

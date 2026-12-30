/// <reference lib="es2024.arraybuffer" />

// Only for a private response body. The decoded string owns its contents,
// so the input can go before JSON.parse starts creating the scene objects.
export function consumeJSON(bytes:ArrayBuffer){
  const text=new TextDecoder().decode(bytes)
  bytes.transfer?.(0)
  return JSON.parse(text)
}

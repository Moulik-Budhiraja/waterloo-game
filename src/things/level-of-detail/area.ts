// Preserve both original calibration districts. The same full-detail footprint
// travels with the player, including after a streamed arrival or saved spawn.
export function footprint(player:{x:number,z:number}){
  return (x:number,z:number)=>
    (x-player.x)**2+(z-player.z)**2<=76**2||
    (x-18)**2+(z-67)**2<=76**2||(x-165)**2+(z+352)**2<=76**2
}

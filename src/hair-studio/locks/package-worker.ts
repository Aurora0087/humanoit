import {gamePackage} from './game.ts'
import {gameShake} from './game-clip.ts'

async function pack({bake,fibers,look,name,clip,fields,target}){
  const progress=(message:string)=>self.postMessage({message})
  const options=clip??gameShake(bake.rig,look.groom,fields,((value:number)=>progress('Simulating shake · '+Math.round(value*100)+'%')) as any)
  progress('Building game meshes and textures')
  if(target==='console'){
    options.player=(await import('./portrait-player.js?raw')).default
    options.playerLicense=(await import('../../../LICENSE?raw')).default
  }
  const bytes=await gamePackage(bake,fibers,look,name,{...options,target,progress,scalp:fields?.scalp})
  self.postMessage({bytes,clipName:options.clipName},[bytes.buffer] as any)
}
self.onmessage=({data})=>pack(data).catch(e=>self.postMessage({error:e.message||'Could not package game hair'}))

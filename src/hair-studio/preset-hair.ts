import {directLibrary} from '../platform/library-cache.ts'
import {hairPackages,installed} from '../content/character-library.ts'
import {readPackageHair,setHairStyle} from './library.ts'

// Only fresh presets opt in. Keep the procedural groom when Companion is
// unavailable. Once installed, surface verification and import failures.
export async function applyPresetHair(state,id:string){
  const item=hairPackages.find(item=>item.id===id)
  if(!item)return false
  if(directLibrary&&item.distributable){
    setHairStyle(state,(await readPackageHair(item)) as any)
    return true
  }
  const signal=AbortSignal.timeout(5000)
  if(!await installed(item,signal).catch(()=>false))return false
  const style=await readPackageHair(item,signal).catch(error=>{
    if(error!==signal.reason&&error.name!=='AbortError')throw error
  })
  if(!style)return false
  setHairStyle(state,style as any)
  return true
}

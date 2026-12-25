import {packVersion} from '../platform/host.ts'
import {isolatedModel} from './isolated.ts'
import {fittedMaterials} from './fitted-mesh.ts'
import {componentRoute} from './components.ts'

const networks=['body','face','skinning','pose','detail']
let pending
export function session(get){
  if(!pending)pending=Promise.all(['model.json','calibration.bin','layout.bin','lining.bin',...networks.map(n=>n+'.student')].map(n=>get(n)))
    .then(([json,calibration,layout,lining,...layers])=>{
      const spec=JSON.parse(new TextDecoder().decode(json))
      const materials=fittedMaterials(layout,lining)
      const model:any=isolatedModel(spec,calibration,Object.fromEntries(networks.map((n,i)=>[n,layers[i]])),materials,packVersion)
      const {mean,mask,patches}=model.head as any
      const copyPatch=p=>{
        const out:any=Object.defineProperties({},Object.getOwnPropertyDescriptors(p))
        out.origin=p.origin.slice()
        return out
      }
      model.fitting={mean,mask,teethMask:(model.head as any).teethMask,patches:patches.map(copyPatch)}
      model.face=model.head
      return model
    }).catch(error=>{pending=undefined;throw error})
  return pending
}
export function workerNetwork(){
  function read(name:string){
    const r=new XMLHttpRequest()
    r.open('GET',(import.meta.env?.MODE==='web'?'/character/':componentRoute)+name,false)
    r.responseType='arraybuffer'
    r.send()
    if(r.status!==200)throw Error('Missing local motion layer')
    return new Uint8Array(r.response)
  }
  const spec=JSON.parse(new TextDecoder().decode(read('model.json')))
  return {spec,calibration:read('calibration.bin'),bytes:read('pose.student')}
}

import {readGLB,readOBJ} from '../../conform/geometry.ts'
import {readEpic} from '../../epic/archive.ts'
import {headOffset,inHeadFrame,centerSkull,prepare,register,targetSurface} from './surface.ts'
import {fitSurface} from './fit.ts'
import {reviewHeadFit} from './head-review.ts'
import {vaultSamples} from './head-detail.ts'
import {headOrbit} from './head-orbit.ts'
import {scanGrid} from './head-volume.ts'
import {overview} from './overview.ts'
import {fingerprint} from '../../state/source.ts'

let g,sha256:string
const say=(message:string)=>postMessage({message})
onmessage=async({data:{file,base,points,doc,turn,direct,fitBite,review,verify,frozen}})=>{
  try{
    if(file){
      globalThis.conformRoot=base
      say('Reading triangles…')
      const bytes=new Uint8Array(await file.arrayBuffer())
      sha256=globalThis.crypto?.subtle?await fingerprint(bytes):undefined
      g=prepare(bytes[0]===103?readGLB(bytes,{scan:true}):readOBJ(bytes))
    }
    if(!points&&!frozen){
      if(turn){g=prepare({positions:g.attributes.position.array,triangles:g.index.array},turn)}
      const rgba=overview(g)
      postMessage({rgba,sha256},[rgba.buffer] as any)
      return
    }
    say('Loading the face rig…')
    // The scan preview works before character packages are installed.
    const [{loadHead},{previewBody}]=await Promise.all([
      import('../../head/index.ts'),import('../preview-body.ts')
    ])
    const data=await readEpic()
    const head=await loadHead(data)
    if(!head.hasIdentity(doc.head.preset))throw Error('Select a built-in identity before fitting.')
    if(direct)await head.enableCreator()
    const positions=doc.restPositions??(doc.previewBody==='asian'?await previewBody(data):data.anchor)
    const offset=frozen?.offset??headOffset(positions,data.anchor)
    const fidelity=doc.look?.faceFidelity===true
    // Measurements must include the current relief. A new fit starts clean.
    if(fidelity&&!verify)doc.head={...doc.head,hfVariant:0}
    const pose=settings=>inHeadFrame(head.apply({positions},fidelity?{...settings,faceFidelity:true}:settings).positions,offset)
    // Registration is read-only. Keep the decoded mesh available for a
    // corrected mark. Once targetSurface runs the original is consumed.
    const current=pose(doc.head)
    let registration
    try{registration=frozen??{...await register(g,current,points),offset}}
    catch(error){postMessage({markError:error.message});return}
    // A standalone check must use the same frame as the fit it measures.
    if(!frozen&&(verify||review?.intensive))registration=centerSkull(g,current,registration)
    say('Indexing the aligned face…')
    if(verify){
      const bvh=targetSurface(g,registration,true)
      const {orbit,tiles}=headOrbit(data,bvh,current,null,say as any)
      postMessage({orbit,tiles,registration,rms:registration.rms},(tiles.map as any)(t=>t.buffer))
      return
    }
    const grid=review?.intensive?scanGrid(g,registration):null
    const bvh=targetSurface(g,registration,!!grid)
    const args={data,pose,head:doc.head,bvh,fitBite,rig:head,grid,landmarks:registration.landmarks}
    const fit=fitSurface({...args,skull:grid?vaultSamples(data):[],onStep:(entry=>postMessage({entry})) as any})
    const result=review?reviewHeadFit(args,fit,review,say as any):fit
    if(grid){
      const base=pose(doc.head).slice()
      const {orbit,tiles}=headOrbit(data,bvh,pose(result.head),base,say as any)
      postMessage({fit:result,orbit,tiles,registration,rms:registration.rms},(tiles.map as any)(t=>t.buffer))
    }else postMessage({fit:result,rms:registration.rms})
  }catch(e){postMessage({error:e.message})}
}

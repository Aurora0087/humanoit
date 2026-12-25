// Check all of src, then check the files in strict-files.json with strict
// rules. A file that passes joins the list with --update and must keep passing.
import {readFileSync,writeFileSync} from 'node:fs'
import {relative} from 'node:path'
import {fileURLToPath} from 'node:url'
import ts from 'typescript'

const root=fileURLToPath(new URL('../',import.meta.url)),list=new URL('strict-files.json',import.meta.url)
const host={...ts.sys,getCurrentDirectory:()=>root,getCanonicalFileName:f=>f,getNewLine:()=>'\n',
  onUnRecoverableConfigFileDiagnostic(problem){throw Error(ts.flattenDiagnosticMessageText(problem.messageText,'\n'))}}
const name=file=>relative(root,file).replaceAll('\\','/')
const mode=process.argv.find(arg=>/^--(loose|strict|update)$/.test(arg))
function check(options){
  const {fileNames,options:base}=ts.getParsedCommandLineOfConfigFile(root+'tsconfig.json',options,host)
  const program=ts.createProgram(fileNames,base)
  return {files:fileNames.map(name),problems:ts.getPreEmitDiagnostics(program)}
}
function report(problems){
  if(!problems.length)return
  console.error(ts.formatDiagnosticsWithColorAndContext(problems,host))
  process.exitCode=1
}
if(mode!=='--strict'&&mode!=='--update')report(check({}).problems)
if(mode!=='--loose'){
  const {files,problems}=check({strict:true})
  const listed=new Set(JSON.parse(readFileSync(list,'utf8')))
  report(problems.filter(({file})=>file&&listed.has(name(file.fileName))))
  const failing=new Set(problems.map(({file})=>file&&name(file.fileName)))
  const passing=files.filter(file=>!failing.has(file)&&!file.endsWith('.d.ts')).sort()
  for(const file of listed)if(!files.includes(file)&&mode!=='--update'){
    console.error(file+' is in scripts/strict-files.json but no longer exists. Run npm run typecheck -- --update.')
    process.exitCode=1
  }
  if(mode==='--update'&&!process.exitCode)writeFileSync(list,JSON.stringify(passing,null,1)+'\n')
  console.log(passing.length+' of '+files.length+' files pass the strict rules.')
}

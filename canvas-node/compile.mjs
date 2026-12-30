import {stripTypeScriptTypes} from 'node:module'
import fs from 'node:fs'
let sources=['webPreviewDisplayMode','webImageDrag'].map(name=>stripTypeScriptTypes(fs.readFileSync('canvas-node/'+name+'.ts','utf8')).replace(/^export /gm,'')).join('\n')
fs.writeFileSync('canvas66.js','const aiCanvas66=(()=>{\n'+sources+'\nreturn {normalizeWebContentDragPayload,claimWebContentDrop,setWebPreviewDisplayMode};})();\n')

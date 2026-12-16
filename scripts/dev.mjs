import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const apps=['auth-service','products-service','gateway','frontend'];
const children=apps.map(app=>spawn('npm',['run',app==='frontend'?'dev':'start:dev'],{cwd:path.join(root,app),stdio:'inherit',shell:process.platform==='win32'}));
let stopping=false;
function shutdown(code=0){if(stopping)return;stopping=true;for(const child of children)child.kill('SIGTERM');setTimeout(()=>process.exit(code),500);}
for(const child of children){child.on('error',()=>shutdown(1));child.on('exit',code=>{if(!stopping)shutdown(code||1);});}
process.on('SIGINT',()=>shutdown());process.on('SIGTERM',()=>shutdown());
console.log('Storefront: http://localhost:3100');

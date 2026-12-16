import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const services=['auth-service','products-service','gateway','frontend'];
const secret=randomBytes(32).toString('hex');
const password=randomBytes(15).toString('base64url');
const uri=process.env.MONGO_BASE_URI || 'mongodb://127.0.0.1:27017';
const write=(folder,name,content)=>{
  const file=path.join(root,folder,name);
  if(existsSync(file)){console.log('Keeping existing '+folder+'/'+name);return false;}
  writeFileSync(file,content,{mode:0o600});return true;
};
const existing=services.slice(0,3).map(s=>existsSync(path.join(root,s,'.env')));
if(existing.some(Boolean)&&!existing.every(Boolean)){
 console.error('Partial backend environment setup. Complete all three .env files manually using .env.example, keeping INTERNAL_API_KEY equal, or remove old local files if safe and rerun setup.');process.exit(1);
}
const newAuth=write('auth-service','.env',`PORT=3001\nMONGODB_URI=${uri}/verde_auth\nJWT_SECRET=${randomBytes(32).toString('hex')}\nADMIN_EMAIL=admin@example.com\nADMIN_PASSWORD=${password}\n`);
write('products-service','.env',`PORT=3002\nMONGODB_URI=${uri}/verde_shop\nINTERNAL_API_KEY=${secret}\nSEED_DEMO_PRODUCTS=true\n`);
write('gateway','.env',`PORT=3000\nAUTH_SERVICE_URL=http://127.0.0.1:3001\nPRODUCTS_SERVICE_URL=http://127.0.0.1:3002\nINTERNAL_API_KEY=${secret}\nFRONTEND_ORIGIN=http://localhost:3100\n`);
write('frontend','.env.local','GATEWAY_URL=http://127.0.0.1:3000\n');
for(const s of services){console.log('Installing '+s);const result=spawnSync('npm',['ci','--no-audit','--no-fund'],{cwd:path.join(root,s),stdio:'inherit',shell:process.platform==='win32'});if(result.status!==0)process.exit(result.status||1);}
console.log('\nSetup complete. Start MongoDB, then run npm run dev.');
if(newAuth)console.log('Admin email: admin@example.com\nAdmin password: '+password+'\nSaved locally in auth-service/.env. Keep it private.');

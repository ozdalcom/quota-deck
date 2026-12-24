import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { delimiter, join, isAbsolute } from 'node:path';
import { createInterface } from 'node:readline';

export function normalize(result) {
  const bucket = result?.rateLimitsByLimitId?.codex ?? result?.rateLimits;
  if (!bucket || (bucket.limitId && bucket.limitId !== 'codex')) return [];
  return [bucket.primary, bucket.secondary].filter(w => w && typeof w.usedPercent === 'number' && Number.isFinite(w.usedPercent) && Number.isFinite(w.windowDurationMins) && w.windowDurationMins > 0).map(w => ({ minutes: w.windowDurationMins, remaining: Math.max(0, Math.min(100, 100-w.usedPercent)), reset: Number.isFinite(w.resetsAt) && w.resetsAt > 0 ? w.resetsAt * 1000 : null })).sort((a,b)=>a.minutes-b.minutes);
}
export function resolveCodex(env=process.env, platform=process.platform) {
  const make = p => /\.(?:m?js|cjs)$/i.test(p) ? { command: process.execPath, prefix:[p] } : {command:p,prefix:[]};
  if (env.CODEX_BIN) {
    if (!isAbsolute(env.CODEX_BIN) || !existsSync(env.CODEX_BIN) || /\.(cmd|bat|ps1)$/i.test(env.CODEX_BIN)) throw new Error('CLI missing');
    return make(env.CODEX_BIN);
  }
  if (platform !== 'win32') return {command:'codex',prefix:[]};
  const dirs = [...(env.PATH ?? env.Path ?? '').split(delimiter), env.APPDATA && join(env.APPDATA,'npm')].filter(Boolean);
  for (const dir of dirs) for (const path of [join(dir,'codex.exe'),join(dir,'node_modules','@openai','codex','bin','codex.js')]) if (existsSync(path)) return make(path);
  throw new Error('CLI missing');
}
export function readUsage({launcher, timeoutMs=15000}={}) {
  return new Promise((resolve,reject)=>{
    let child, rl, timer, settled=false;
    const finish=(error,value)=>{ if(settled)return; settled=true; clearTimeout(timer); rl?.close(); child?.stdin?.destroy(); child?.kill(); error?reject(error):resolve(value); };
    try { const {command,prefix}=launcher ?? resolveCodex(); child=spawn(command,[...prefix,'app-server'],{stdio:['pipe','pipe','ignore'],windowsHide:true,shell:false}); }
    catch(e){finish(e);return;}
    const send = obj => child.stdin.write(JSON.stringify(obj)+'\n');
    child.on('error',()=>finish(new Error('CLI missing')));
    child.stdin.on('error',()=>finish(new Error('CLI unavailable')));
    child.on('close',()=>finish(new Error('CLI unavailable')));
    rl=createInterface({input:child.stdout});
    timer=setTimeout(()=>finish(new Error('Timeout')),timeoutMs);
    let initialized=false;
    rl.on('line',line=>{
      let msg; try{msg=JSON.parse(line);}catch{return;}
      if(msg.id===1 && !initialized){
        if(msg.error || !msg.result){finish(new Error('Protocol error'));return;}
        initialized=true; send({method:'initialized'}); send({id:2,method:'account/rateLimits/read'});
      } else if(msg.id===2 && initialized){
        if(msg.error){finish(new Error('Usage unavailable'));return;}
        finish(null,normalize(msg.result));
      }
    });
    send({id:1,method:'initialize',params:{clientInfo:{name:'quota_deck',title:'Quota Deck',version:'0.1.0'}}});
  });
}

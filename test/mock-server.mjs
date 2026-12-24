import {createInterface} from 'node:readline';
const rl=createInterface({input:process.stdin});let initialized=false;
rl.on('line',line=>{const m=JSON.parse(line);if(m.method==='initialize')console.log(JSON.stringify({id:m.id,result:{userAgent:'mock'}}));if(m.method==='initialized')initialized=true;if(m.method==='account/rateLimits/read'&&initialized)console.log(JSON.stringify({id:m.id,result:{rateLimits:{limitId:'codex',primary:{usedPercent:18,windowDurationMins:300,resetsAt:2000000000},secondary:{usedPercent:53,windowDurationMins:10080,resetsAt:2000000010}}}}));});

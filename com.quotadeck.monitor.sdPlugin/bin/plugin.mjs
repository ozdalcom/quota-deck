import { readUsage } from './usage.mjs';
import { render } from './render.mjs';
const args=process.argv.slice(2), arg=k=>args[args.indexOf(k)+1];
const port=Number(arg('-port')), uuid=arg('-pluginUUID'), event=arg('-registerEvent');
if(!args.includes('-port')||!args.includes('-pluginUUID')||!args.includes('-registerEvent')||!Number.isInteger(port)||port<1||port>65535) process.exit(1);
const socket=new WebSocket(`ws://127.0.0.1:${port}`);
const keys=new Map(); let data=[], status='Loading', busy=false, last=0, stopping=false;
const send=o=>{if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify(o));};
function draw(){for(const [context,key] of keys){const image='data:image/svg+xml;base64,'+Buffer.from(render(data,key.mode,status)).toString('base64'); if(key.image===image)continue; key.image=image;send({event:'setTitle',context,payload:{title:'',target:0}});send({event:'setImage',context,payload:{image,target:0}});}}
async function refresh(force=false){if(stopping||busy||!keys.size||(!force&&Date.now()-last<60000))return;busy=true;last=Date.now();try{data=await readUsage();status='';}catch(e){status=data.length?'STALE':e.message==='CLI missing'?'Install Codex':'Check login / CLI';}finally{busy=false;draw();}}
socket.addEventListener('open',()=>send({event,uuid}));
socket.addEventListener('message',({data:raw})=>{let m;try{m=JSON.parse(raw);}catch{return;}if(m.event==='willAppear'&&m.context){const id=m.action?.split('.').at(-1);keys.set(m.context,{mode:id==='fivehour'?'5h':id==='weekly'?'week':'both'});draw();refresh();}else if(m.event==='willDisappear')keys.delete(m.context);else if(m.event==='keyDown'&&keys.has(m.context))refresh(true);});
const timer=setInterval(()=>{if(keys.size){draw();refresh();}},1000);
function stop(){stopping=true;clearInterval(timer);process.exit(0);}socket.addEventListener('close',stop);socket.addEventListener('error',stop);

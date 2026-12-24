export const color = n => n < 20 ? '#ff626f' : n < 50 ? '#fbbf4b' : '#46e0a3';
export function countdown(reset,now=Date.now()) {
 if(reset===null)return 'Reset unknown';
 const mins=Math.ceil((reset-now)/60000); if(mins<=0)return 'Refreshing';
 return mins>=1440?`${Math.floor(mins/1440)}d ${Math.floor(mins%1440/60)}h`:mins>=60?`${Math.floor(mins/60)}h ${mins%60}m`:`${mins}m`;
}
const label=w=>w.minutes===300?'5 HOUR':w.minutes===10080?'WEEKLY':`${w.minutes} MIN`;
export function render(windows,mode,status='',now=Date.now()) {
 const found=mode==='5h'?windows.find(w=>w.minutes===300):mode==='week'?windows.find(w=>w.minutes===10080):null;
 const rows=mode==='both'?windows.filter(w=>[300,10080].includes(w.minutes)):found?[found]:[];
 const text=(x,y,s,size=11,fill='#d1d5db',weight=500)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`;
 let body=text(72,15,'QUOTA DECK',11,'#b0bbc9',700);
 if(!rows.length){body+=text(72,69,'—',36,'#64748b',700)+text(72,96,status||'Not reported',12)+text(72,118,'PRESS TO RETRY',9);}
 else if(rows.length===1){const w=rows[0],c=color(w.remaining); body+=text(72,29,label(w),10)+`<circle cx="72" cy="76" r="34" fill="none" stroke="#293344" stroke-width="8"/><circle cx="72" cy="76" r="34" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${w.remaining?2*Math.PI*34*w.remaining/100:0} ${2*Math.PI*34}" transform="rotate(-90 72 76)"/>`+text(72,82,`${Math.floor(w.remaining)}%`,26,c,700)+text(72,96,'LEFT',9)+text(72,129,status||countdown(w.reset,now),11);}
 else { rows.slice(0,2).forEach((w,i)=>{const y=36+i*54,c=color(w.remaining);body+=text(72,y,label(w),10)+text(72,y+19,`${Math.floor(w.remaining)}%`,22,c,700)+`<rect x="18" y="${y+24}" width="108" height="5" rx="2" fill="#293344"/><rect x="18" y="${y+24}" width="${108*w.remaining/100}" height="5" rx="2" fill="${c}"/>`+text(72,y+40,status||countdown(w.reset,now),10);}); }
 return `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="13" fill="#101722"/>${body}</svg>`;
}

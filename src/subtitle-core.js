export function parseTime(value) {
  const m = String(value).trim().match(/^(\d{1,3}):(\d{2}):(\d{2})[,.](\d{1,3})$/);
  if (!m) throw new Error("فرمت زمان نامعتبر است: " + value);
  const h=+m[1], min=+m[2], sec=+m[3], ms=+(m[4].padEnd(3,"0"));
  if (min>59 || sec>59) throw new Error("دقیقه یا ثانیه خارج از محدوده است.");
  return ((h*3600+min*60+sec)*1000)+ms;
}
export function formatTime(ms) {
  if (!Number.isFinite(ms) || ms<0) throw new Error("زمان باید عدد مثبت باشد.");
  const n=Math.round(ms), h=Math.floor(n/3600000), m=Math.floor(n%3600000/60000), s=Math.floor(n%60000/1000), x=n%1000;
  return [h,m,s].map(v=>String(v).padStart(2,"0")).join(":")+","+String(x).padStart(3,"0");
}
export function parseSRT(input) {
  const text=String(input??"").replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").trim();
  if(!text) return [];
  const blocks=text.split(/\n{2,}/), out=[];
  for(let i=0;i<blocks.length;i++){
    const lines=blocks[i].split("\n");
    const ti=lines.findIndex(line=>line.includes("-->"));
    if(ti<0) continue;
    const match=lines[ti].match(/^\s*(\d{1,3}:\d{2}:\d{2}[,.]\d{1,3})\s*-->\s*(\d{1,3}:\d{2}:\d{2}[,.]\d{1,3})(?:\s+.*)?$/);
    if(!match) throw new Error("خط زمان در بلوک "+(i+1)+" قابل خواندن نیست.");
    const start=parseTime(match[1]), end=parseTime(match[2]);
    if(end<=start) throw new Error("زمان پایان در بلوک "+(i+1)+" باید بعد از شروع باشد.");
    const caption=lines.slice(ti+1).join("\n").trim();
    if(!caption) throw new Error("متن زیرنویس در بلوک "+(i+1)+" خالی است.");
    out.push({id:out.length+1,start,end,text:caption});
  }
  if(!out.length) throw new Error("هیچ بلوک معتبر SRT پیدا نشد.");
  return out;
}
export function serializeSRT(entries) {
  return entries.map((e,i)=>(i+1)+"\n"+formatTime(e.start)+" --> "+formatTime(e.end)+"\n"+String(e.text??"").trim()).join("\n\n")+"\n";
}
export function shiftEntries(entries,delta) {
  if(!Number.isFinite(delta)) throw new Error("مقدار جابه‌جایی معتبر نیست.");
  const minStart=entries.length?Math.min(...entries.map(e=>e.start)):0;
  const safeDelta=Math.max(delta,-minStart);
  return entries.map(e=>({...e,start:e.start+safeDelta,end:e.end+safeDelta}));
}
export function validateEntries(entries) {
  const issues=[];
  entries.forEach((e,i)=>{
    if(!Number.isFinite(e.start)||!Number.isFinite(e.end)) issues.push({index:i,message:"زمان نامعتبر"});
    else if(e.start<0||e.end<0) issues.push({index:i,message:"زمان منفی"});
    else if(e.end<=e.start) issues.push({index:i,message:"پایان باید بعد از شروع باشد"});
    if(i && e.start<entries[i-1].start) issues.push({index:i,message:"ترتیب شروع‌ها به‌هم‌ریخته است"});
    if(i && e.start<entries[i-1].end) issues.push({index:i,message:"هم‌پوشانی با ردیف قبلی"});
    if(!String(e.text??"").trim()) issues.push({index:i,message:"متن خالی"});
  });
  return issues;
}
export function sortEntries(entries) { return [...entries].sort((a,b)=>a.start-b.start||a.end-b.end); }

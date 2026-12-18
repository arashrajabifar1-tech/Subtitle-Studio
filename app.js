import {parseSRT,serializeSRT,parseTime,formatTime,shiftEntries,validateEntries,sortEntries} from "./src/subtitle-core.js";
const $=id=>document.getElementById(id);
let entries=[],filename="subtitle.srt",videoURL=null,installPrompt=null;
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
function status(msg,bad=false){$("status").textContent=msg;$("status").classList.toggle("error",bad)}
function timeInput(ms){return formatTime(ms)}
function render(){
 const root=$("entries");root.innerHTML="";root.classList.toggle("empty",!entries.length);
 $("counter").textContent=fa(entries.length)+" ردیف";$("fileInfo").textContent=entries.length?filename+" · "+fa(entries.length)+" زیرنویس":"هنوز فایلی باز نشده";
 ["exportBtn","addBtn","sortBtn","clearBtn","validateBtn","rtlBtn","replaceBtn","shiftBtn"].forEach(id=>$(id).disabled=!entries.length);
 if(!entries.length){root.innerHTML='<div class="empty-state"><div class="empty-icon">字幕</div><b>زیرنویست را وارد کن</b><p>یا با «نمونه آزمایشی» ابزار را امتحان کن.</p></div>';preview();return;}
 entries.forEach((e,i)=>{
  const card=document.createElement("article");card.className="entry";card.dataset.index=i;
  const head=document.createElement("div");head.className="entry-head";
  const num=document.createElement("b");num.textContent="#"+fa(i+1);
  const del=document.createElement("button");del.className="danger-ghost";del.textContent="حذف";del.addEventListener("click",()=>{entries.splice(i,1);render();status("ردیف حذف شد")});
  head.append(num,del);
  const times=document.createElement("div");times.className="time-grid";
  [["شروع",e.start,"start"],["پایان",e.end,"end"]].forEach(([label,val,key])=>{
   const wrap=document.createElement("label");wrap.textContent=label;
   const inp=document.createElement("input");inp.type="text";inp.dir="ltr";inp.value=timeInput(val);inp.setAttribute("aria-label",label+" ردیف "+(i+1));
   inp.addEventListener("change",()=>{try{e[key]=parseTime(inp.value);preview()}catch(err){status(err.message,true);inp.value=timeInput(e[key])}});
   wrap.append(inp);times.append(wrap);
  });
  const txt=document.createElement("textarea");txt.rows=2;txt.value=e.text;txt.placeholder="متن زیرنویس…";txt.addEventListener("input",()=>{e.text=txt.value;preview()});
  card.append(head,times,txt);root.append(card);
 });
 preview();
}
function preview(){
 const v=$("video"),t=v.currentTime*1000;
 const e=entries.find(x=>t>=x.start&&t<=x.end);
 $("subtitlePreview").textContent=e?.text||"متن زیرنویس در این قسمت نمایش داده می‌شود";
}
function loadText(text,name){try{entries=parseSRT(text);filename=(name||"subtitle.srt").replace(/\.(txt|srt)$/i,"")+".srt";render();status("زیرنویس با موفقیت بارگذاری شد")}catch(e){status(e.message,true)}}
$("srtFile").addEventListener("change",async ev=>{const f=ev.target.files?.[0];if(!f)return;if(f.size>15*1024*1024){status("فایل بزرگ‌تر از ۱۵ مگابایت است.",true);return}loadText(await f.text(),f.name);ev.target.value=""});
$("newBtn").addEventListener("click",()=>{entries=[];filename="subtitle.srt";render();entries=[{id:1,start:0,end:2500,text:"متن زیرنویس فارسی"}];render();status("زیرنویس جدید ساخته شد")});
$("sampleBtn").addEventListener("click",()=>loadText("1\n00:00:01,000 --> 00:00:03,500\nسلام! به استودیو زیرنویس خوش آمدید.\n\n2\n00:00:04,000 --> 00:00:06,000\nاین یک نمونه برای آزمایش ویرایش است.\n\n3\n00:00:06,500 --> 00:00:09,000\nمی‌توانید زمان و متن را تغییر دهید.","نمونه.srt"));
$("exportBtn").addEventListener("click",()=>{try{const blob=new Blob(["\uFEFF",serializeSRT(entries)],{type:"application/x-subrip;charset=utf-8"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);status("فایل SRT آماده دریافت است")}catch(e){status(e.message,true)}});
$("addBtn").addEventListener("click",()=>{const last=entries.at(-1),start=last?last.end+250:0;entries.push({id:entries.length+1,start,end:start+2000,text:""});render();$("entries").lastElementChild?.scrollIntoView({behavior:"smooth",block:"center"})});
$("clearBtn").addEventListener("click",()=>{if(confirm("همه ردیف‌ها پاک شوند؟")){entries=[];render();status("همه ردیف‌ها پاک شدند")}});
$("sortBtn").addEventListener("click",()=>{entries=sortEntries(entries);render();status("بر اساس زمان مرتب شد")});
$("validateBtn").addEventListener("click",()=>{const issues=validateEntries(entries);status(issues.length?issues.length+" مورد نیازمند اصلاح است: "+issues.slice(0,3).map(x=>"ردیف "+(x.index+1)+": "+x.message).join("؛ "):"بررسی موفق؛ خطای زمان‌بندی پیدا نشد",!!issues.length)});
$("rtlBtn").addEventListener("click",()=>{entries=entries.map(e=>({...e,text:e.text.replace(/[\u200e\u200f]/g,"").replace(/\n/g,"\n")}));render();status("متن‌ها بدون تغییر محتوا بازنویسی شدند")});
$("replaceBtn").addEventListener("click",()=>{const q=$("searchInput").value;if(!q){status("عبارت جست‌وجو را وارد کن.",true);return}let n=0;entries=entries.map(e=>{const text=e.text.split(q).join($("replaceInput").value);if(text!==e.text)n++;return {...e,text}});render();status(n+" ردیف به‌روزرسانی شد")});
$("shiftBtn").addEventListener("click",()=>{const raw=prompt("مقدار جابه‌جایی به میلی‌ثانیه؛ مثبت = دیرتر، منفی = زودتر","500");if(raw===null)return;const d=Number(raw);if(!Number.isFinite(d)){status("عدد معتبر وارد کن.",true);return}entries=shiftEntries(entries,d);render();status("زمان همه زیرنویس‌ها "+fa(d)+" میلی‌ثانیه جابه‌جا شد")});
$("videoFile").addEventListener("change",ev=>{const f=ev.target.files?.[0];if(!f)return;if(videoURL)URL.revokeObjectURL(videoURL);videoURL=URL.createObjectURL(f);$("video").src=videoURL;$("video").load();status("ویدئو فقط برای پیش‌نمایش محلی باز شد")});
$("video").addEventListener("timeupdate",preview);
$("searchInput").addEventListener("input",()=>{const q=$("searchInput").value.toLocaleLowerCase();document.querySelectorAll(".entry").forEach(el=>{el.hidden=q&&!entries[+el.dataset.index].text.toLocaleLowerCase().includes(q)})});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installBtn").hidden=false});
$("installBtn").addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("installBtn").hidden=true});
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
render();

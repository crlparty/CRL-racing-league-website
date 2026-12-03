const m=document.getElementById("menu"),n=document.querySelector("nav");if(m&&n){m.onclick=()=>n.classList.toggle("open");n.querySelectorAll("a").forEach(a=>a.onclick=()=>n.classList.remove("open"))}
const D=window.CRL_DATA;
// CRL events use Central wall-clock time, including daylight-saving changes.
const CRL_TIME_ZONE = "America/Chicago";
const centralClock = new Intl.DateTimeFormat("en-US", {
  timeZone: CRL_TIME_ZONE,
  year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit",
  hourCycle: "h23"
});
function centralWallTimeAsUTC(instant) {
  const p = Object.fromEntries(centralClock.formatToParts(instant)
    .filter(part => part.type !== "literal").map(part => [part.type, part.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
}
function raceStart(date, series) {
  const [year, month, day] = date.split("-").map(Number);
  const wallTime = Date.UTC(year, month - 1, day, series === "trucks" ? 21 : 20, 30);
  let instant = wallTime;
  // The scheduled 20:30/21:30 times are outside DST gaps and overlaps.
  for (let attempt = 0; attempt < 3; attempt++) {
    const correction = wallTime - centralWallTimeAsUTC(instant);
    if (correction === 0) return new Date(instant);
    instant += correction;
  }
  throw new RangeError("Unable to resolve Central race time: " + date);
}

function renderStandings(series="cup"){const box=document.getElementById("standingsTable"),note=document.getElementById("standingsAudit");if(!box||!D)return;box.innerHTML='<div class="stand-row head"><span>Pos</span><span>Driver</span><span>Points</span></div>'+D.standings[series].map((r,i)=>'<div class="stand-row"><span>'+(i+1)+'</span><span>'+r[0]+'</span><strong>'+r[1]+'</strong></div>').join('');note.textContent=D.audit[series];}
document.querySelectorAll("[data-stand]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-stand]").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderStandings(b.dataset.stand)});
function renderSchedule(series="cup"){const box=document.getElementById("scheduleList");if(!box||!D)return;const now=new Date();box.innerHTML=D.schedules[series].slice(0,12).map(e=>{const d=raceStart(e[0],series),past=d<now;return '<div class="sched-row '+(past?'past':'future')+'"><time>'+d.toLocaleDateString(undefined,{month:"short",day:"numeric"})+'</time><strong>'+e[1]+'</strong><span>'+e[2]+'</span></div>'}).join('');}
document.querySelectorAll("[data-sched]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-sched]").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderSchedule(b.dataset.sched)});
let nextRaceTimer;
function nextRace(series="all"){const box=document.getElementById("nextRaceCard");if(!box||!D)return;if(nextRaceTimer)clearInterval(nextRaceTimer);const now=new Date(),names={cup:"Cup",oreilly:"O’Reilly",trucks:"Trucks"},selected=series==="all"?Object.keys(names):[series];const arr=selected.flatMap(key=>(D.schedules[key]||[]).filter(e=>e[1]!=="CRL EVENT").map(e=>({e,series:key,d:raceStart(e[0],key)}))).filter(x=>x.d>now).sort((a,b)=>a.d-b.d),x=arr[0];if(!x){box.innerHTML='<h2>'+ (series==="all"?"CRL":names[series]) +' schedule complete</h2>';return}const dateLabel=x.d.toLocaleDateString("en-US",{timeZone:CRL_TIME_ZONE,weekday:"long",month:"long",day:"numeric",year:"numeric"});const timeLabel=x.d.toLocaleTimeString("en-US",{timeZone:CRL_TIME_ZONE,hour:"numeric",minute:"2-digit",timeZoneName:"short"});box.innerHTML='<h2>'+names[x.series]+' • '+x.e[1]+'</h2><p>'+dateLabel+' • '+timeLabel+'</p><div id="countdown" class="countdown"></div>';function tick(){const el=document.getElementById("countdown");if(!el)return;const ms=x.d-new Date();if(ms<=0){clearInterval(nextRaceTimer);nextRace(series);return}const days=Math.floor(ms/864e5),hrs=Math.floor(ms%864e5/36e5),mins=Math.floor(ms%36e5/6e4),secs=Math.floor(ms%6e4/1000);el.textContent=days+'d '+hrs+'h '+mins+'m '+secs+'s'}tick();nextRaceTimer=setInterval(tick,1000)}
document.querySelectorAll("[data-next-series]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-next-series]").forEach(x=>x.classList.remove("active"));b.classList.add("active");nextRace(b.getAttribute("data-next-series"))});
document.querySelectorAll(".tabs button:not([data-stand]):not([data-sched]):not([data-next-series])").forEach(b=>b.onclick=()=>{b.parentElement.querySelectorAll("button").forEach(x=>x.classList.remove("active"));b.classList.add("active")});
renderStandings();renderSchedule();nextRace("all");

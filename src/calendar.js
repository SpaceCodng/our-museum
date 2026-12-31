// which of the twelve doors may open: each one unlocks on the 2nd of its month
export const YEAR=2027,DAY=2;
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
let skew=0,fixed=null;
// seconds since the new year began where they are. minus while it is still the 31st
let nyShift=0;export const nyTest=s=>{nyShift=s-(now()-new Date(YEAR,0,1))/1000},sinceNY=()=>(now()-new Date(YEAR,0,1))/1000+nyShift;
export const now=()=>fixed||new Date(Date.now()+skew);
export const opensOn=m=>new Date(YEAR,m-1,DAY);
export const isOpen=m=>now()>=opensOn(m);
export const nextDoor=()=>{for(let m=1;m<=12;m++)if(!isOpen(m))return m;return 0};
export const daysTo=m=>{const n=now(),a=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate());return Math.round((Date.UTC(YEAR,m-1,DAY)-a)/864e5)};
export const wait=m=>{const d=daysTo(m);return d<=0?'today':d===1?'tomorrow':`in ${d} days`};
// a preview date, only for the copy with the edit button: add #date=2027-03-02 to the address
export const preview=s=>{const q=/date=(\d{4})-(\d\d?)-(\d\d?)/.exec(s||'');if(q)fixed=new Date(+q[1],q[2]-1,+q[3],12)};
// on the website, ask the server for the time, so changing the phone's date opens nothing early
export const sync=async()=>{if(!/^https?:$/.test(location.protocol))return;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),2500),r=await fetch(location.pathname+'?t='+Date.now(),{method:'HEAD',cache:'no-store',signal:c.signal});clearTimeout(t);const d=Date.parse(r.headers.get('date'));if(d&&Math.abs(d-Date.now())>9e5)skew=d-Date.now()}catch{}};

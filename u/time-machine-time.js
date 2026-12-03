/* Local times use IANA zones, with BC's 2026 permanent-UTC-7 rule as a fallback
 * for browsers carrying older tzdata. See TIME-MACHINE.md for sources. */
(() => {
  function local(instant,city){
    let date=new Date(instant),zone=city.zone;
    if(city.utcAfter&&date.getTime()>=Date.parse(city.utcAfter.from)){date=new Date(date.getTime()+city.utcAfter.minutes*60000);zone='UTC';}
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'}).formatToParts(date).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
    const hour=Number(parts.hour),minute=Number(parts.minute),minutes=hour*60+minute,awake=city.wake<city.sleep?hour>=city.wake&&hour<city.sleep:hour>=city.wake||hour<city.sleep;
    return {hour,minute,minutes,time:parts.hour+':'+parts.minute,date:parts.year+'-'+parts.month+'-'+parts.day,day:parts.weekday+' '+parts.day+'/'+parts.month,awake,phase:hour<6||hour>=21?'night':hour<8||hour>=18?'dusk':'day',activity:!awake?'sleep':hour>=city.wake&&hour<city.wake+2?'breakfast':hour>=18||hour<city.sleep?'evening':'day'};
  }
  function instant(day,minutes){if(!/^\d{4}-\d{2}-\d{2}$/.test(day))throw new Error('Choose a date.');const date=new Date(day+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==day)throw new Error('Choose a valid date.');return new Date(date.getTime()+Math.max(0,Math.min(1439,minutes))*60000);}
  function messages(config,city,time){return config.filter(note=>{if(note.city!==city.id||note.date&&note.date!==time.date)return false;if(note.from&&note.until){const minutes=value=>{const [h,m]=value.split(':').map(Number);return h*60+m;},start=minutes(note.from),end=minutes(note.until);return start<=end?time.minutes>=start&&time.minutes<=end:time.minutes>=start||time.minutes<=end;}const [h,m]=note.at.split(':').map(Number),delta=Math.abs(time.minutes-(h*60+m));return Math.min(delta,1440-delta)<=(note.windowMinutes??20)/2;});}
  function difference(a,b){return (Date.parse(a.date+'T'+a.time+':00Z')-Date.parse(b.date+'T'+b.time+':00Z'))/3600000;}
  function scene(local,city,cycle=0){
    const phone=city.phone;if(phone){const [h,m]=phone.at.split(':').map(Number),elapsed=(local.minutes-h*60-m+1440)%1440;if(elapsed<phone.durationMinutes)return 'phone';}
    if(!local.awake)return 'sleep';if(local.minutes>=city.wake*60&&local.minutes<city.wake*60+10)return 'escape';
    const text=local.date+':'+Math.floor(local.minutes/15),seed=[...text].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);
    return ['pc','pc','idle','window'][(seed+cycle)%4];
  }
  window.TimeMachineTime={local,instant,messages,difference,scene};
})();

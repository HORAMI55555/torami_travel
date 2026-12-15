// The hosted client normally adds location.search and document.referrer automatically.
(() => {
  if (location.hostname !== 'horami55555.github.io' || window.toramiCount ||
      /\/(?:boarding-pass|studio|404)\.html$/.test(location.pathname)) return;
  const params = new URLSearchParams(location.search), clean = new URLSearchParams();
  const accepted = {
    utm_source:['instagram','pinterest','boarding_pass','google'],
    utm_campaign:['jewel_boarding_pass','visited_map','my_travel_map','travel_boards',
      'travel_gacha','travel_match','jewel_planner','sweden_winter','finland_travel','cancun','los_angeles','dream_atelier','jewel_constellation','jewel_postcard','departure_lounge','jewel_concierge']
  };
  for (const [key,list] of Object.entries(accepted)) {
    const value = params.get(key);
    if(list.includes(value)) clean.set(key,value);
  }
  const path = location.pathname.replace(/\/index\.html$/,'/');
  if(!/^\/torami_travel\/(?:[a-z0-9-]+\/)?(?:[a-z0-9-]+\.html)?$/i.test(path)) return;
  let origin='';
  try {
    const ref=new URL(document.referrer);
    if(/^https?:$/.test(ref.protocol) && ref.origin!==location.origin) origin=ref.origin;
  } catch {}
  let swap=false;
  try{
    const key='torami-lang-navigation',previous=JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    swap=previous?.to===location.pathname&&Date.now()-previous.at<15000;
    document.addEventListener('click',e=>{
      const toggle=e.target.closest('#language-toggle');
      if(toggle)try{sessionStorage.setItem(key,JSON.stringify({at:Date.now(),to:toggle.pathname||location.pathname}))}catch{}
    },true);
  }catch{}
  const pending=[];
  window.toramiCount = data => { if(pending.length < 40) pending.push(data) };
  const client=document.createElement('script');
  client.src='https://gc.zgo.at/count.js';
  client.referrerPolicy='no-referrer';
  window.goatcounter={endpoint:'https://torami-travel.goatcounter.com/count',no_onload:true,no_events:true};
  client.onload=()=>{
    const gc=window.goatcounter;
    if(typeof gc.get_data!=='function'||typeof gc.count!=='function') return;
    const data=gc.get_data;
    gc.get_data=(vars={})=>{
      const {s,b}=data({});
      if(vars.event) return /^torami-[a-z0-9_/-]{1,110}$/i.test(vars.path)
        ? {s,b,e:true,p:vars.path,t:vars.title,r:'',q:''} : {p:null};
      return {s,b,e:false,p:path,t:'TORAMI TRAVEL · '+path.split('/').pop().replace('.html',''),r:origin,q:clean.size?'?'+clean:''};
    };
    window.toramiCount=v=>{
      if(swap && /_view(?:-|$)/.test(v.path))return;
      try{gc.count(v)}catch{}
    };
    if(!swap)window.toramiCount({});
    pending.splice(0).forEach(window.toramiCount);
  };
  document.head.append(client);
})();

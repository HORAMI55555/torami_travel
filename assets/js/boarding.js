// All personal data is local. Only the explicitly constructed public fields travel.
(() => {
'use strict';
const key='torami-boarding-passes-v1', globe='assets/torami-crystal/icons/globe-108.webp';
const themes=[['aquamarine','Aquamarine','アクアマリン','#166c80'],['emerald','Emerald','エメラルド','#146752'],['champagne','Champagne','シャンパン','#83642d'],['rose-quartz','Rose Quartz','ローズクォーツ','#995c75'],['amethyst','Amethyst','アメジスト','#695080']];
const styles=['Dream Escape','City Break','Slow Travel','Adventure','Solo Journey','Weekend Trip'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const str=(v,n)=>typeof v==='string'&&v.length<=n&&!/[\x00-\x1f<>\u202a-\u202e\u2066-\u2069]/.test(v);
const date=s=>str(s,10)&&/^\d{4}-\d\d-\d\d$/.test(s)&&s.slice(0,4)!=='0000'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const day=s=>Date.parse(s)/86400000;
const validDates=v=>(!v.start||date(v.start))&&(!v.end||date(v.end)&&date(v.start)&&v.end>=v.start&&day(v.end)-day(v.start)+1===v.days);
const editions=['Dream Ticket','Upcoming Ticket','Memory Ticket','Anniversary Ticket','Winter Wonder','Summer Escape','Aurora Journey','Christmas Journey','Sakura Journey'];
const fields={edition:v=>editions.includes(v),to:v=>places.has(v),color:v=>themes.some(c=>c[0]===v),style:v=>styles.includes(v),origin:v=>str(v,38),name:v=>str(v,36),start:v=>v===''||date(v),end:v=>v===''||date(v),days:v=>Number.isInteger(v)&&v>=0&&v<=3660};
const allow=(v,rules)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).every(k=>Object.hasOwn(rules,k)&&rules[k](v[k]));
const ok=v=>allow(v,fields)&&v.to&&v.color&&v.style&&validDates(v);
let places=new Map(),t,track=()=>{},serial=0;
function configure({cities,localize,analytics}){
 t=localize;track=analytics||track;
 places=new Map(window.TORAMI_DATA.destinations.map(d=>[d.id,{en:d.en,ja:d.ja,url:'countries/'+encodeURIComponent(d.id)+'.html'}]));
 for(const c of cities)places.set(c.countryId+'~'+c.id,{en:c.en,ja:c.ja,parent:c.countryId,url:'city.html?'+new URLSearchParams({country:c.countryId,city:c.id})});
}
function valid(rows){
 return Array.isArray(rows)&&rows.length<=1500&&rows.every(row=>allow(row,{plan:v=>str(v,100),title:v=>str(v,100),id:v=>Number.isSafeInteger(v)&&v>0&&v<=999999999,created:v=>Number.isSafeInteger(v)&&v>=0,ticket:ok})&&row.id&&row.created&&row.ticket)&&new Set(rows.map(r=>r.id)).size===rows.length
}
function read(){
 const rows=JSON.parse(localStorage.getItem(key)??'[]');
 if(!valid(rows))throw Error('Invalid collection');
 return rows
}
function save(rows){if(!valid(rows))throw Error('Invalid collection');localStorage.setItem(key,JSON.stringify(rows))}
const label=p=>t(p.ja,p.en);
function countdown(v){
 if(!v.start)return '';
 const now=new Date(),diff=day(v.start)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
 return diff===0?t('今日出発','Today'):diff<0?t('思い出の旅','Past journey'):t('出発まであと'+diff+'日',diff+(diff===1?' day to go':' days to go'))
}
function pretty(s){return s?new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s)).toUpperCase():'TBD'}
function encode(v){
 if(!ok(v))throw Error();
 return '#v1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v)))).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'')
}
function decode(hash){
 if(!/^#v1\.[\w-]{1,900}$/.test(hash))throw Error();
 const json=atob(hash.slice(4).replaceAll('_','/').replaceAll('-','+'));
 const v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(json,c=>c.charCodeAt(0))));
 if(!ok(v))throw Error();return v
}
async function qr(url){
 if(url.length>700)throw Error();
 const {default:make}=await import('./qrcode-2.0.4.js');
 const code=make(0,'M');code.addData(url,'Byte');code.make();
 const n=code.getModuleCount();let path='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))path+='M'+x+' '+y+'h1v1h-1z';
 return `<svg x="126" y="606" width="108" height="108" viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="${n+8}" height="${n+8}" fill="white"/><path d="${path}" fill="#062434"/></svg>`
}
// Geometry follows the supplied 360px specimen. Everything below the perforation
// shares the same coordinate system as the two semicircular cutouts.
function ticket(v,id='',code=''){
 const facets={
 'aquamarine':['#0a526d','#14667a','#145773','#176475','#145773','.15','.20','.6'],
 'emerald':['#042e39','#05604f','#034d42','#135e4c','#093340','.34','.29','.88'],
 'champagne':['#634023','#765323','#654726','#80562c','#714e35','.12','.58','.78'],
 'rose-quartz':['#783450','#973a5a','#873f63','#8a405f','#753958','.21','.36','.87'],
 'amethyst':['#382466','#68458a','#472d70','#624e9b','#3b2a61','.43','.19','.72']
 }[v.color]||['#145773','#14667a','#145773','#14667a','#145773','.15','.2','.7'];
 const uid='bp'+(++serial),p=v.example?{ja:'ストックホルム',en:'Stockholm'}:places.get(v.to),ink=themes.find(c=>c[0]===v.color)?.[3]||themes[0][3];
 const dateText=v.start?pretty(v.start):t('いつか、心が決まったら','When the time is right');
 const passenger=v.name||(v.example?'YOUR NAME':t('未来のわたしへ','To my future self'));
 const number=id?String(id).padStart(2,'0'):(v.edition||'Dream Ticket');
 // The ornament stays within the paper's right margin and the gap above the perforation.
 const jewel=editions.indexOf(v.edition);
 const flake=Array.from({length:6},(_,i)=>`<path transform="rotate(${60*i})" d="M0 0V-11M-3 -9L0 -6L3 -9"/>`).join('');
 const star='<path d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9Z"/>';
 const motif=[
 '','','',
 '<g stroke="#b68c52" stroke-width="1.4" fill="none"><circle cx="-6" r="10"/><circle cx="6" r="10"/></g>',
 `<g stroke="#5492b6" fill="none" stroke-width="1.15">${flake}<g transform="translate(-22 -8) scale(.55)">${flake}</g></g>`,
 '<g stroke="#1a9ca7" fill="none" stroke-width="1.35"><path d="M-35 0q7 -6 14 0t14 0t14 0t14 0m-47 6q6 -5 12 0t12 0t12 0"/><circle cx="-4" cy="-10" r="5" fill="#ffdb84" stroke="none"/></g>',
 `<path fill="url(#${uid}sky)" d="M-80 5Q-50 -25 -30 -8T20 -15V2Q-12 20 -34 6T-80 5"/>`,
 `<g fill="#16554b">${star}<g fill="#ba8e40" transform="translate(-18 2) scale(.76)">${star}</g><g transform="translate(13 -9) scale(.55)">${star}</g><circle fill="#a44256" cx="11" cy="5" r="3"/></g>`,
 `<g fill="#eca7be" stroke="#d988a1" stroke-width=".4">${[0,72,144,216,288].map(n=>`<path transform="rotate(${n})" d="M0 0Q-8 -8 -2 -13L0 -11L2 -13Q8 -8 0 0Z"/>`).join('')}<circle r="3" fill="#fff8ec"/><path d="M-31 -4Q-26 -11 -18 -5Q-24 1 -31 -4Z"/></g>`
 ][jewel]||'';
 const ctx=document.createElement('canvas').getContext('2d');
 function text(value,x,y,size,max=320,end=false,sans=false,spacing=0,fill='#174759',italic=false){
  const family=sans?'Photomi DM':'Photomi Cormorant';
  ctx.font=`${size}px "${family}", serif`;
  const scale=Math.min(1,max/Math.max(1,ctx.measureText(value).width+spacing*value.length));
  return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size*scale}" letter-spacing="${spacing*scale}" font-family="${family},${sans?'sans-serif':'serif'}" font-style="${italic?'italic':'normal'}" text-anchor="${end?'end':'start'}">${esc(value)}</text>`
 }
 const cap=(str,x,y,right=false)=>text(str,x,y,10,144,right,true,1.9,ink);
 function place(value,x,right){
  const parts=Array.from(value);
  if(parts.length<=14)return text(value,x,124,25,129,right);
  const sep=parts.reduce((best,c,i)=>c===' '&&Math.abs(i-parts.length/2)<Math.abs(best-parts.length/2)?i:best,0)||Math.ceil(parts.length/2);
  return text(parts.slice(0,sep).join(''),x,111,17,128,right)+text(parts.slice(sep).join('').trim(),x,129,17,128,right)
 }
 const origin=Array.from(places.values()).find(c=>v.origin&&[c.en,c.ja].some(s=>s?.toLowerCase()===v.origin.toLowerCase()));
 const h=code?746:596;
 return `<svg class="bp-paper" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${h}" width="360" height="${h}" role="img" aria-label="${esc([v.origin,p?.en,passenger,dateText,v.style].join(' · '))}">
 <defs><linearGradient id="${uid}sky" x2="1" y2=".25"><stop stop-color="#c4f7e4"/><stop offset=".45" stop-color="#43b7b4"/><stop offset=".75" stop-color="#9381d5"/><stop offset="1" stop-color="#f5faff"/></linearGradient>
 <linearGradient id="${uid}shine" x2="0" y2="1"><stop stop-color="#fffffa" stop-opacity=".65"/><stop offset=".12" stop-color="#defbff" stop-opacity=".15"/><stop offset=".28" stop-color="#fff" stop-opacity=".04"/><stop offset=".72" stop-color="#0f264e" stop-opacity=".16"/><stop offset="1" stop-color="#aeffff" stop-opacity=".28"/></linearGradient>
 <linearGradient id="${uid}band" x2="1" y2="${facets[5]}">${[0,facets[6],(+facets[6]+ +facets[7])/2,facets[7],1].map((offset,i)=>`<stop offset="${offset}" stop-color="${facets[i]}"/>`).join('')}</linearGradient>
 <linearGradient id="${uid}pearl" x2=".95" y2=".85"><stop stop-color="#fffef7"/><stop offset=".58" stop-color="#fcfbf9"/><stop offset="1" stop-color="#f1f3fa"/></linearGradient>
 <pattern id="${uid}dot" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".68" fill="#367d86" fill-opacity=".085"/></pattern>
 <pattern id="${uid}bars" width="27" height="40" patternUnits="userSpaceOnUse"><path fill="#355d6b" d="M0 0h2v40H0z M4 0h1v40H4z M8 0h3v40H8z M12 0h1v40H12z M16 0h4v40H16z M23 0h1v40H23z"/></pattern>
 <clipPath id="${uid}edge"><path d="M15 0H345Q360 0 360 15V430a12 12 0 0 0 0 24V${h-15}q0 15-15 15H15Q0 ${h} 0 ${h-15}V454a12 12 0 0 0 0-24V15Q0 0 15 0Z"/></clipPath>
 </defs><g clip-path="url(#${uid}edge)">
 <rect width="360" height="100%" fill="url(#${uid}pearl)"/><rect width="360" height="100%" fill="url(#${uid}dot)"/>
 <rect width="360" height="59" fill="url(#${uid}band)"/><path d="M0 0H360L260 9 125 4 0 28Z" fill="#fff" opacity=".13"/><path d="M0 55L100 40 194 59H0Z M230 0H320L270 30Z" fill="#d4baff" opacity=".09"/><rect width="360" height="59" fill="url(#${uid}shine)"/><path d="M4 9Q110 ${+facets[6]*23} 185 5T356 10" stroke="#fff" fill="none" opacity=".38"/><path d="M1 57Q190 46 359 57" stroke="#ccf4ff" fill="none" opacity=".28"/><image href="${globe}" x="19" y="18" width="24" height="24"/>
 ${text('TORAMI TRAVEL',49,35,16,174,false,false,.65,'white')}
 ${text('BOARDING PASS',340,25,10.5,114,true,true,1.2,'white')+text(t('旅の記念搭乗券','Souvenir ticket'),340,41,10,110,true,true,.5,'white')}
 ${cap(v.origin?'FROM':'JOURNEY',21,92)+cap('TO',339,92,true)}
 ${place(origin?.en||v.origin||t('夢の旅へ','Adventure'),21,false)+place(p?.en||'',339,true)}
 ${text(origin?.ja||'',21,150,12,145,false,true)+text(p?.ja||'',339,150,12,150,true,true)}
 <path d="M145 118h70" stroke="#549baa" stroke-dasharray="3 3"/><path fill="#208c9d" d="M165 117l5-1-2-5h2l5 5h5l-4-10h2l8 10h6q7 2 0 4h-6l-8 10h-2l4-10h-5l-5 5h-2l2-5-5-1z"/>
 <path stroke="${ink}" opacity=".35" d="M20 174H340"/>
 ${v.edition?text((['◇','✧','◇','✧','❄','☼','✧','✦','✿'][editions.indexOf(v.edition)]||'◇')+' '+v.edition,21,73,9,310,false,true,.8,ink):''}
 ${cap('PASSENGER',21,203)+text(passenger,21,236,26,316,false,false,1.4)}
 ${cap('DEPARTURE',21,272)+cap('DURATION',185,272)}
 ${text(dateText,21,301,22,155)+text(v.days?v.days+(v.days===1?' DAY':' DAYS'):t('心のままに','At your own pace'),185,301,22,150)}
 ${cap(id?'JOURNEY':'EDITION',21,337)+cap('TRAVEL STYLE',185,337)}
 ${text(number,21,367,23,148)+text(v.style,185,367,23,156)}
 <g transform="translate(313 409)">${motif}</g>
 ${text('The world is waiting for you.',21,416,21,205,false,false,0,'#174759',true)}
 <path stroke="#9bb3b7" stroke-width="1.4" stroke-dasharray="6 4" d="M12 442H348"/>
 ${cap('PASSENGER',21,470)+cap('DEPARTURE',185,470)}
 ${text(passenger,21,497,18,152)+text(dateText,185,497,18,150)}
 <rect x="21" y="520" width="318" height="38" fill="url(#${uid}bars)"/>
 ${text('TORAMI · '+(id?'JOURNEY ':'')+number,21,574,9,144,false,true,1)+text(t('記念用・航空券ではありません','Souvenir only · Not valid for travel'),339,574,9,170,true,true)}
 ${text(t('装飾バーコード・読取不可','Decorative barcode · Not scannable'),21,588,8,250,false,true)}
 ${code?code+text(t('共有用 QR · 搭乗券を開く','Scan to open this keepsake'),111,730,10,165,false,true):''}
 </g></svg>`
}
async function inline(src){
 const response=await fetch(src,{referrerPolicy:'no-referrer'});if(!response.ok)throw Error();
 const data=await response.blob();
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(data)})
}
async function png(node,target,story=false){
 const svg=node.cloneNode(true),h=svg.viewBox.baseVal.height;
 const [icon,serif,sans]=await Promise.all([globe,'assets/launch/fonts/cormorant.woff','assets/launch/fonts/dm-sans.woff'].map(inline));
 svg.querySelector('image').setAttribute('href',icon);
 const style=document.createElementNS(svg.namespaceURI,'style');
 style.textContent=`@font-face{font-family:"Photomi Cormorant";src:url("${serif}") format("woff")}@font-face{font-family:"Photomi DM";src:url("${sans}") format("woff")}`;
 svg.prepend(style);
 const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=h*4;
 svg.setAttribute('width',canvas.width);svg.setAttribute('height',canvas.height);
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
 await img.decode();
 const c=canvas.getContext('2d');
 if(story){
  canvas.width=1080;canvas.height=1920;
  const g=c.createLinearGradient(0,0,880,1920);g.addColorStop(0,'#ace3e7');g.addColorStop(.53,'#e5fbfc');g.addColorStop(1,'#c9bee4');c.fillStyle=g;c.fillRect(0,0,1080,1920);
  const w=Math.min(940,1690*360/h);c.drawImage(img,(1080-w)/2,(1920-w*h/360)/2,w,w*h/360)
 }else c.drawImage(img,0,0);
 const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));if(!blob)throw Error();
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.download=target;a.href=url;
 a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function outputs(shared=false){
 return `<div class="bp-actions"><button type="button" data-bp="png">${shared?t('共有画像','Shared image'):t('私用画像','Private image')} · PNG</button><button type="button" data-bp="story">Story · 9:16</button><button type="button" data-bp="print">${t('印刷・PDF保存','Print / PDF')}</button></div><p role="status" class="bp-msg"></p>`
}
function bindOutputs(box,shared=false,url=''){
 const status=box.querySelector('.bp-msg');
 box.onclick=async e=>{
  const b=e.target.closest('[data-bp]');if(!b)return;
  const op=b.dataset.bp,svg=box.querySelector('.bp-paper');
  try{
   if(op==='png'||op==='story'){
    b.disabled=true;await png(svg,(shared?'TORAMI-Shared':'TORAMI-Private')+(op==='story'?'-Story':'')+'.png',op==='story');track('pass_export',shared?'public_png':'private_png');
    status.textContent=t('画像が開いたら、長押しで保存できます。','If the image opens, touch and hold to save.')
   }else if(op==='print'){
    if(document.querySelector('#bp-print'))return;
    const holder=document.createElement('div');holder.id='bp-print';
    // Move only the selected SVG. IDs in other previews must not shadow print defs.
    const copy=svg.outerHTML.replaceAll(/bp(\d+)(shine|band|pearl|dot|bars|edge|sky)/g,'printbp$1$2');
    holder.innerHTML=copy;document.body.append(holder);document.body.classList.add('bp-printing');
    const reset=()=>{holder.remove();document.body.classList.remove('bp-printing');window.removeEventListener('afterprint',reset)};
    window.addEventListener('afterprint',reset,{once:true});
    
    try{await document.fonts.ready;window.print();track("pass_print_dialog")}catch(err){reset();throw err}
   }else if(op==='copy'){
    await navigator.clipboard.writeText(url);status.textContent=t('リンクをコピーしました','Link copied');track('pass_share','copy')
   }else if(op==='send'){
    await navigator.share({title:'The Jewel Boarding Pass',url});track('pass_share','native')
   }
  }catch(err){
   if(err.name==='AbortError')return;
   if(op==='copy'||op==='send'){
    const input=box.querySelector('[readonly]');input.hidden=false;input.select();status.textContent=t('リンクを選択してコピーしてください。','Select and copy this link.')
   }else status.textContent=t('出力できませんでした。再読み込みするか、Safariの印刷からPDFに保存してください。','Export failed. Reload or use Print to save as PDF.')
  }finally{b.disabled=false}
 }
}
function mount(panel,trips){
 let editing=null,rev=0;
 panel.innerHTML=`<div data-no-translate class="bp-wrap">
 <div class="bp-intro"><small>✧　 YOUR NEXT JOURNEY 　✧</small><h2>The Jewel Boarding Pass</h2><p>${t('いつか行きたい場所へ、あなただけの搭乗券を。','A keepsake for the places you dream of.')}</p></div>
 <div class="bp-grid"><div class="bp-live"><div id="bp-view"></div><div id="bp-private" hidden>${outputs()}</div></div>
 <div><form class="bp-form" id="bp-form" novalidate><h3>${t('かんたん発券','Quick Create')}</h3>
 <label>${t('目的地を検索','Find a destination')}<input name="find" type="search" placeholder="${t('国・都市名','Country or city')}"></label>
 <label>${t('目的地（必須）','To (required)')}<select name="to" required></select></label>
 <label>${t('ニックネーム（任意）','Nickname (optional)')}<input name="passenger" maxlength="36" autocomplete="off" placeholder="YOUR NAME"></label>
 <fieldset><legend>${t('宝石カラー','Jewel colour')}</legend>${themes.map(([id,en,ja,color],i)=>`<label style="--stone:${color}"><input type="radio" name="color" value="${id}" ${i?'':'checked'}><span>${t(ja,en)}</span></label>`).join('')}</fieldset>
 <p>${t('日付未定なら、そのままDream Ticketに。','Dates undecided? Start with a Dream Ticket.')}</p><details id="bp-options"><summary>${t('詳細設定・保存した計画','Details & saved plans')}</summary>
 ${trips.length?`<label>${t('保存した計画から入力','Fill from a saved plan')}<select id="bp-plans"><option value="">${t('旅行を選択','Choose a trip')}</option>${trips.map((p,i)=>`<option value="${i}">${esc(p.title)}</option>`).join('')}</select></label>`:''}
 <label>${t('旅行名（私用）','Journey title · private')}<input name="triptitle" maxlength="100"></label>
 <label>Edition<select name="edition">${editions.map(v=>`<option>${v}</option>`).join('')}</select></label>
 <label>${t('出発地','From')}<input name="origin" maxlength="38" placeholder="${t('出発地または未定','Place or TBD')}"></label>
 <div class="bp-pair"><label>${t('出発日','Departure')}<input type="date" name="start"></label><label>${t('帰国日','Return')}<input type="date" name="end"></label></div>
 <label>${t('または日数（日付未定でも入力可）','Or duration in days')}<input type="number" min="1" max="3660" step="1" name="days" placeholder="TBD"></label>
 <label>${t('旅のスタイル','Travel style')}<select name="style">${styles.map(v=>`<option>${v}</option>`).join('')}</select></label>
 </details>
 <p id="bp-error" role="alert"></p><div class="bp-actions"><button type="button" id="bp-jump">${t("確認","Preview")}</button><button id="bp-save">${t('搭乗券を保存','Save ticket')}</button><button type="reset">${t('新規作成','New ticket')}</button></div><p role="status" id="bp-status"></p>
 </form><section class="bp-form" id="bp-share"><h3>${t('共有する情報','What to share')}</h3>
 <p>${t('目的地・色・スタイルを共有します。追加で含めたい情報だけ選択してください。','Destination, colour and style are shared. Include optional details below.')}</p>
 ${[['origin','出発地','Origin'],['name','名前','Name'],['dates','日程・日数','Dates and duration']].map(([k,j,e])=>`<label><input type="checkbox" id="bp-${k}">${t(j,e)}</label>`).join('')}
 <p>${t('リンクとQRは暗号化されません。受け取った人は内容を読み、コピー・再共有できます。配布後は取り消せません。','Links and QR codes are not encrypted. Recipients can read, copy and reshare. Shared copies cannot be revoked.')}</p>
 <button id="bp-make">${t('共有用を作る','Create shared version')}</button></section></div></div>
 <section id="bp-public" hidden></section>
 <section class="bp-form" id="bp-shelf"><h3>${t('保存した搭乗券','My boarding passes')}</h3><label>Ticket Wallet<input id="wallet-query" type="search" placeholder="${t('旅行名・旅先・宝石色','Title, destination or colour')}"></label><select id="bp-sort"  aria-label="${t('並び替え','Sort')}"><option value="recent">${t('作成日順','Newest first')}</option><option value="date">${t('出発日順','Departure')}</option></select><div id="bp-list"></div></section></div>`;
 const $=s=>panel.querySelector(s),form=$('#bp-form'),f=form.elements,output=$('#bp-public'),fail=$('#bp-error'),status=$('#bp-status');
 const entries=[...places].sort((a,b)=>label(a[1]).localeCompare(label(b[1]),t('ja','en')));
 function destinations(value=''){
  const q=f.find.value.trim().toLowerCase(),matches=entries.filter(([id,p])=>[id,p.ja,p.en].join(' ').toLowerCase().includes(q));
  f.to.innerHTML=`<option value="">${matches.length?t('目的地を選択','Choose a destination'):t('該当なし','No matches')}</option>`+matches.map(([id,p])=>`<option value="${esc(id)}">${esc(label(p)+(p.parent?' · '+label(places.get(p.parent)):''))}</option>`).join('');
  if(places.has(value))f.to.value=value;else if(q&&matches.length===1)f.to.selectedIndex=1
 }
 function readForm(){
  return {edition:f.edition.value,to:f.to.value,style:f.style.value,color:f.color.value,origin:f.origin.value.trim(),name:f.passenger.value.trim(),start:f.start.value,end:f.end.value,days:Number(f.days.value)}
 }
 function hide(){rev++;output.hidden=true;output.replaceChildren()}
 function render(){
  hide();status.textContent='';
  const v=readForm(),valid=!!ok(v)&&!f.days.validity.badInput;
  fail.textContent=valid||!v.to?'':t('日付の順序・日数（1〜3660日）と入力文字を確認してください。','Check dates, duration (1–3660 days) and text.');
  if(!valid&&v.to)$("#bp-options").open=true;
  const example={origin:'Tokyo',example:true,style:'Dream Escape',color:v.color,start:'2027-06-18',days:7};
  $('#bp-view').innerHTML=valid?ticket(v,editing)+`<p>${countdown(v)}</p>`:`<p>${t('デザイン見本・未保存','Example · not saved')}</p>`+ticket(example,1);
  $('#bp-private').hidden=!valid;$('#bp-make').disabled=!valid;
 }
 function dates(){
  f.days.readOnly=!!f.end.value;
  if(f.end.value)f.days.value=f.start.value&&f.end.value>=f.start.value?day(f.end.value)-day(f.start.value)+1:'';
 }
 function fill(v={},id=null){
  form.dataset.editing=id||'';
  editing=id;f.triptitle.value=v.triptitle||"";f.edition.value=v.edition||(v.start?editions[1]:editions[0]);f.find.value='';destinations(v.to);f.passenger.value=v.name||'';f.origin.value=v.origin||'';
  f.start.value=v.start||'';f.end.value=v.end||'';f.days.value=v.days||'';f.style.value=v.style||styles[0];f.color.value=v.color||themes[0][0];
  panel.querySelectorAll('#bp-share input').forEach(c=>c.checked=false);
  if($('#bp-plans'))$('#bp-plans').value=v.plan?String(trips.findIndex(p=>p.id===v.plan)):'';
  $('#bp-save').textContent=id?t('変更を保存','Update ticket'):t('搭乗券を保存','Save ticket');
  dates();render()
 }
 const problem=t('保存情報を確認してください。空き容量やブラウザの保存設定もご確認ください。','Check your saved data, browser permissions and available space.');
 function list(){
  try{
   const rows=read().sort((a,b)=>$('#bp-sort').value==='date'?(a.ticket.start||'~').localeCompare(b.ticket.start||'~'):b.created-a.created);
   const query=$('#wallet-query').value.toLowerCase();
   const filtered=rows.filter(({id,title,ticket:v})=>[title,v.name,v.color,v.edition,places.get(v.to)?.ja,places.get(v.to)?.en].join(' ').toLowerCase().includes(query));
   cap=Math.min(cap,Math.max(12,Math.ceil(filtered.length/12)*12));
   $('#bp-list').innerHTML=filtered.slice(cap-12,cap).map(({id,title,ticket:v})=>`<article data-id="${id}" style="--stone:${themes.find(x=>x[0]===v.color)[3]}"><button type="button" data-task="view" class="wallet-open"><div class="wallet-thumb">${ticket(v,id)}</div><strong>${esc(label(places.get(v.to)))}</strong><small>${esc(v.edition||'Dream Ticket')} · ${themes.find(x=>x[0]===v.color)[1]}</small><small>${esc(title)} ${v.start?pretty(v.start):''}</small></button></article>`).join('')||`<p>${query?t('該当する搭乗券はありません。','No matches. Try a different search.'):t('日付が決まる前から、最初の一枚を。','Create your first ticket, even before you set a date.')}</p>`;
   $('#bp-shelf .range').textContent=(filtered.length?(cap-11)+'–'+Math.min(cap,filtered.length):'0')+t(' / ',' of ')+filtered.length+t('枚',' tickets')+(query?t(' · 全',' · total ')+rows.length:'');
   $('#bp-more').hidden=filtered.length<=cap;$('#bp-prev').hidden=cap===12;
  }catch{$('#bp-list').textContent=problem}
 }
 const nextId=rows=>rows.reduce((n,r)=>Math.max(r.id+1,n),1);
 form.oninput=e=>{
  if(e.target===f.find)destinations();
  if(e.target===f.start||e.target===f.end)dates();
  render()
 };
 $('#bp-jump').onclick=()=>{if(ok(readForm()))$('#bp-view').scrollIntoView({block:'start'});else fail.textContent=t('目的地・日付を確認してください。','Check destination and dates.')};
 form.onreset=e=>{e.preventDefault();fill()};
 if($('#bp-plans'))$('#bp-plans').onchange=e=>{
  const trip=trips[e.target.value];if(!trip)return;
  fill({to:trip.country,start:trip.start,end:trip.end,plan:trip.id,triptitle:trip.title,edition:trip.end&&day(trip.end)<Math.floor(Date.now()/86400000)?editions[2]:trip.start?editions[1]:editions[0]});
  status.textContent=t('計画から読み込みました。元の計画は変更されません。','Copied from plan. Your plan is unchanged.')
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const v=readForm();if(!ok(v)||f.days.validity.badInput){fail.textContent=t('目的地・日付・入力内容を確認してください。','Check destination, dates and other fields.');return}
  try{
   const rows=read(),old=rows.find(x=>x.id===editing);
   if(editing&&!old)throw Error();
   const id=old?.id||nextId(rows);
   if(old)old.ticket=v;else rows.push({id,created:Date.now(),ticket:v});
   const record=rows.find(r=>r.id===id);record.title=f.triptitle.value.trim();record.plan=trips[$('#bp-plans')?.value]?.id||'';
   save(rows);if(!old){cap=12;$('#wallet-query').value='';$('#bp-sort').value='recent'}fill({...v,triptitle:record.title,plan:record.plan},id);list();
   if(!old){track('pass_created');const paper=$('#bp-view');paper.classList.remove('issuing');void paper.offsetWidth;paper.classList.add('issuing');clearTimeout(paper.issueTimer);paper.issueTimer=setTimeout(()=>paper.classList.remove('issuing'),760);paper.scrollIntoView({block:'start'})}status.textContent=t('このブラウザに保存しました。','Saved in this browser.')
  }catch{fail.textContent=problem}
 };
 let cap=12;
 $('#bp-list').insertAdjacentHTML('beforebegin','<p class="range" role="status"></p>');
 $('#bp-list').insertAdjacentHTML('afterend','<button id="bp-more" hidden>'+t('次へ','Next')+'</button>');
 $('#bp-more').insertAdjacentHTML('beforebegin',`<button type="button" id="bp-prev">${t('前へ','Previous')}</button>`);
 $('#bp-more').onclick=()=>{cap+=12;list();$('#bp-shelf').scrollIntoView()};
 $('#bp-prev').onclick=()=>{cap-=12;list();$('#bp-shelf').scrollIntoView()};
 $('#bp-private').insertAdjacentHTML('afterend','<div id="wallet-tools"></div>');
 const leave=()=>{$('.bp-wrap').classList.remove('viewing');$('#wallet-tools').replaceChildren()};
 $('#wallet-tools').onclick=e=>{
   const k=e.target.dataset.action;if(!k)return;
   if(k==='list'){leave();$('#bp-shelf').scrollIntoView();return}
   if(k==='edit'){leave();form.scrollIntoView();return}
   if(k==='share'){$('#bp-share').scrollIntoView();return}
   if(k==='delete'||k==='copy')operate(k,editing);
 };

 $('#wallet-query').oninput=()=>{cap=12;list()};
 $('#bp-sort').onchange=()=>{cap=12;list()};
 $('#bp-list').onclick=e=>{
  const button=e.target.closest('[data-task]');if(!button)return;
  operate(button.dataset.task,Number(button.closest('article').dataset.id))
 };
 function operate(task,id){
  try{
   const rows=read(),row=rows.find(x=>x.id===id);
   if(!row)throw Error();
   if(task==='delete'){
    if(!confirm(t('この搭乗券を削除しますか？','Delete this ticket?')))return;
    save(rows.filter(x=>x.id!==id));leave();if(editing===id)fill();list();$('#bp-shelf').scrollIntoView();return
   }
   if(task==='copy'){row.id=nextId(rows);const source=read();source.push({...row,created:Date.now()});save(source);cap=12;$('#wallet-query').value='';$('#bp-sort').value='recent';list();track('pass_created','copy')}
   fill({...row.ticket,triptitle:row.title,plan:row.plan},row.id);
   $('.bp-wrap').classList.add('viewing');
   $('#wallet-tools').innerHTML=`<div class="bp-actions"><button data-action="list">‹ Wallet</button><button data-action="share">${t('QR共有','Share QR')}</button><a href="my-trip.html?pass=${row.id}&amp;place=${encodeURIComponent(row.ticket.to)}&amp;lang=${t('ja','en')}#planner">${t('旅行計画','Trip plan')}</a><button data-action="edit">${t('編集','Edit')}</button><button data-action="copy">${t('複製','Duplicate')}</button><button data-action="delete" style="color:#842040">${t('削除','Delete')}</button></div>`;
   $('.bp-grid').scrollIntoView({block:'start'})
  }catch{alert(problem)}
 };
 bindOutputs($('.bp-live'));
 $('#bp-share').onchange=hide;
 $('#bp-make').onclick=async()=>{
  const v=readForm();if(!ok(v))return;
  const shared={edition:v.edition,to:v.to,color:v.color,style:v.style};
  if($('#bp-name').checked&&v.name)shared.name=v.name;
  if($('#bp-origin').checked&&v.origin)shared.origin=v.origin;
  if($('#bp-dates').checked)Object.assign(shared,{start:v.start,days:v.days});
  const version=++rev;output.hidden=false;output.textContent=t('QRを作成中…','Preparing QR…');
  try{
   const url=new URL('boarding-pass.html?lang='+t('ja','en')+encode(shared),document.baseURI).href;
   const code=await qr(url);if(version!==rev)return;
   output.innerHTML=`<h3>${t('共有用プレビュー','Shared preview')}</h3><p>${t('リンクと画像には、この内容だけが含まれます。','Only these details will be shared.')}</p>${ticket(shared,null,code)}${outputs(true)}<div class="bp-actions"><button data-bp="copy">${t('リンクをコピー','Copy link')}</button>${navigator.share?`<button data-bp="send">${t('共有','Share')}</button>`:''}</div><input aria-label="URL" readonly hidden value="${esc(url)}">`;
   bindOutputs(output,true,url);output.scrollIntoView({block:'start'});track('pass_preview')
  }catch{if(version===rev)output.textContent=t('QRを作れませんでした。共有項目を減らすか、再読み込みしてください。','Could not build QR. Share fewer details or reload.')}
 };
 fill();list();
 const q=new URLSearchParams(location.search),plan=trips.findIndex(x=>x.id===q.get('plan'));
 if(themes.some(x=>x[0]===q.get('theme')))fill({color:q.get('theme')}); if(plan>=0){$('#bp-plans').value=plan;$('#bp-plans').dispatchEvent(new Event('change'));if(q.get('edition')==='memory'){f.edition.value=editions[2];render()}}
 else if(places.has(q.get('place')))fill({to:q.get('place'),color:f.color.value,edition:q.get('edition')==='memory'?editions[2]:editions[0]});
 if(q.has('ticket'))try{const row=read().find(r=>String(r.id)===q.get('ticket'));if(row)fill({...row.ticket,triptitle:row.title,plan:row.plan},row.id)}catch{}
 form.addEventListener('resume-edit',()=>{const id=form.dataset.editing;editing=id?read().find(x=>String(x.id)===id)?.id:null;dates();render();if(editing)$('#bp-save').textContent=t('変更を保存','Update ticket')});
 document.fonts.ready.then(()=>{if(form.isConnected&&!editing&&!f.to.value)render()})
}
window.ToramiPass={configure,mount,valid,read,key,thumbnail:r=>ticket(r.ticket,r.id)};
const view=document.getElementById('pass-recipient');
if(view){
 const lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'ja';
 document.documentElement.lang=lang;
 const localize=(j,e)=>lang==='ja'?j:e;
 const all=window.TORAMI_DATA.destinations,by=id=>all.find(d=>d.id===id);
 const cities=window.TORAMI_FEATURES({SSR:true,all,by,D:window.TORAMI_DATA,drops:new Map()}).registeredCities();
 configure({cities,localize});
 const switcher=document.getElementById('bp-language');
 switcher.textContent=t('EN','JP');switcher.onclick=()=>location.replace('?lang='+t('en','ja')+location.hash);
 let request=0;
 async function display(){
  const version=++request;view.replaceChildren();
  try{
   const v=decode(location.hash),route=new URL(places.get(v.to).url,document.baseURI);route.searchParams.set('lang',lang);
   const shareURL=new URL('boarding-pass.html?lang='+lang+encode(v),document.baseURI).href;
   const qrPath=await qr(shareURL);
   if(version!==request)return;
   view.innerHTML=`${ticket(v,null,qrPath)}${outputs(true)}<div class="bp-actions"><a href="${esc(route.href)}">${t('旅先を見る','View destination')}</a></div>`
   bindOutputs(view,true,shareURL);
  }catch{if(version!==request)return;view.textContent=t('この搭乗券を開けません。リンクをご確認ください。','Invalid or unsupported ticket link.')}
  view.insertAdjacentHTML('beforeend',`<p>${t('日付は未定でも大丈夫。5色の宝石から選んで無料で発券できます。','Free in five jewel colours. No travel dates required.')}</p><a class="jewel-action" href="my-trip.html?lang=${lang}&amp;utm_source=boarding_pass&amp;utm_medium=shared_link&amp;utm_campaign=jewel_boarding_pass#boarding-pass">${t('自分の搭乗券を作る','Create your own boarding pass')}</a>`)
 }
 window.addEventListener('hashchange',display);document.fonts.ready.then(display);
}
})();

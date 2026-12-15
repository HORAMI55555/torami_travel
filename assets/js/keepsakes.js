// Only loaded from an open keepsake panel. No server storage or public URLs.
const colours=['#116a83','#115c48','#86602f','#963a60','#583e7c'];
const gold=['#94eeff','#88ffcf','#ffe7a6','#ffc5d8','#d7bdff'];
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function gem(c,x,y,r,i){
 c.save();c.translate(x,y);c.rotate(Math.PI/4);
 const g=c.createRadialGradient(-r*.34,-r*.35,0,0,0,r);
 ['white',gold[i],colours[i],gold[i],'#ffffff'].forEach((col,j)=>g.addColorStop([0,.25,.7,.93,1][j],col));
 c.shadowColor=gold[i];c.shadowBlur=r*1.1;c.fillStyle=g;c.beginPath();c.roundRect(-r*.79,-r*.79,1.58*r,1.58*r,r*.44);c.fill();c.shadowBlur=0;
 c.strokeStyle='#fff9';c.lineWidth=1.2;c.strokeRect(-r*.51,-r*.51,r*1.02,r*1.02);c.restore()
}
function shine(c,x,y,r){
 c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.55);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*1.55);c.quadraticCurveTo(x,y,x-r,y);c.fill()
}
function output(box,kind,t,track){
 const canvas=box.querySelector('canvas'),btn=box.querySelector('[data-export]'),msg=box.querySelector('[role=status]');
 btn.onclick=()=>{
  const fail=()=>{btn.disabled=false;msg.textContent=t('保存できませんでした。もう一度お試しください。','Could not save. Please try again.')};
  btn.disabled=true;msg.textContent='';
  try{canvas.toBlob(blob=>{
   if(!blob||!box.isConnected)return fail();
   try{
    const a=document.createElement('a');a.download='TORAMI-'+kind+'-'+canvas.width+'x'+canvas.height+'.png';
    a.href=URL.createObjectURL(blob);setTimeout(()=>URL.revokeObjectURL(a.href),8000);a.click();
    msg.textContent=t('画像を出力しました','Image exported');track(kind+'_export');btn.disabled=false
   }catch{fail()}
  },'image/png')}catch{fail()}
 };
 return canvas
}
function text(c,content,x,y,size,limit,font='"Photomi Cormorant",Georgia,serif'){
 c.font=size+'px '+font;c.fillText(content,x,y,limit)
}
export function constellation({box,t,esc,state,all,href,track}){
 const names=d=>t(d.ja,d.en),visited=all.filter(d=>state.visited.includes(d.id)).sort((a,b)=>a.id.localeCompare(b.id));
 const n=visited.length,regions=[...new Set(all.map(d=>d.region))].sort();
 box.innerHTML=`<div class="art-layout">
 <canvas tabindex="0" aria-label="${t('訪問国の星座。国の一覧でも選べます。','Your constellation. Use the country list to select a jewel.')}"></canvas><div>
 <p class="eyebrow">Every journey becomes a jewel</p><h3>${n} / ${all.length} · ${t('旅の宝石','Travel jewels')}</h3>
 <p>${t('地域別に結んだ抽象的な星座です。位置や旅の順序を示す地図ではありません。','This abstract pattern connects jewels by region. It does not show geography or travel order.')}</p>
 ${n?`<label>${t('訪問国を選ぶ','Choose a visited country')}<select name="star">${visited.map((d,i)=>`<option value="${i}">${esc(names(d))}</option>`).join('')}</select></label><div class="star-detail"></div>`:`<p>${t('地図で最初の訪問国を登録すると、星がひとつ輝きます。','Mark your first visit on My Map to light a jewel.')}</p>`}
 <div class="jc-line"><a class="jc-btn" href="my-trip.html#map">My Map</a><a class="jc-btn" href="my-trip.html#passport">Passport</a></div>
 <label>${t('出力サイズ','Format')}<select name="shape"><option value="1080">1:1 · 1080 × 1080</option><option value="1920">Story · 1080 × 1920</option></select></label>
 <label><input type="checkbox" name="names"> ${t('画像に訪問国名を入れる','Include country names in the image')}</label>
 <p>${t('プレビューと同じ画像を保存します。名前や日付は入りません。','The image above is the export. No personal names or dates.')}</p>
 <button class="precious" data-export>${t('PNGを保存','Save PNG')}</button><p role="status"></p></div></div>`;
 const $=s=>box.querySelector(s),canvas=output(box,'constellation',t,track),c=canvas.getContext('2d'),select=$('[name=star]');
 let points=[];
 function choose(){
  const d=visited[+select.value],date=state.studio?.stamps?.[d.id]?.date;
  $('.star-detail').innerHTML=`<a class="dream-link" href="${esc(href(d))}">${esc(names(d))} ${esc(date||'')} ↗</a> <a class="dream-link" href="my-trip.html?place=${encodeURIComponent(d.id)}&amp;edition=memory#boarding-pass">Memory Ticket</a>`
 }
 function draw(){
  const h=+$('[name=shape]').value;canvas.width=1080;canvas.height=h;points=[];
  const gradient=c.createLinearGradient(0,0,300,h);
  gradient.addColorStop(0,'#070f2c');gradient.addColorStop(.55,'#102b4b');gradient.addColorStop(1,'#0c132f');c.fillStyle=gradient;c.fillRect(0,0,1080,h);
  const rand=random(5261);
  for(const [x,y,colour] of [[140,h*.34,'#12d6c565'],[960,h*.54,'#af8afa75'],[300,h*.82,'#ea94d734']]){
   c.save();c.translate(x,y);c.rotate(-.55);c.scale(1,.4);const light=c.createRadialGradient(0,0,0,0,0,840);light.addColorStop(0,colour);light.addColorStop(1,'transparent');c.fillStyle=light;c.fillRect(-840,-840,1680,1680);c.restore()
  }
  for(let i=0;i<h*.3;i++){c.fillStyle='rgba(221,248,255,'+(.16+rand()*.7)+')';shine(c,rand()*1080,rand()*h,1+rand()**8*7)}
  c.strokeStyle='#c3edee87';c.lineWidth=1.6;c.strokeRect(34,34,1012,h-68);c.textAlign='center';c.fillStyle='#e2fcff';
  text(c,'Jewel Constellation',540,141,76,925);text(c,String(n).padStart(2,'0')+'   /   '+all.length,540,199,32,640,'Georgia');
  const withNames=$('[name=names]').checked&&n,cols=n<6?1:n<=24?3:n<=90?4:6,rows=Math.ceil(n/cols),step=n>90?15:n>24?22:34;
  const bottom=h-132-(withNames?rows*step+30:0),mid=(bottom+234)/2,ry=(bottom-234)/2;
  const groups=regions.map(region=>visited.filter(d=>d.region===region)).filter(g=>g.length);
  let idx=0;
  for(const group of groups){
   const colour=regions.indexOf(group[0].region)%5,arr=group.map((d,j)=>{
    const angle=2*Math.PI*(idx++ + .5)/n+.31,dist=n===1?0:n<6?.61+.2*Math.sin(angle*3):.19+.76*Math.sqrt(((j*.618+colour*.218+.32)%1));
    return {x:540+437*dist*Math.cos(angle),y:mid+ry*dist*Math.sin(angle),i:visited.indexOf(d),colour}
   });
   // Nearest neighbour is decorative and never represents a travel route.
   const rest=arr.slice();let last=rest.shift();
   c.beginPath();c.moveTo(last.x,last.y);
   while(rest.length){const distance=a=>Math.hypot(a.x-last.x,a.y-last.y);rest.sort((a,b)=>distance(a)-distance(b));last=rest.shift();c.lineTo(last.x,last.y)}
   c.strokeStyle=gold[colour]+'a6';c.lineWidth=2;c.stroke();points.push(...arr)
  }
  for(const {x,y,colour} of points){const r=n<12?27:n<55?16:8;c.fillStyle='#eeffffb5';shine(c,x,y,r*1.5);gem(c,x,y,r,colour)}
  c.fillStyle='#efffff';
  if(withNames)visited.forEach((d,i)=>text(c,names(d),78+(i%cols+.5)*924/cols,bottom+35+Math.floor(i/cols)*step,step*.78,900/cols,'sans-serif'));
  text(c,'T O R A M I    T R A V E L',540,h-76,24,700)
 }
 canvas.onclick=e=>{
  if(!n)return;const rect=canvas.getBoundingClientRect(),dist=p=>Math.hypot((e.clientX-rect.left)*1080/rect.width-p.x,(e.clientY-rect.top)*canvas.height/rect.height-p.y);
  const near=points.slice().sort((a,b)=>dist(a)-dist(b))[0];if(dist(near)<Math.max(38,24*1080/rect.width)){select.value=near.i;choose();$('.star-detail').scrollIntoView({block:'nearest'})}
 };
 if(select){select.onchange=choose;choose()}
 $('[name=shape]').onchange=$('[name=names]').onchange=draw;draw()
}

export function postcard({box,t,esc,state,track}){
 const options=(arr)=>arr.map((x,i)=>`<option value="${i}">${esc(x)}</option>`).join('');
 const photos=[];
 for(const a of window.TORAMI_ALBUMS||[])if(a.published&&['los-angeles-lights','cancun-colours'].includes(a.id)){
  for(const p of a.photos)if(/^assets\/img\/[\w/-]+\.webp$/i.test(p.src)){
   const key=a.id+'/'+p.id;
   photos.push({key,city:t(a.cityJa,a.cityEn),label:t(p.alt,p.altEn)||a.title,src:p.src,saved:state.photoIds.includes(key)})
  }
 }
 photos.sort((a,b)=>Number(b.saved)-Number(a.saved));
 const entry=new URLSearchParams(location.search).get('art');
 const styles=['Crystal Postcard','Pearl Letter','Midnight Voyage','Rose Souvenir'];
 box.innerHTML=`<div class="art-layout post-layout">
 <div class="proof"><canvas aria-label="${t('保存されるポストカード','Postcard export preview')}"></canvas>
 <div class="jc-line"><button type="button" class="precious" data-export disabled>${t('PNGを保存','Save PNG')}</button><button type="button" data-print disabled>${t('印刷','Print')}</button></div>
 <p role="status"></p></div>
 <form autocomplete="off">
 <p class="eyebrow">With love, from the world</p>
 <label>${t('TORAMIの写真 · 保存済みは♡','TORAMI photographs · ♡ saved')}<select name="photo">${options(photos.map(p=>(p.saved?'♡ ':'')+p.city+' · '+p.label))}<option value="-1">${t('端末の写真','Device photo')}</option></select></label>
 <label>${t('または端末から選択','Or choose your photo')}<input type="file" name="file" accept="image/jpeg,image/png,image/webp"></label>
 <small>${t('写真はアップロードされません。編集はこの画面限りです。移動前にPNGを保存してください。','Photos stay on this device. Save a PNG before leaving this editor.')}</small>
 <label>${t('旅先名','Destination')}<input name="title" maxlength="64"></label>
 <label>${t('デザイン','Design')}<select name="design">${options(styles)}</select></label>
 <label>${t('出力サイズ','Format')}<select name="size"><option>Postcard · 3:2</option><option>Instagram · 4:5</option><option>Story · 9:16</option></select></label>
 <details><summary>${t('メッセージとトリミング','Message & crop')}</summary>
 <label>${t('メッセージ（画像に入ります）','Message (visible in your image)')}<textarea name="note" maxlength="160" rows="3"></textarea></label>
 <label>${t('宝石色','Jewel')}<select name="tone">${options(t(['アクアマリン','エメラルド','シャンパン','ローズクォーツ','アメシスト'],['Aquamarine','Emerald','Champagne','Rose Quartz','Amethyst']))}</select></label>
 ${[['zoom','拡大','Zoom'],['x','左右','Horizontal'],['y','上下','Vertical']].map(([k,j,e])=>`<label>${t(j,e)}<input type="range" name="${k}" min="${k==='zoom'?100:0}" max="${k==='zoom'?280:100}" value="${k==='zoom'?100:50}"></label>`).join('')}
 <label>${t('ニックネーム（任意）','Nickname (optional)')}<input name="nick" maxlength="36"></label>
 <label>${t('日付（任意）','Date (optional)')}<input type="date" name="day"></label>
 <label><input type="checkbox" name="personal"> ${t('ニックネームと日付を画像に入れる','Show nickname and date in the image')}</label>
 </details></form></div>`;
 const canvas=output(box,'postcard',t,track),c=canvas.getContext('2d'),form=box.querySelector('form'),f=form.elements;
 const msg=box.querySelector('[role=status]'),print=box.querySelector('[data-print]'),save=box.querySelector('[data-export]');
 let picture,seq=0,raf,auto='',counted=false;
 function render(){
  if(!picture||!box.isConnected)return;
  const style=+f.design.value,night=style===2,tone=+f.tone.value,[w,h]=[[1800,1200],[1080,1350],[1080,1920]][f.size.selectedIndex];
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ink=night?'#e7fdff':['#123d50','#503c38','','#6e354b'][style],accent=night?gold[tone]:colours[tone];
  const paper=c.createLinearGradient(0,0,w,h);
  [['#dbf4f9','#fffef6','#bee7ea'],['#f1e5d8','#fffdf8','#f8f0db'],['#132849','#13213e','#184650'],['#f6dbe5','#fff9f6','#eed3d5']][style].forEach((a,i)=>paper.addColorStop(i*.5,a));
  c.fillStyle=paper;c.fillRect(0,0,w,h);
  const rand=random(3304);c.fillStyle=night?'#f0fdff24':'#34272413';
  for(let i=0;i<4200;i++)c.fillRect(rand()*w,rand()*h,1.5,1.5);
  const margin=[54,86,0,64][style],pw=w-margin*2,ph=h-(w>h?398:h>1500?565:490)-margin;
  const scale=Math.max(pw/picture.width,ph/picture.height)*f.zoom.value/100,sw=pw/scale,sh=ph/scale;
  c.save();c.beginPath();c.roundRect(margin,margin,pw,ph,style===3?[pw*.48,pw*.48,8,8]:style===0?14:0);c.clip();
  c.drawImage(picture,(picture.width-sw)*f.x.value/100,(picture.height-sh)*f.y.value/100,sw,sh,margin,margin,pw,ph);
  if(night){
   const shade=c.createLinearGradient(0,ph-275,0,ph);shade.addColorStop(0,'transparent');shade.addColorStop(1,'#13213e');c.fillStyle=shade;c.fillRect(0,ph-275,w,275)
  }
  c.restore();
  c.strokeStyle=accent;c.lineWidth=2;c.globalAlpha=.7;c.strokeRect(28,28,w-56,h-56);
  if(style===0||style===1){c.lineWidth=1;c.strokeRect(37,37,w-74,h-74)}
  c.globalAlpha=1;
  const y=margin+ph,center=style===1||style===3,l=margin||68;
  c.save();c.translate(w-159,y+73);c.rotate(.095);c.fillStyle=night?'#112a45':'#fffef7';c.fillRect(-83,-101,166,202);
  c.strokeStyle=accent;c.lineWidth=4;c.setLineDash([5,7]);c.strokeRect(-78,-96,156,192);c.setLineDash([]);c.lineWidth=1.3;c.strokeRect(-66,-84,132,168);
  gem(c,0,-8,44,tone);c.fillStyle=accent;c.textAlign='center';text(c,'S O U V E N I R',0,68,17,120,'Georgia');shine(c,43,-57,8);c.restore();
  c.fillStyle=ink;c.textAlign=center?'center':'left';
  const left=center?w/2:l+18,maxTitle=center?w-510:w-l-300;
  const serif='"Photomi Cormorant",Georgia,serif',body='"Photomi DM",system-ui,sans-serif';
  function lines(value,top,height,width,size,font){
   if(!value)return;
   let rows=[];
   const units=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(value)].map(o=>o.segment):Array.from(value);
   for(;size>=15;size-=1){
    c.font=size+'px '+font;rows=[''];
    for(const unit of units){
     if(unit==='\n'||c.measureText(rows.at(-1)+unit).width>width)rows.push(unit==='\n'?'':unit);
     else rows[rows.length-1]+=unit
    }
    if(rows.length*size*1.32<=height)break
   }
   c.textBaseline='middle';rows.forEach((line,i)=>text(c,line,left,top+height/2+(i-(rows.length-1)/2)*size*1.32,size,width,font));c.textBaseline='alphabetic'
  }
  const note=f.note.value.trim().replace(/\n\s*\n/g,'\n').replace(/\n/g,' '),byline=f.personal.checked?[f.nick.value,f.day.value].filter(Boolean).join('  ·  '):'';
  lines(f.title.value.trim()||'With love, from the world',y+20,145,maxTitle,w>h?108:94,serif);
  lines(note,y+180,h-y-310,w-2*l-60,w>h?38:42,body);
  c.fillStyle=accent;text(c,'T O R A M I   T R A V E L',left,h-65,22,440,'Georgia');
  if(byline)text(c,byline,left,h-104,25,w-l*2-60,body)
 }
 async function load(chosen=false){
  const current=++seq;picture?.close?.();picture=null;save.disabled=print.disabled=true;msg.textContent='';canvas.width=1;canvas.height=1;
  const p=photos[+f.photo.value],file=f.file.files[0];
  if(!p&&!file){msg.textContent=t('写真を選択してください','Choose a photo');return}
  try{
   let img;
   if(p){
    img=new Image();img.src=p.src;await img.decode()
   }else{
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>24*1024*1024)throw Error();
    const url=URL.createObjectURL(file);
    try{
     const data=new Image();data.src=url;await data.decode();
     if(current!==seq||!box.isConnected)return;
     const ratio=Math.min(1,2304/Math.max(data.naturalWidth,data.naturalHeight));
     img=document.createElement('canvas');img.width=Math.max(1,Math.round(data.naturalWidth*ratio));img.height=Math.max(1,Math.round(data.naturalHeight*ratio));
     img.getContext('2d').drawImage(data,0,0,img.width,img.height);data.src=''
    }finally{URL.revokeObjectURL(url)}
   }
   await document.fonts.ready;
   if(current!==seq||!box.isConnected)return;
   picture=img;if(!f.title.value||f.title.value===auto)f.title.value=auto=p?.city||'';
   render();save.disabled=print.disabled=false;
   if(!counted&&(chosen||entry&&p?.key===entry||!p)){track('postcard_create');counted=true}
  }catch{if(current===seq)msg.textContent=t('写真を開けません。24MB以下のJPEG・PNG・WebPをお試しください。','Try a JPEG, PNG or WebP up to 24 MB.')}
 }
 f.file.onchange=()=>{if(f.file.files.length){f.photo.value='-1';load()}};
 f.photo.onchange=()=>{load(true)};
 form.onsubmit=e=>e.preventDefault();
 form.oninput=e=>{
  if(e.target===f.file||e.target===f.photo)return;
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{render();if(picture&&!counted){counted=true;track('postcard_create')}})
 };
 print.onclick=()=>{
  document.getElementById('atelier-print')?.remove();
  const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;copy.getContext('2d').drawImage(canvas,0,0);
  copy.id='atelier-print';document.body.append(copy);
  window.addEventListener('afterprint',()=>copy.remove(),{once:true});window.print()
 };
 box.closest('#trip-panel')?.addEventListener('redraw',()=>{
  seq++;cancelAnimationFrame(raf);canvas.width=canvas.height=1;
  if(picture instanceof HTMLCanvasElement)picture.width=picture.height=1;
  picture=null;f.file.value=''
 },{once:true});
 const i=photos.findIndex(p=>p.key===entry);f.photo.value=String(i>=0?i:photos.length?0:-1);load()
}

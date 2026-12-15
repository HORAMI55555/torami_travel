const studioPreviews=new Map();
function previewURL(file){if(!studioPreviews.has(file))studioPreviews.set(file,URL.createObjectURL(file));return studioPreviews.get(file)}
(()=>{'use strict';let data=structuredClone(window.TORAMI_DATA),files=new Map(),activeDiary=null,photos=[];const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let dirty=false;
const ratings={overall:'おすすめ度',scenery:'景色',food:'ごはん',value:'コスパ',solo:'ひとり旅',return:'もう一度行きたい',city:'街並み',nature:'自然',hidden:'穴場',resort:'リゾート'},themes={beach:'海',resort:'リゾート',city:'街歩き',nature:'自然',romance:'ロマンチック',history:'歴史',winter:'冬の旅',design:'デザイン'};
const note=s=>{$('studio-status').textContent=s};function options(){const html=data.destinations.map(d=>`<option value="${esc(d.id)}">${esc(d.ja)} / ${esc(d.en)}</option>`).join('');$('edit-country').innerHTML=html;$('diary-place').innerHTML=html;$('edit-diary').innerHTML='<option value="">新しい記録</option>'+data.diaries.map(s=>`<option value="${esc(s.id)}">${esc(s.date)} ${esc(s.title)}</option>`).join('');}
const input=(label,name,value='',type='text')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${type==='number'?'min="0" max="100000000"':''}></label>`;
const textarea=(label,name,value='')=>`<label>${label}<textarea name="${name}" rows="3">${esc(value)}</textarea></label>`;
function showCountry(){const d=data.destinations.find(x=>x.id===$('edit-country').value);const f=$('country-editor');f.innerHTML=`<h2>基本・旅のノート</h2><label class="editor-check"><input type="checkbox" name="visited" ${d.visited?'checked':''}>訪問したことがある</label>${input('旅先を表す一文','lineJa',d.lineJa)}${textarea('紹介文','summary',d.summary)}${input('感想のタイトル','reviewTitle',d.reviewTitle)}${textarea('本音の感想','review',d.review)}${input('感想のタイトル（英語）','reviewTitleEn',d.reviewTitleEn)}${textarea('感想（英語）','reviewEn',d.reviewEn)}${textarea('おすすめする理由・ランキングの一言','recommendation',d.recommendation)}<div class="editor-grid">${input('訪問回数','visitCount',d.visitCount,'number')}${input('訪問時期（例：2025年7月）','visitedAt',d.visitedAt)}</div><h2>おすすめ度・ランキング（1〜5、空欄は未評価）</h2><div class="editor-grid three">${Object.entries(ratings).map(([k,l])=>`<label>${l}<input name="rating-${k}" type="number" min="1" max="5" step="1" value="${d.ratings[k]??''}"></label>`).join('')}</div><h2>旅の基本情報</h2><div class="editor-grid">${input('通貨','currency',d.practical.currency)}${input('言語','language',d.practical.language)}${textarea('アクセス','access',d.practical.access)}${textarea('服装','clothing',d.practical.clothing)}</div>${textarea('知っておきたいこと','tips',d.practical.tips)}<label>おすすめの月（Summer / Winter切り替えに連動）</label><div class="checkbox-row">${Array.from({length:12},(_,i)=>`<label class="editor-check"><input type="checkbox" name="season" value="${i+1}" ${d.season.includes(i+1)?'checked':''}>${i+1}月</label>`).join('')}</div><label>旅のテーマ（検索・ガチャに連動）</label><div class="checkbox-row">${Object.entries(themes).map(([k,l])=>`<label class="editor-check"><input type="checkbox" name="theme" value="${k}" ${d.tags.includes(k)?'checked':''}>${l}</label>`).join('')}</div><h2>予算の記録</h2><div class="editor-grid">${input('1日当たりの金額','budget-daily',d.budget.daily,'number')}${input('金額の通貨（JPYなど）','budget-currency',d.budget.currency)}${input('計算条件（宿・食事など）','budget-basis',d.budget.basis)}${input('記録日','budget-date',d.budget.updatedAt,'date')}</div><h2>渡航情報</h2><label>外務省の危険情報（域内の最高値）<select name="safety-mofa"><option value="">未確認</option>${[0,1,2,3,4].map(n=>`<option value="${n}" ${d.safety.mofaLevel===n?'selected':''}>${n===0?'危険情報の発出なし':'外務省レベル '+n}</option>`).join('')}</select></label>${textarea('概要','safety-summary',d.safety.summary)}<div class="editor-grid">${input('公式の出典URL','safety-source',d.safety.source,'url')}${input('確認日','safety-date',d.safety.updatedAt,'date')}</div><h2>Trending（確認できる集計があるときだけ）</h2><div class="editor-grid">${input('順位','trend-rank',d.trending.rank,'number')}${input('出典URL','trend-source',d.trending.source,'url')}${input('集計日','trend-date',d.trending.updatedAt,'date')}</div><h2>おすすめスポット・街</h2>${textarea('おすすめスポット：1行に「タイトル | 説明」','highlights',d.highlights.map(v=>v.title+' | '+v.text).join('\n'))}${textarea('街：1行に「街の名前 | 説明」','cities',d.cities.map(v=>v.name+' | '+v.text).join('\n'))}<button type="submit" class="button">この国の変更を反映</button>`;}
$('country-editor').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,v=n=>f.elements[n].value.trim(),d=data.destinations.find(x=>x.id===$('edit-country').value);for(const k of ['lineJa','summary','reviewTitle','review','reviewTitleEn','reviewEn','recommendation','visitedAt'])d[k]=v(k);d.visited=f.elements.visited.checked;d.visitCount=v('visitCount')?Number(v('visitCount')):null;for(const k of Object.keys(ratings))d.ratings[k]=v('rating-'+k)?Number(v('rating-'+k)):null;for(const k of ['currency','language','access','clothing','tips'])d.practical[k]=v(k);d.season=[...f.querySelectorAll('[name=season]:checked')].map(x=>Number(x.value));d.tags=[...f.querySelectorAll('[name=theme]:checked')].map(x=>x.value);d.budget={daily:v('budget-daily')?Number(v('budget-daily')):null,currency:v('budget-currency'),basis:v('budget-basis'),updatedAt:v('budget-date')};d.safety={mofaLevel:v('safety-mofa')===''?null:Number(v('safety-mofa')),summary:v('safety-summary'),source:v('safety-source'),updatedAt:v('safety-date')};d.trending={rank:v('trend-rank')?Number(v('trend-rank')):null,source:v('trend-source'),updatedAt:v('trend-date')};const lines=(str,key)=>str.split('\n').filter(x=>x.trim()).map(x=>{let [a,...b]=x.split('|');return {[key]:a.trim(),text:b.join('|').trim()}});d.highlights=lines(v('highlights'),'title');d.cities=lines(v('cities'),'name');data.stats.countries=data.destinations.filter(x=>x.visited).length;dirty=true;note(d.ja+'の変更を反映しました。最後に更新用ZIPを書き出してください。');};
$('edit-country').onchange=showCountry;document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-panel]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('countries-panel').hidden=b.dataset.panel!=='countries';$('diaries-panel').hidden=b.dataset.panel!=='diaries'});
function photoRows(){
 const visible=new Set(photos.map(p=>files.get(p.src)).filter(Boolean));
 for(const [file,url] of studioPreviews)if(!visible.has(file)){URL.revokeObjectURL(url);studioPreviews.delete(file)}
const f=$('photo-edit-list');f.innerHTML=photos.map((p,i)=>`<div class="photo-edit"><img src="${esc(p.preview||p.src)}" alt="写真${i+1}"><label>写真の説明（alt）<input data-alt="${i}" value="${esc(p.alt)}"></label><label>写真へのひと言<input data-caption="${i}" value="${esc(p.caption)}"></label><button type="button" data-remove-photo="${i}" aria-label="写真${i+1}をこの記録から外す">×</button></div>`).join('');f.querySelectorAll('[data-alt]').forEach(x=>x.oninput=()=>photos[+x.dataset.alt].alt=x.value);f.querySelectorAll('[data-caption]').forEach(x=>x.oninput=()=>photos[+x.dataset.caption].caption=x.value);f.querySelectorAll('[data-remove-photo]').forEach(x=>x.onclick=()=>{photos.splice(+x.dataset.removePhoto,1);photoRows()})}
function resetDiary(){activeDiary=null;photos=[];$('diary-editor').reset();$('edit-diary').value='';photoRows()}
$('new-diary').onclick=resetDiary;$('edit-diary').onchange=()=>{const s=data.diaries.find(x=>x.id===$('edit-diary').value);if(!s){resetDiary();return}activeDiary=s.id;const f=$('diary-editor');for(const k of ['country','title','date','caption','body'])f.elements[k].value=s[k]||'';f.elements.emotions.value=(s.emotions||[]).join(', ');f.elements.published.checked=!!s.published;photos=s.photos.map(p=>({...p,preview:files.has(p.src)?previewURL(files.get(p.src)):p.src}));photoRows()};
$('diary-photos').onchange=async e=>{const selected=[...e.target.files];for(const file of selected){if(!['image/jpeg','image/png','image/webp'].includes(file.type)){note('JPEG・PNG・WebPを選んでください。');continue}try{
 const im=new Image(),url=URL.createObjectURL(file);im.src=url;
 try{await im.decode()}finally{URL.revokeObjectURL(url)}
 const canvas=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(im.width,im.height));
 canvas.width=Math.max(1,Math.round(im.width*scale));canvas.height=Math.max(1,Math.round(im.height*scale));
 canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);
 const out=await new Promise(ok=>canvas.toBlob(ok,'image/webp',.87));
 const compressed=out;if(out?.type!=='image/webp')throw Error('WebP unavailable');
 const id=crypto.randomUUID(),extension=compressed.type==='image/jpeg'?'jpg':compressed.type.split('/')[1],src='assets/img/diary/'+id+'.'+extension;files.set(src,compressed);photos.push({src,alt:'',caption:'',preview:previewURL(compressed)})
 }catch{note('写真を読み込めませんでした')}}photoRows();e.target.value='';};
$('diary-editor').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,v=n=>f.elements[n].value.trim();if(f.elements.published.checked&&!photos.length){note('公開する日記には写真を追加してください。');return}const s={id:activeDiary||'diary-'+crypto.randomUUID(),country:v('country'),title:v('title'),date:v('date'),caption:v('caption'),body:v('body'),emotions:v('emotions').split(',').map(x=>x.trim()).filter(Boolean),published:f.elements.published.checked,photos:photos.map(({src,alt,caption})=>({src,alt:alt||v('title'),caption}))};const i=data.diaries.findIndex(x=>x.id===s.id);if(i>=0)data.diaries[i]=s;else data.diaries.push(s);activeDiary=s.id;const country=$('edit-country').value;options();$('edit-country').value=country;$('edit-diary').value=s.id;f.elements.country.value=s.country;dirty=true;note('日記の変更を反映しました。写真を含む更新用ZIPを書き出してください。');};
$('import-content').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const text=await f.text();const next=JSON.parse(text.replace(/^\s*window\.TORAMI_DATA\s*=\s*/,'').replace(/;\s*$/,''));if(next.version!==3||!Array.isArray(next.destinations)||!Array.isArray(next.diaries))throw Error();if(next.destinations.length!==data.destinations.length)throw Error();data=next;files=new Map();options();showCountry();resetDiary();dirty=false;note('データを読み込みました。既存の写真ファイルはGitHub上の同じ場所に残してください。');}catch{note('対応したcontent.jsではありません。元のデータは変更していません。')}e.target.value=''};
// Small, dependency-free ZIP writer. Files are stored without modifying their bytes.
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});const crc=b=>{let c=0xffffffff;for(let n of b)c=crcTable[(c^n)&255]^(c>>>8);return (c^0xffffffff)>>>0};const u16=(a,p,n)=>new DataView(a.buffer).setUint16(p,n,true),u32=(a,p,n)=>new DataView(a.buffer).setUint32(p,n,true);
async function zip(entries){let chunks=[],central=[],offset=0;for(const [name,blob] of entries){const b=new Uint8Array(await blob.arrayBuffer()),n=new TextEncoder().encode(name),checksum=crc(b),h=new Uint8Array(30);u32(h,0,0x04034b50);u16(h,4,20);u16(h,6,0x800);u32(h,14,checksum);u32(h,18,b.length);u32(h,22,b.length);u16(h,26,n.length);chunks.push(h,n,b);const c=new Uint8Array(46);u32(c,0,0x02014b50);u16(c,4,20);u16(c,6,20);u16(c,8,0x800);u32(c,16,checksum);u32(c,20,b.length);u32(c,24,b.length);u16(c,28,n.length);u32(c,42,offset);central.push(c,n);offset+=30+n.length+b.length;}const centralSize=central.reduce((n,a)=>n+a.length,0),end=new Uint8Array(22);u32(end,0,0x06054b50);u16(end,8,entries.length);u16(end,10,entries.length);u32(end,12,centralSize);u32(end,16,offset);return new Blob([...chunks,...central,end],{type:'application/zip'})}

/* Studio only: explicit single-record diff export. No network writes. */
const desk=document.createElement('details');
desk.className='jc jc-panel';desk.id='release-desk';
desk.innerHTML=`<summary>Publication Studio　／　データ編集・公開前チェック</summary>
<p>この画面の編集はブラウザ内だけです。既存の国・旅行記フォームとは別に、公開用の差分を検証して一覧に追加し、最後に一つのZIPにまとめてください。一覧はページ移動で消えます。未公開の写真や個人情報は登録しないでください。</p>
<div class="jc-grid"><label>データ<select id="ds-type"></select></label><label>対象<select id="ds-row"></select></label><label>公開区分<select id="ds-state"><option>下書き</option><option>公開保留</option><option>公開用</option></select></label></div>
<label>絞り込み <input type="search" placeholder="名称・ID" id="ds-search"></label>
<details id="ds-photo"><summary>公開許可を得た写真を追加</summary><p>位置情報を除いたWebPとして保存します。下書きJSONには画像が含まれません。元画像も保管してください。</p>
<label>写真説明 <input id="ds-ja"></label><label>English <input id="ds-en"></label><label>公開写真を選ぶ<input type="file" accept="image/jpeg,image/png,image/webp" id="ds-img"></label><div id="ds-thumb"></div></details>
<details><summary>登録項目と公開チェック</summary><p>国の旅費は1日単価と定義・通貨・出典・確認日をセットで登録。個別の実費は別に保存してください。レビューは日英・評価内訳・良い点・注意点と利用日を確認。撮影場所は公開できる範囲で説明欄へ。本人以外の氏名、連絡先、予約番号、鍵、個人用メモを入力しないでください。外部URLは自分で開いて確認してください。</p>
<label>選択中の項目をJSONから読み込む<input type="file" id="ds-json" accept=".json"></label></details>
<div id="ds-fields" class="jc-grid"></div><details><summary>上級編集 · JSON</summary><label>日英データ · JSON<textarea id="ds-editor" rows="13" style="width:100%;font:16px/1.5 monospace"></textarea></label></details>
<div class="jc-line"><button id="ds-preview">検証・差分を見る</button><button id="ds-draft">下書き保存</button><label>下書き再開<input id="ds-file" type="file" accept=".json"></label><button id="ds-stage" disabled>一覧に追加</button><button id="ds-package" disabled>この1件だけ出力</button></div><ol id="ds-list"></ol><div><button class="precious" id="ds-batch" disabled>一覧をまとめて出力</button></div>
<p role="status" id="ds-msg"></p><div id="ds-view"></div><pre style="white-space:pre-wrap;overflow-wrap:anywhere" id="ds-diff"></pre>`;
$('studio-status').after(desk);
const kinds=[
 ['都市・特集タグ・出典','content','TORAMI_DATA','destinations',null],
 ['宿泊・体験','travel-reviews','TORAMI_TRAVEL_REVIEWS','items',{id:'',countryId:'',name:{ja:'',en:''},city:{ja:'',en:''},kind:'hotel',date:'',publication:'public',ratings:{},rating:null,review:{ja:'',en:''}}],
 ['アルバム','albums','TORAMI_ALBUMS','',{id:'',countryId:'',title:'',titleEn:'',cover:'',cityKey:'',cityJa:'',cityEn:'',date:'',published:true,photos:[]}],
 ...['metrics','series','reports','embeds'].map((k,i)=>['Insights · '+k,'insights','TORAMI_INSIGHTS',k,[{id:'',label:'',labelEn:'',value:null,unit:'',period:'',definition:'',definitionEn:'',source:'',updatedAt:''},{id:'',title:'',titleEn:'',points:[],period:'',unit:'',definition:'',source:'',updatedAt:''},{title:'',titleEn:'',url:'',source:'',updatedAt:''},{title:'',url:''}][i]])
];
const typ=$('ds-type'),row=$('ds-row'),status=$('ds-state'),editor=$('ds-editor'),msg=$('ds-msg'),pkg=$('ds-package'),dump=x=>JSON.stringify(x,null,2);
const config=()=>kinds[typ.selectedIndex],rows=()=>{const [,,key,part]=config();return part?window[key][part]:window[key]};
function clear(){$('ds-stage').disabled=pkg.disabled=true;$('ds-diff').textContent=msg.textContent=$('ds-view').textContent=''}
let photo=null;
const entry=$('ds-fields');
function fillFields(){
 entry.replaceChildren();
 let obj;try{obj=JSON.parse(editor.value)}catch{return}
 if(!obj||typeof obj!=='object')return;
 const which=typ.value;
 const set=(key,value)=>{
  const rec=JSON.parse(editor.value),path=key.split('.'),last=path.pop();
  const parent=path.reduce((p,k)=>p[k]??={},rec);parent[last]=value;
  if(key==='budget.originalAmount'||key==='budget.originalCurrency'){
   const b=rec.budget;
   if(b.originalAmount>0&&b.originalCurrency){
    b.daily=b.originalAmount;b.currency=b.originalCurrency;
    b.basis='Budget Your Trip · '+b.originalCurrency+' '+b.originalAmount+' / 人・日';
   }
  }
  editor.value=dump(rec);clear()
 };
 function field(k,label,type='text',pairs){
  const l=document.createElement('label');l.textContent=label;
  const el=document.createElement(pairs?'select':type==='memo'?'textarea':'input');el.dataset.field=k;
  if(pairs)for(const [v,n] of pairs)el.add(new Option(n,v));
  else if(type!=='memo')el.type=type;
  if(type==='number'){el.step='any';el.min='0'}
  let value=k.split('.').reduce((v,i)=>v?.[i],obj);
  if(k==='budget.originalAmount')value??=obj.budget?.basis?.match(/^Budget Your Trip · [A-Z]{3} ([\d.]+)/)?.[1];
  if(k==='budget.originalCurrency')value??=obj.budget?.basis?.match(/^Budget Your Trip · ([A-Z]{3}) /)?.[1];
  el.value=value??'';
  el.addEventListener('input',()=>{
   set(k,type==='number'?(el.value===''?null:Number(el.value)):el.value.trim());
   if(k==='countryId')fillFields()
  });
  l.append(el);entry.append(l);return el
 }
 const places=window.TORAMI_DATA.destinations,albums=window.TORAMI_ALBUMS;
 if(which==='0'){
  field('lineJa','紹介文');field('lineEn','Introduction');field('review','本人の記録','memo');field('reviewEn','Personal notes','memo');
  field('seoJa','検索用の説明');field('seoEn','SEO description');
  field('ratings.overall','総合評価（0〜5）','number');
  field('budget.originalCurrency','Budget Your Trip 原通貨（3文字）');field('budget.originalAmount','宿泊込み・国際航空券別・1人1日','number');
  field('budget.source','日額の出典URL','url');field('budget.updatedAt','旅費確認日','date');
  for(const [i,c] of (obj.cities||[]).entries()){field('cities.'+i+'.nameJa',c.id+' · 都市名');field('cities.'+i+'.nameEn',c.id+' · City')}
 }else if(['1','2'].includes(which)){
  if(row.value==='-1')field('id','新規ID（半角英数・ハイフン）');
  field('countryId','国・地域','text',[['','選択'],...places.map(d=>[d.id,d.ja+' / '+d.en])]);
  const city=which==='1'?['city.ja','city.en']:['cityJa','cityEn'];
  const picker=document.createElement('select');picker.setAttribute('aria-label','登録都市から入力');picker.add(new Option('登録都市から入力',''));
  const opts=albums.filter(a=>a.countryId===obj.countryId&&a.published).map(a=>[a.cityKey,a.cityJa,a.cityEn]).concat((places.find(d=>d.id===obj.countryId)?.cities||[]).map(c=>[c.id,c.nameJa,c.nameEn]));
  opts.forEach(([id,ja,en],i)=>picker.add(new Option(ja||en||id,i)));
  picker.onchange=()=>{if(!picker.value)return;const [id,ja,en]=opts[+picker.value];set(city[0],ja||'');set(city[1],en||'');if(which==='2')set('cityKey',id);fillFields()};
  entry.append(picker);field(city[0],'都市名');field(city[1],'City');field('date','年月（YYYY-MM）');
  if(which==='1'){
   field('kind','種類','text',[['hotel','宿泊'],['activity','体験']]);field('name.ja','名称');field('name.en','Name');field('review.ja','本人のレビュー','memo');field('review.en','Review','memo');field('rating','評価 0〜5','number');
   field('pastPrice.amount','当時の支払額（公開可能な額のみ）','number');field('pastPrice.currency','通貨（3文字）');field('source','出典URL','url');field('updatedAt','確認日','date')
  }else{field('cityKey','都市ID');field('title','旅行記タイトル');field('titleEn','Album title')}
 }else for(const [k,l] of Object.entries(obj))if(['string','number'].includes(typeof l)||l===null)field(k,k,k==='value'?'number':'text')
}
editor.addEventListener('change',fillFields);


function loadRow(){clear();if(photo)URL.revokeObjectURL(photo.url);photo=null;$('ds-photo').hidden=typ.value!=='2';$('ds-thumb').replaceChildren();$('ds-ja').value=$('ds-en').value='';$('ds-search').value='';for(const a of row.options)a.hidden=false;status.selectedIndex=0;editor.value=dump(rows()[+row.value]||config()[4]);fillFields()}
typ.innerHTML=kinds.map(([l],i)=>`<option value="${i}">${l}</option>`).join('');
typ.onchange=()=>{row.innerHTML=(config()[4]?'<option value="-1">新規</option>':'')+rows().map((x,i)=>`<option value="${i}">${esc(x.ja||x.name?.ja||x.title||x.label||x.id)}</option>`).join('');loadRow()};
row.onchange=loadRow;typ.onchange();editor.oninput=status.onchange=clear;
const dl=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)};
$('ds-draft').onclick=()=>dl('torami-draft.json',new Blob([dump({kind:typ.value,index:row.value,body:editor.value,state:status.selectedIndex===1?1:0})],{type:'application/json'}));
$('ds-file').onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!kinds[x.kind]||typeof x.body!=='string')throw Error();typ.value=x.kind;typ.onchange();row.value=x.index;if(!row.value)throw Error();loadRow();editor.value=x.body;fillFields();status.selectedIndex=x.state===1?1:0}catch{pkg.disabled=true;msg.textContent='下書きを読み込めませんでした'}e.target.value=''};
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+$/.test(x);
const fail=m=>{throw Error(m)};
$('ds-search').oninput=e=>{const q=e.target.value.toLowerCase(),items=rows();for(const a of row.options){const r=items[a.value];a.hidden=!!r&&![a.text,r.id,r.en,r.titleEn,r.name?.en].join(' ').toLowerCase().includes(q)}};
$('ds-json').onchange=async e=>{clear();try{const f=e.target.files[0];if(!f||f.size>2000000)fail('サイズを確認してください');const r=JSON.parse(await f.text());if(!r||Array.isArray(r)||typeof r!=='object')fail('単一のレコードを指定してください');editor.value=dump(r);fillFields();status.selectedIndex=0;inspect();msg.textContent='差分を確認してください'}catch(x){msg.textContent=x.message}finally{e.target.value=''}};
$('ds-img').onchange=async e=>{
 clear();let im;
 try{
 const file=e.target.files[0],alt=$('ds-ja').value.trim(),altEn=$('ds-en').value.trim(),body=editor.value;
 if(!file||!alt||!altEn||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>24000000)fail('日英の説明を入力し、24MB以下の写真を選んでください');
 im=await createImageBitmap(file);const cv=document.createElement('canvas'),r=Math.min(1,1440/Math.max(im.width,im.height));cv.width=Math.round(im.width*r);cv.height=Math.round(im.height*r);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
 const blob=await new Promise(ok=>cv.toBlob(ok,'image/webp',.86));
 if(blob?.type!=='image/webp'||editor.value!==body)fail('再度画像を選択してください');
 const x=JSON.parse(body),digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join(''),id='album-'+(await digest(blob)).slice(0,24),src='assets/img/diary/'+id+'.webp';
 if(x.photos.some(a=>a.src===src)||rows().some(a=>a.photos.some(ph=>ph.src===src)))fail('同じ画像が登録されています');
 if(editor.value!==body)return;
 if(photo){x.photos=x.photos.filter(a=>a.src!==photo.src);if(x.cover===photo.src)x.cover='';URL.revokeObjectURL(photo.url)}
 x.photos.push({id,src,alt,altEn,caption:alt,captionEn:altEn,tags:[]});if(!x.cover)x.cover=src;
 photo={src,blob,url:URL.createObjectURL(blob)};const el=new Image();el.src=photo.url;el.width=180;el.alt=alt;$('ds-thumb').replaceChildren(el);editor.value=dump(x);status.selectedIndex=0;clear();msg.textContent='写真を追加しました。公開前に内容を確認してください。'
 }catch(err){msg.textContent=err.message}finally{im?.close();e.target.value=''}
};
function inspect(){
 const [,,key,part,template]=config(),i=Number(row.value),before=rows()[i],x=JSON.parse(editor.value,(k,v)=>['constructor','prototype','__proto__'].includes(k)?fail('使用できないキーです'):v);
 if(!x||Array.isArray(x)||typeof x!=='object'||(!before&&!template))fail('対象を確認してください');
 if(before?.id&&x.id!==before.id)fail('既存IDは変更できません');
 if((template||before).id!==undefined&&(!validId(x.id)||rows().some((v,j)=>i!==j&&x.id===v.id)))fail('IDが空か重複しています');
 const allowed=Object.keys(template||before);
 if(x.budget?.originalAmount!==undefined&&(!Number.isFinite(x.budget.originalAmount)||x.budget.originalAmount<=0||!/^[A-Z]{3}$/.test(x.budget.originalCurrency)||!x.budget.updatedAt||!/^https:\/\/(www\.)?budgetyourtrip\.com\//i.test(x.budget.source)))fail('Budget Your Trip の原額、通貨、確認日、出典URLを確認してください');
 if(x.rating!=null&&(!Number.isFinite(x.rating)||x.rating<0||x.rating>5))fail('評価は0〜5');
 if(x.pastPrice&&(!(x.pastPrice.amount>0)||!/^[A-Z]{3}$/.test(x.pastPrice.currency)))fail('支払額と通貨を確認してください');
 if(part==='items'&&x.source&&!x.updatedAt)fail('出典の確認日が必要です');

 for(const k of allowed)if(!(k in x))fail('必須項目 '+k);
 if(x.source!==undefined&&key==='TORAMI_INSIGHTS'&&(!x.source||!x.updatedAt||!isFinite(Date.parse(x.updatedAt))))fail('出典URLと更新日が必要です');
 if(['metrics','series'].includes(part)&&(!x.period||!x.unit||!x.definition))fail('期間・単位・定義が必要です');
 if(part==='metrics'&&(!x.label||!x.labelEn||!Number.isFinite(x.value)))fail('日英名称と数値が必要です');
 if(part==='series'&&(!x.points?.length||!x.points.every(p=>p.label&&Number.isFinite(p.value))))fail('時系列のラベルと数値が必要です');
 if(['reports','embeds'].includes(part)&&(!x.title||!x.url))fail('タイトル・URLが必要です');
 if(['items',''].includes(part)&&!window.TORAMI_DATA.destinations.some(d=>d.id===x.countryId))fail('国IDを確認してください');
 if(part==='items'&&(!x.name?.ja||!x.name?.en||!x.date||!['hotel','activity'].includes(x.kind)||x.publication!=='public'))fail('名称・利用日・種類・公開状態を確認してください');
 if(part==='destinations'&&(!x.ja||!x.en||!Array.isArray(x.tags)||!Array.isArray(x.cities)||new Set(x.cities.map(v=>v.id)).size!==x.cities.length||x.cities.some(c=>!validId(c.id)||!c.nameEn||!c.nameJa)))fail('都市ごとに固有のid・nameJa・nameEnが必要です');
 if(!part&&(!x.title||!x.titleEn||!x.cover||!x.published||!x.photos?.length||x.photos.some(y=>!y.src||!validId(y.id))||new Set(x.photos.map(y=>y.id)).size!==x.photos.length))fail('写真・表紙・ID・公開状態を確認してください');
 if(x.ratings&&Object.values(x.ratings).some(v=>v!==null&&!(Number.isFinite(v)&&v>=0&&v<=5)))fail('評価は0〜5またはnull');
 const paths=new Set();
 function check(o){for(const [k,v] of Object.entries(o)){
  if(/^(password|secret|apiKey|passportNumber|bookingNumber|private|token|privateNotes|creditCard|email|phone)$/i.test(k))fail('非公開情報を除いてください');
  if(v&&typeof v==='object'){check(v);continue}
  if(typeof v!=='string'||!v)continue;
  if(/[<>]/.test(v)||/^(javascript|data):/i.test(v))fail('HTMLは入力できません');
  if(/url$|^source$/i.test(k)&&(!v.startsWith('https://')||!new URL(v).hostname||new URL(v).username||new URL(v).password))fail('リンクはhttpsのURLを指定してください');
  if(['src','image','cover'].includes(k)){const path=v.startsWith('assets/')?v:'assets/img/'+v;if(!/^assets\/[a-zA-Z0-9_./-]+\.(webp|png|jpe?g)$/i.test(path)||path.includes('..'))fail('画像パスを確認してください');paths.add(path)}
 }}
 check(x);
 if(!part&&new Set(x.photos.map(y=>y.src)).size!==x.photos.length)fail('画像パスが重複しています');
 if(x.booking?.active&&(!x.booking.provider||!x.booking.productId||!x.booking.disclosure||!x.booking.affiliateUrl||!x.booking.checkedAt||!Number.isFinite(Date.parse(x.booking.checkedAt))))fail('提携先・商品ID・確認日・承認URL・広告表記が必要です');
 
 const changes=Object.keys({...before,...x}).filter(k=>dump(before?.[k])!==dump(x[k]));
 if(!changes.length)fail('変更がありません');
 return {x,before,changes,paths}
}
$('ds-preview').onclick=async()=>{
 clear();try{
 const input=[typ.value,row.value,editor.value,status.value].join('\n'),{x,before,changes,paths}=inspect();
 for(const path of paths)if(path!==photo?.src&&!(await fetch(path,{method:'HEAD'})).ok)fail('画像が見つかりません '+path);
 if(input!==[typ.value,row.value,editor.value,status.value].join('\n'))return;
 $('ds-diff').textContent=changes.map(k=>k+'\\n− '+dump(before?.[k])+'\\n＋ '+dump(x[k])).join('\\n').replaceAll('\\n','\n');
 $('ds-view').innerHTML=`<article class="jc-tile"><strong>${esc(x.name?.ja||x.label||x.title||x.ja)}</strong><p>${esc(x.review?.ja||x.lineJa||x.definition||x.value)}</p>${paths.size?'<img style="max-width:190px" src="'+esc([...paths][0])+'">':''}</article>`;
 stage.disabled=status.selectedIndex!==2;pkg.disabled=stage.disabled||queue.size>0;msg.textContent='検証済み · '+changes.length+'項目 / '+status.value+'（外部URLは形式のみ）';
 }catch(e){msg.textContent=e.message}
};
// One public snapshot per source. Do not run fetched code.
const originals=new Map(kinds.map(([,file,key])=>[file,JSON.stringify(window[key])]));
const queue=new Map(),stage=$('ds-stage'),batch=$('ds-batch');
let writing=false,revision=0;
async function checkSource(file,key){
 const response=await fetch('data/'+file+'.js',{cache:'no-store'});
 const prefix='window.'+key;
 const source=(await response.text()).replace(/^(?:\s*\/\/[^\n]*\n)*/,'').trim();
 if(!response.ok||!source.startsWith(prefix)||!/^ *\=/.test(source.slice(prefix.length)))fail('公開中のデータを確認できません');
 const remote=JSON.parse(source.slice(source.indexOf('=')+1).trim().replace(/;$/,''));
 if(JSON.stringify(remote)!==originals.get(file))fail('競合 · '+file+' が更新されました。変更を控え、最新データを読み直してください。');
}
function pending(){
 if(stage.disabled||status.selectedIndex!==2)fail('公開用の差分を先に検証してください');
 const [,file,key,part]=config(),{x,paths,changes,before}=inspect(),i=Number(row.value);
 const id=JSON.stringify([file,part,i,x.id||x.url||x.title]);
 if(queue.has(id))fail('同じ項目が既にあります。差し替える場合は一覧から一度外してください');
 return {id,file,key,part,i,x,changes,before:JSON.stringify(before),image:photo&&paths.has(photo.src)?photo:null}
}
function review(){
 revision++;
 const list=$('ds-list');list.replaceChildren();
 for(const [id,v] of queue){
  const item=document.createElement('li'),remove=document.createElement('button');
  item.textContent=v.file+' / '+(v.x.id||v.x.title||v.x.url)+' · '+v.changes.join('、')+' ';
  remove.textContent='一覧から外す';remove.onclick=()=>{queue.delete(id);review()};item.append(remove);list.append(item)
 }
 batch.disabled=!queue.size;batch.textContent='一覧の '+queue.size+' 件をまとめてZIPに保存';
 pkg.disabled=queue.size>0||stage.disabled;
}
stage.onclick=()=>{
 try{
  const entry=pending();queue.set(entry.id,entry);review();clear();
  msg.textContent='一覧に追加しました。別の項目も同じ手順で追加できます。';
 }catch(e){msg.textContent=e.message}
};
async function writeBatch(single){
 if(writing)return;
 writing=true;
 try{
  const pendingEdits=single?[pending()]:Array.from(queue.values()),version=revision;
  if(!pendingEdits.length||!confirm((single?'この1件':'一覧の'+queue.size+'件だけ')+'を出力します。写真の公開許可・入力内容を確認しましたか？'))return;
  const sources=new Map(),entries=new Map();
  for(const {file,key,part,i,x,before,image} of pendingEdits){
   if(!sources.has(file)){
    await checkSource(file,key);
    sources.set(file,{key,out:JSON.parse(originals.get(file))})
   }
   const {out}=sources.get(file),arr=part?out[part]:out;
   if(before!==JSON.stringify(arr[i])||arr.some((v,j)=>i!==j&&(x.id?v.id===x.id:x.url&&x.url===v.url)))fail('同じデータへの変更が重複しています');
   if(i===-1)arr.push(x);else arr[i]=x;
   if(image){
    if(entries.has(image.src))fail('同じ写真パスが複数あります');
    entries.set(image.src,image.blob)
   }
  }
  for(const [file,{key,out}] of sources){
   if(key==='TORAMI_ALBUMS'&&out.some(v=>!v.published)||key==='TORAMI_TRAVEL_REVIEWS'&&out.items.some(v=>v.publication!=='public')||key==='TORAMI_DATA'&&out.diaries.some(v=>!v.published))fail('公開対象外のデータを確認してください');
   entries.set('data/'+file+'.js',new Blob(['window.'+key+'='+JSON.stringify(out)+';\n']))
  }
  const blob=await zip([...entries]);
  if(version!==revision||single&&(stage.disabled||editor.value.trim()===''||JSON.stringify(inspect().x)!==JSON.stringify(pendingEdits[0].x)))fail('編集中に変更されました。再度確認してください');
  if(sources.has('content')&&dirty)fail('別フォームにも編集があります。別々の content.js を重ねて上書きしないでください');
  dl('torami-'+(single?pendingEdits[0].file:'publication')+'.zip',blob);
  msg.textContent='出力しました。ファイル全体を含むため、同じデータには最後にまとめたZIPだけを使い、反映後にページを再読み込みしてください。'
 }catch(e){msg.textContent=e.message}finally{writing=false}
}
pkg.onclick=()=>writeBatch(true);
batch.onclick=()=>writeBatch(false);
$('export-content').onclick=async()=>{const button=$('export-content');button.disabled=true;try{if([...queue.values()].some(v=>v.file==="content"))return note("一覧に国の編集があります。別々のZIPを重ねないでください");await checkSource("content","TORAMI_DATA");if(!confirm('公開日記だけを出力します。下書きは別に保管し、公開中の日記の取り下げや個人情報の有無を確認してください。'))return;const js='window.TORAMI_DATA='+JSON.stringify({...data,diaries:data.diaries.filter(x=>x.published)},null,2)+';\n',entries=[['data/content.js',new Blob([js],{type:'text/javascript'})]];const used=new Set(data.diaries.filter(x=>x.published).flatMap(s=>s.photos.map(p=>p.src)));for(const [name,file] of files)if(used.has(name))entries.push([name,file]);const blob=await zip(entries),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='torami-content-update.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);dirty=false;note('更新用ZIPを作成しました。ダウンロードできたことを確認し、中のdataとassetsをGitHubの同じ場所へ追加・上書きしてください。');}catch(e){note(e.message+" "+'書き出せませんでした。この画面を閉じず、もう一度お試しください。')}finally{button.disabled=false}};window.addEventListener('beforeunload',e=>{if(dirty||files.size||queue.size){e.preventDefault();e.returnValue=''}});options();showCountry();
})();

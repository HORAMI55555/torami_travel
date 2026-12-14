/* Optional play modules. Store only dated public identifiers and quiz scores. */
window.journeyPlay=({page,all,by,href,t,esc,drops,updateGachaCount,dailyJewel,track})=>{
 const key='torami-play-v1',day=()=>new Date().toLocaleDateString('sv-SE'),get=()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
 const links=id=>`<div class="jc jc-line">${window.journeyLinks(id)}</div>`;
 const history=(node,k)=>{
  if(!node)return;
  let h=document.querySelector('#j-past');
  if(!h){h=document.createElement('details');h.className='jc jc-panel wrap';h.id='j-past';node.after(h)}
  const items=get().filter(a=>a.key===k);
  h.hidden=!items.length;
  h.innerHTML=`<summary>${t('これまでの記録','Collection')} · ${items.length}</summary>`+items.map(({date,value})=>{
   const d=k==='daily'&&by(value);
   return `<p>${esc(date)} · ${d?`<a href="${esc(href(d))}">${esc(t(d.ja,d.en))}</a>`:k==='type'&&/^[0-5]{6}$/.test(value)?`<a href="?answers=${value}&lang=${t('ja','en')}">${t('結果を見る','View match')}</a>`:esc(value)}</p>`
  }).join('')
 };
 const log=window.playLog=(k,value)=>{
  try{const a=get();if(k==='daily'&&a.some(x=>x.key===k&&x.date===day()))return;
   localStorage.setItem(key,JSON.stringify([{key:k,value,date:day()},...a].slice(0,180)));
   if(k==='score')track('quiz_complete');
   history(document.querySelector(k==='type'?'#personality-body':k==='daily'?'#daily-jewel':'#travel-quiz-body'),k)
  }catch{window.jewelNotice(t('記録できませんでした','Could not save history'))}
 };
 if(page==='personality')history(document.querySelector('#personality-body'),'type');
 if(page==='quiz'){
  const f=document.querySelector('#travel-quiz-form'),qs=window.TORAMI_DISCOVERY.travelQuiz.questions;
  const region=q=>all.find(d=>q.id.endsWith('-'+d.id))?.region;
  const options=[...new Set(qs.map(region).filter(Boolean))];
  f.insertAdjacentHTML('afterbegin',`<label>${t('地域','Region')}<select name="part"><option value="">${t('全地域','All regions')}</option>${options.map(r=>`<option>${esc(r)}</option>`).join('')}</select></label>`);
  f.insertAdjacentHTML('beforeend',`<button class="button soft" name="daily" type="submit">Daily Challenge · ${t('今日の1問','One a day')}</button>`);
  window.jQuiz=(list,daily)=>daily?[qs[Math.floor(Date.parse(day())/864e5)%qs.length]]:list.filter(q=>!f.elements.part.value||region(q)===f.elements.part.value);
  history(document.querySelector('#travel-quiz-body'),'score')
 }
 if(page==='discover'){
  let current,timer,obs;
  function init(){
   const el=document.querySelector('#daily-jewel'),id=el?.querySelector('[data-save]')?.dataset.save;if(!id)return;
   current=day();el.lastElementChild.insertAdjacentHTML('beforeend',links(id));history(el,'daily');
   obs?.disconnect();obs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){log('daily',id);obs.disconnect()}});obs.observe(el);
   const next=new Date();next.setHours(24,0,1,0);clearTimeout(timer);timer=setTimeout(check,next-Date.now())
  }
  function check(){if(current!==day()&&!document.hidden){document.querySelector('#daily-jewel').outerHTML=dailyJewel();init()}}
  init();document.addEventListener('visibilitychange',check);window.addEventListener('pageshow',check)
 }
 if(page!=='gacha')return;
 const modes=['Secret Gacha','Seasonal · 15–25 °C','Budget · '+t('旅費データあり','Cost on file'),'Mystery Destination',t('一人旅','Solo'),t('写真旅','Scenic'),t('ご褒美旅 · 本人評価 4.5+','Treat · Rated 4.5+')];
 const anchor=document.querySelector('#gacha-theme').closest('label')||document.querySelector('#gacha-theme');
 anchor.insertAdjacentHTML('beforebegin',`<label>Mode<select id="play-mode">${modes.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>`);
 const mode=document.querySelector('#play-mode');
 const note=document.createElement('p');note.className='fine-print';note.innerHTML=`${t('登録済み外務省レベル2以上・不明は対象外。季節は代表地点の今月の平均気温。','Excludes unknown and level 2+ travel alerts in our records. Seasonal uses the reference location’s monthly mean.')} <a href="https://www.anzen.mofa.go.jp/" target="_blank" rel="noopener">${t('最新の海外安全情報','Check current advisories')}</a>`;document.querySelector('#gacha-count').after(note);
 window.playEligible=d=>{
  const l=d.safety?.mofaLevel;if(l==null||!(l>=0&&l<2))return false;
  const v=d.climate?.temp?.[new Date().getMonth()];
  switch(mode.value){case '1':return v>=15&&v<=25;case '2':return !!d.budget?.updatedAt&&window.TORAMI_MONEY.budgetAmount(d.budget)>0;case '4':return drops.get('solo').test(d);case '5':return drops.get('scenery').test(d);case '6':return d.visited&&d.ratings?.overall>=4.5;default:return true}
 };
 window.revealDraw=(d,show)=>{
  const el=document.querySelector('#gacha-result'),m=mode.selectedIndex;
  if(m!==3)return show();
  el.innerHTML=`<div class="jc jc-panel"><h3>${t('ヒント','Hint')} · ${esc(by(d.id.split('~')[0])?.region||'')} · ${esc(d.en[0])}…</h3><button class="jc-btn precious">${t('旅先を開く','Reveal')}</button></div>`;
  el.querySelector('button').onclick=show;el.scrollIntoView({block:'center'})
 };
 window.playNext=d=>`<div class="jc jc-panel">${esc(modes[mode.selectedIndex])} · ${t('選択した条件の中から抽選','Random pick within your filters')}${links(d.id)}</div>`;
 mode.onchange=updateGachaCount;updateGachaCount()
};

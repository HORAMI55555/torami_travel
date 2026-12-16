(async()=>{'use strict';
if(!window.TORAMI_SSR && document.body.dataset.page==='contact'){
 const context=new URLSearchParams(location.search);
 const modules=[];
 if(context.has('country')||context.has('review')) modules.push(import(new URL('data/content.js?v=21',document.baseURI)));
 if(context.has('review')) modules.push(import(new URL('data/travel-reviews.js?v=18',document.baseURI)));
 if(modules.length) await Promise.allSettled(modules);
}
const D=window.TORAMI_DATA||{destinations:[],diaries:[]},all=D.destinations,Q=new URLSearchParams(location.search),page=document.body.dataset.page||'home',root=document.getElementById('app'),SSR=!!window.TORAMI_SSR;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const destinationIndex=new Map(all.flatMap(d=>[[d.id,d],[d.code,d]]));
function by(id){
 const direct=destinationIndex.get(id);
 if(direct)return direct;
 if(typeof id!=='string'||!id.includes('~'))return;
 const [parent,key]=id.split('~'), d=destinationIndex.get(parent);
 if(!d)return;
 const city=F.registeredCities().find(c=>c.countryId===parent&&c.id===key);
 if(!city)return;
 const original=d.cities?.find(c=>(c.id||c.name)===key);
 const album=(window.TORAMI_ALBUMS||[]).find(a=>a.published&&a.countryId===parent&&a.cityKey===key);
 return {...d,id,parentId:parent,isCity:true,en:city.en,ja:city.ja,image:original?.image||album?.cover?.replace(/^assets\/img\//,'')||d.image,lineJa:original?.text||d.lineJa,lineEn:original?.textEn||d.lineEn};
}
const asset=x=>'assets/img/'+x,href=d=>d.isCity?'city.html?country='+encodeURIComponent(d.parentId)+'&city='+encodeURIComponent(d.id.split('~')[1]):'countries/'+d.id+'.html';
const validURL=u=>{try{return ['https:','http:'].includes(new URL(u).protocol)?u:''}catch{return ''}};
const safePhoto=u=>typeof u==='string'&&(/^(assets\/img\/|https:\/\/)/.test(u))&&!u.includes('..')?u:'';
const themes=[['beach','Beach & Resort','海とリゾート'],['city','City Wanderlust','街歩き'],['nature','Nature & Escape','自然と絶景'],['romance','Romantic Places','ロマンチック'],['history','Across the Centuries','歴史をたどる'],['winter','Winter Magic','冬の旅'],['design','Design & Discovery','デザイン']];
const reg={All:'すべて',Europe:'ヨーロッパ',Asia:'アジア',Africa:'アフリカ','North America':'北米・中米','South America':'南米',Oceania:'オセアニア'};
const ratingNames={overall:'おすすめ度',scenery:'景色',food:'ごはん',value:'コスパ',solo:'ひとり旅',return:'再訪したい',city:'街並み',nature:'自然',hidden:'穴場',resort:'リゾート'};
const englishRatings={overall:'Overall',scenery:'Scenery',food:'Food',value:'Value for money',solo:'Solo travel',return:'Would revisit',city:'Cityscape',nature:'Nature',hidden:'Hidden gems',resort:'Resorts'};
const rankOptions={dailyCost:'旅費が手頃な順',arrivals:'国際観光客到着数',...ratingNames};
const nav=[['home','Home','ホーム','index.html'],['destinations','Explore','旅先を探す','destinations.html'],['discover','Discover','旅を楽しむ','discover.html'],['mytrip','My Trip','マイ旅','my-trip.html'],['diary','Journal','旅の記録','diary.html'],['boutique','Boutique','ショップ','boutique.html']];
const globe='<img class="brand-globe" src="assets/torami-crystal/icons/globe-72.webp" srcset="assets/torami-crystal/icons/globe-72.webp 2x, assets/torami-crystal/icons/globe-108.webp 3x" decoding="async" alt="" width="36" height="36">';
let favorites=[];try{const v=JSON.parse(localStorage.getItem('torami-saved')||'[]');favorites=Array.isArray(v)?v:[]}catch{}
let lastResult=null,lastTrigger=null;const track=(event,id='')=>{if(location.hostname==='horami55555.github.io'&&/^[a-z0-9_/-]{1,90}$/i.test(event))try{
 const tag=/^(ja|en|copy|native|public_png|private_png|add|remove|any|all|email|instagram)$/.test(id)?id:'';
 const emit=()=>{try{window.toramiCount?.({path:'torami-'+event+(tag?'-'+tag:''),title:event,event:true,referrer:''})}catch{}};
 if(typeof window.toramiCount==='function')emit();else if(document.readyState!=='complete')window.addEventListener('load',emit,{once:true})}catch{}};
const btn=(label,url,soft=false)=>`<a class="button ${soft?'soft':''}" href="${esc(url)}">${label}<span aria-hidden="true">↗</span></a>`;
const head=(en,ja,copy='')=>`<header class="page-intro wrap"><h1>${en}</h1><p class="ja-title">${ja}</p>${copy?`<p class="intro-copy">${copy}</p>`:''}</header>`;
const title=(en,ja,link='')=>`<div class="section-heading"><div><p class="eyebrow">${en}</p><h2>${ja}</h2></div>${link?`<a class="text-link" href="${link}">すべて見る ↗</a>`:''}</div>`;
function header(){return `<a class="skip-link" href="${esc(location.pathname+location.search)}#main">本文へ</a><header class="site-header"><div class="header-inner">${!['country','city','travel-planner','jewel-planner'].includes(page)?'':`<a class="nav-back" href="${page==='country'||page==='rankings'||page==='compare'?'destinations.html':['jewel-planner','travel-planner'].includes(page)?'boutique.html':'index.html'}" aria-label="${F.t('前のページへ','Go back')}" title="${F.t('戻る','Back')}">‹</a>`}<a class="brand" href="index.html" aria-label="TORAMI TRAVEL ホーム">${globe}<span>TORAMI TRAVEL</span></a><a class="nav-search" href="destinations.html#directory-form" aria-label="${F.t('旅先を検索','Search destinations')}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg></a><button class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="メニューを開く"><span></span><span></span><span></span></button><button class="language-toggle" id="language-toggle" type="button" aria-label="Switch to English">EN</button><nav class="site-nav" id="site-nav" aria-label="メインメニュー">${nav.map(([p,en,ja,url])=>`<a class="${p==='boutique'?'boutique-nav':''}" href="${url}" ${(p===page||p==='boutique'&&['travel-planner','jewel-planner'].includes(page))?'aria-current="page"':''}><span>${F.t(ja,en)}</span></a>`).join('')}<a class="nav-reviews" href="reviews.html" ${page==='reviews'?'aria-current="page"':''}>${F.t('宿・体験','Reviews')}</a><a href="contact.html" ${page==='contact'?'aria-current="page"':''}>${F.t('お問い合わせ','Contact')}</a></nav></div></header>`;}
function footer(){
 const t=F.t;
 const sections=[
  ['Explore',[['destinations.html','国から探す','Countries'],['city.html','都市から探す','Cities'],['rankings.html','ランキング','Rankings'],['calendar.html','月別の気候','Climate']]],
  ['Your Journey',[['my-trip.html','マイ旅','My Trip'],['diary.html','旅の記録','Travel journal'],['reviews.html','宿・体験','Stays & experiences'],['discover.html','旅を楽しむ','Discover'],['boutique.html','ショップ','Boutique']]],
  ['Support',[['contact.html','お問い合わせ','Contact'],['about.html','運営・画像について','About & image credits'],['privacy.html','プライバシー','Privacy'],['disclaimer.html','免責事項','Disclaimer'],['insights.html','旅行統計','Travel insights']]],
  ['Our Worlds',[['https://horami55555.github.io/photomi_gallery/'+t('ja','en')+'/','PHOTOMI GALLERY','PHOTOMI GALLERY'],['https://horami55555.github.io/horami_cinema/','HORAMI CINEMA','HORAMI CINEMA']]]
 ];
 return `<footer class="site-footer wrap"><div class="footer-signature"><a class="footer-brand" href="index.html">${globe}TORAMI TRAVEL</a><a href="mailto:${email}">${email}</a></div><nav class="footer-columns" aria-label="${t('フッター','Footer')}">${sections.map(([title,links])=>`<details class="footer-group" open><summary>${title}</summary>${links.map(([url,ja,en])=>`<a href="${url}">${t(ja,en)}</a>`).join('')}</details>`).join('')}</nav><div class="footer-bottom"><span>© ${new Date().getFullYear()} TORAMI TRAVEL</span><a class="instagram-pill" href="${profile}" data-action="instagram_click/profile">Instagram ↗</a></div></footer>`;
}
// Intrinsic sizes refer to the untouched source artwork.
const imageVariants = new Map(Object.entries({
 "countries/al.webp": ["albania", 3072, 3072],
 "countries/ad.webp": ["andorra", 3072, 3072],
 "countries/at.webp": ["austria", 3072, 3072],
 "countries/by.webp": ["belarus", 3072, 3072],
 "countries/be.webp": ["belgium", 3072, 3072],
 "countries/ba.webp": ["bosnia-and-herzegovina", 3072, 3072],
 "countries/bg.webp": ["bulgaria", 3072, 3072],
 "countries/hr.webp": ["croatia", 3072, 3072],
 "countries/cz.webp": ["czechia", 3072, 3072],
 "countries/dk.webp": ["denmark", 3072, 3072],
 "countries/ee.webp": ["estonia", 3072, 3072],
 "countries/fi.webp": ["finland", 3072, 3072],
 "countries/fr.webp": ["france", 3072, 3072],
 "countries/de.webp": ["germany", 3072, 3072],
 "countries/gr.webp": ["greece", 3072, 3072],
 "countries/va.webp": ["vatican-city", 3072, 3072],
 "countries/hu.webp": ["hungary", 3072, 3072],
 "countries/is.webp": ["iceland", 3072, 3072],
 "countries/ie.webp": ["ireland", 3072, 3072],
 "countries/it.webp": ["italy", 3072, 3072],
 "countries/lv.webp": ["latvia", 3072, 3072],
 "countries/li.webp": ["liechtenstein", 3072, 3072],
 "countries/lt.webp": ["lithuania", 3072, 3072],
 "countries/lu.webp": ["luxembourg", 3072, 3072],
 "countries/mt.webp": ["malta", 3072, 3072],
 "countries/md.webp": ["moldova", 3072, 3072],
 "countries/mc.webp": ["monaco", 3072, 3072],
 "countries/me.webp": ["montenegro", 3072, 3072],
 "countries/nl.webp": ["netherlands", 3072, 3072],
 "countries/mk.webp": ["north-macedonia", 3072, 3072],
 "countries/no.webp": ["norway", 3072, 3072],
 "countries/pl.webp": ["poland", 3072, 3072],
 "countries/pt.webp": ["portugal", 3072, 3072],
 "countries/ro.webp": ["romania", 3072, 3072],
 "countries/ru.webp": ["russia", 3072, 3072],
 "countries/sm.webp": ["san-marino", 3072, 3072],
 "countries/rs.webp": ["serbia", 3072, 3072],
 "countries/sk.webp": ["slovakia", 3072, 3072],
 "countries/si.webp": ["slovenia", 3072, 3072],
 "countries/es.webp": ["spain", 3072, 3072],
 "countries/se.webp": ["sweden", 3072, 3072],
 "countries/ch.webp": ["switzerland", 3072, 3072],
 "countries/ua.webp": ["ukraine", 3072, 3072],
 "countries/gb.webp": ["united-kingdom", 3072, 3072],
 "countries/af.webp": ["afghanistan", 3072, 3072],
 "countries/am.webp": ["armenia", 3072, 3072],
 "countries/az.webp": ["azerbaijan", 3072, 3072],
 "countries/bh.webp": ["bahrain", 3072, 3072],
 "countries/bd.webp": ["bangladesh", 3072, 3072],
 "countries/bt.webp": ["bhutan", 3072, 3072],
 "countries/bn.webp": ["brunei", 3072, 3072],
 "countries/kh.webp": ["cambodia", 3072, 3072],
 "countries/cn.webp": ["china", 3072, 3072],
 "countries/cy.webp": ["cyprus", 3072, 3072],
 "countries/ge.webp": ["georgia", 3072, 3072],
 "countries/in.webp": ["india", 3072, 3072],
 "countries/id.webp": ["indonesia", 3072, 3072],
 "countries/ir.webp": ["iran", 3072, 3072],
 "countries/iq.webp": ["iraq", 3072, 3072],
 "countries/il.webp": ["israel", 3072, 3072],
 "countries/jp.webp": ["japan", 3072, 3072],
 "countries/jo.webp": ["jordan", 3072, 3072],
 "countries/kz.webp": ["kazakhstan", 3072, 3072],
 "countries/kw.webp": ["kuwait", 3072, 3072],
 "countries/kg.webp": ["kyrgyzstan", 3072, 3072],
 "countries/la.webp": ["laos", 3072, 3072],
 "countries/lb.webp": ["lebanon", 3072, 3072],
 "countries/my.webp": ["malaysia", 3072, 3072],
 "countries/mv.webp": ["maldives", 3072, 3072],
 "countries/mn.webp": ["mongolia", 3072, 3072],
 "countries/mm.webp": ["myanmar", 3072, 3072],
 "countries/np.webp": ["nepal", 3072, 3072],
 "countries/kp.webp": ["north-korea", 3072, 3072],
 "countries/om.webp": ["oman", 3072, 3072],
 "countries/pk.webp": ["pakistan", 3072, 3072],
 "countries/ps.webp": ["palestine", 3072, 3072],
 "countries/ph.webp": ["philippines", 3072, 3072],
 "countries/qa.webp": ["qatar", 3072, 3072],
 "countries/sa.webp": ["saudi-arabia", 3072, 3072],
 "countries/sg.webp": ["singapore", 3072, 3072],
 "countries/kr.webp": ["south-korea", 3072, 3072],
 "countries/lk.webp": ["sri-lanka", 3072, 3072],
 "countries/sy.webp": ["syria", 3072, 3072],
 "countries/tj.webp": ["tajikistan", 3072, 3072],
 "countries/th.webp": ["thailand", 3072, 3072],
 "countries/tl.webp": ["timor-leste", 3072, 3072],
 "countries/tr.webp": ["turkey", 3072, 3072],
 "countries/tm.webp": ["turkmenistan", 3072, 3072],
 "countries/ae.webp": ["uae", 3072, 3072],
 "countries/uz.webp": ["uzbekistan", 3072, 3072],
 "countries/vn.webp": ["vietnam", 3072, 3072],
 "countries/ye.webp": ["yemen", 3072, 3072],
 "countries/dz.webp": ["algeria", 3072, 3072],
 "countries/ao.webp": ["angola", 3072, 3072],
 "countries/bj.webp": ["benin", 3072, 3072],
 "countries/bw.webp": ["botswana", 3072, 3072],
 "countries/bf.webp": ["burkina-faso", 3072, 3072],
 "countries/bi.webp": ["burundi", 3072, 3072],
 "countries/cv.webp": ["cape-verde", 3072, 3072],
 "countries/cm.webp": ["cameroon", 3072, 3072],
 "countries/cf.webp": ["central-african-republic", 3072, 3072],
 "countries/td.webp": ["chad", 3072, 3072],
 "countries/km.webp": ["comoros", 3072, 3072],
 "countries/cg.webp": ["republic-of-the-congo", 3072, 3072],
 "countries/cd.webp": ["democratic-republic-of-the-congo", 3072, 3072],
 "countries/ci.webp": ["cote-divoire", 3072, 3072],
 "countries/dj.webp": ["djibouti", 3072, 3072],
 "countries/eg.webp": ["egypt", 3072, 3072],
 "countries/gq.webp": ["equatorial-guinea", 3072, 3072],
 "countries/er.webp": ["eritrea", 3072, 3072],
 "countries/sz.webp": ["eswatini", 3072, 3072],
 "countries/et.webp": ["ethiopia", 3072, 3072],
 "countries/ga.webp": ["gabon", 3072, 3072],
 "countries/gm.webp": ["gambia", 3072, 3072],
 "countries/gh.webp": ["ghana", 3072, 3072],
 "countries/gn.webp": ["guinea", 3072, 3072],
 "countries/gw.webp": ["guinea-bissau", 3072, 3072],
 "countries/ke.webp": ["kenya", 3072, 3072],
 "countries/ls.webp": ["lesotho", 3072, 3072],
 "countries/lr.webp": ["liberia", 3072, 3072],
 "countries/ly.webp": ["libya", 3072, 3072],
 "countries/mg.webp": ["madagascar", 3072, 3072],
 "countries/mw.webp": ["malawi", 3072, 3072],
 "countries/ml.webp": ["mali", 3072, 3072],
 "countries/mr.webp": ["mauritania", 3072, 3072],
 "countries/mu.webp": ["mauritius", 3072, 3072],
 "countries/ma.webp": ["morocco", 3072, 3072],
 "countries/mz.webp": ["mozambique", 3072, 3072],
 "countries/na.webp": ["namibia", 3072, 3072],
 "countries/ne.webp": ["niger", 3072, 3072],
 "countries/ng.webp": ["nigeria", 3072, 3072],
 "countries/rw.webp": ["rwanda", 3072, 3072],
 "countries/st.webp": ["sao-tome-and-principe", 3072, 3072],
 "countries/sn.webp": ["senegal", 3072, 3072],
 "countries/sc.webp": ["seychelles", 3072, 3072],
 "countries/sl.webp": ["sierra-leone", 3072, 3072],
 "countries/so.webp": ["somalia", 3072, 3072],
 "countries/za.webp": ["south-africa", 3072, 3072],
 "countries/ss.webp": ["south-sudan", 3072, 3072],
 "countries/sd.webp": ["sudan", 3072, 3072],
 "countries/tz.webp": ["tanzania", 3072, 3072],
 "countries/tg.webp": ["togo", 3072, 3072],
 "countries/tn.webp": ["tunisia", 3072, 3072],
 "countries/ug.webp": ["uganda", 3072, 3072],
 "countries/zm.webp": ["zambia", 3072, 3072],
 "countries/zw.webp": ["zimbabwe", 3072, 3072],
 "countries/ag.webp": ["antigua-and-barbuda", 3072, 3072],
 "countries/ar.webp": ["argentina", 3072, 3072],
 "countries/bs.webp": ["bahamas", 3072, 3072],
 "countries/bb.webp": ["barbados", 3072, 3072],
 "countries/bz.webp": ["belize", 3072, 3072],
 "countries/bo.webp": ["bolivia", 3072, 3072],
 "countries/br.webp": ["brazil", 3072, 3072],
 "countries/ca.webp": ["canada", 3072, 3072],
 "countries/cl.webp": ["chile", 3072, 3072],
 "countries/co.webp": ["colombia", 3072, 3072],
 "countries/cr.webp": ["costa-rica", 3072, 3072],
 "countries/cu.webp": ["cuba", 3072, 3072],
 "countries/dm.webp": ["dominica", 3072, 3072],
 "countries/do.webp": ["dominican-republic", 3072, 3072],
 "countries/ec.webp": ["ecuador", 3072, 3072],
 "countries/sv.webp": ["el-salvador", 3072, 3072],
 "countries/gd.webp": ["grenada", 3072, 3072],
 "countries/gt.webp": ["guatemala", 3072, 3072],
 "countries/gy.webp": ["guyana", 3072, 3072],
 "countries/ht.webp": ["haiti", 3072, 3072],
 "countries/hn.webp": ["honduras", 3072, 3072],
 "countries/jm.webp": ["jamaica", 3072, 3072],
 "countries/mx.webp": ["mexico", 3072, 3072],
 "countries/ni.webp": ["nicaragua", 3072, 3072],
 "countries/pa.webp": ["panama", 3072, 3072],
 "countries/py.webp": ["paraguay", 3072, 3072],
 "countries/pe.webp": ["peru", 3072, 3072],
 "countries/kn.webp": ["saint-kitts-and-nevis", 3072, 3072],
 "countries/lc.webp": ["saint-lucia", 3072, 3072],
 "countries/vc.webp": ["saint-vincent-and-the-grenadines", 3072, 3072],
 "countries/sr.webp": ["suriname", 3072, 3072],
 "countries/tt.webp": ["trinidad-and-tobago", 3072, 3072],
 "countries/us.webp": ["usa", 3072, 3072],
 "countries/uy.webp": ["uruguay", 3072, 3072],
 "countries/ve.webp": ["venezuela", 3072, 3072],
 "countries/au.webp": ["australia", 3072, 3072],
 "countries/fj.webp": ["fiji", 3072, 3072],
 "countries/ki.webp": ["kiribati", 3072, 3072],
 "countries/mh.webp": ["marshall-islands", 3072, 3072],
 "countries/fm.webp": ["micronesia", 3072, 3072],
 "countries/nr.webp": ["nauru", 3072, 3072],
 "countries/nz.webp": ["new-zealand", 3072, 3072],
 "countries/pw.webp": ["palau", 3072, 3072],
 "countries/pg.webp": ["papua-new-guinea", 3072, 3072],
 "countries/ws.webp": ["samoa", 3072, 3072],
 "countries/sb.webp": ["solomon-islands", 3072, 3072],
 "countries/to.webp": ["tonga", 3072, 3072],
 "countries/tv.webp": ["tuvalu", 3072, 3072],
 "countries/vu.webp": ["vanuatu", 3072, 3072],
 "dest-hong-kong.jpg": ["hong-kong", 900, 675],
 "dest-taiwan.jpg": ["taiwan", 900, 675],
 "cancun/shore.webp": ["cancun-shore", 1080, 1616],
 "cancun/caribbean.webp": ["cancun-caribbean", 1026, 1536],
 "cancun/stairs.webp": ["cancun-stairs", 1080, 1616],
 "cancun/terrace.webp": ["cancun-terrace", 1080, 1616],
 "cancun/rainbow.webp": ["cancun-rainbow", 1080, 1616],
 "los-angeles/8.webp": ["los-angeles-8", 1152, 1536],
 "los-angeles/6.webp": ["los-angeles-6", 1152, 1536],
 "los-angeles/4.webp": ["los-angeles-4", 1080, 1616],
 "los-angeles/2.webp": ["los-angeles-2", 1616, 1080],
 "los-angeles/7.webp": ["los-angeles-7", 1536, 1152],
 "los-angeles/9.webp": ["los-angeles-9", 1152, 1536],
 "los-angeles/5.webp": ["los-angeles-5", 1152, 1536],
 "los-angeles/3.webp": ["los-angeles-3", 1616, 1080],
 "los-angeles/1.webp": ["los-angeles-1", 1616, 1080]
}));
function imageAttrs(src, detail=false) {
 if(!src)return '';
 const entry=imageVariants.get(src.replace(/^assets\/img\//,''));
 if(!entry)return 'src="'+esc(src)+'" decoding="async"';
 const [id,w,h]=entry;
 const widths=[...new Set((detail?[480,720,960,1440]:[480,720]).map(n=>Math.min(n,w)))];
 const file=n=>'assets/img/covers-'+n+'/'+id+'.webp';
 const candidates=widths.map(n=>file(n)+' '+n+'w').join(', ');
 const sizes=detail?'(max-width:760px) 92vw, 640px':'(max-width:767px) 45vw, 320px';
 return `src="${file(widths[0])}" srcset="${candidates}" sizes="${sizes}" width="${w}" height="${h}" decoding="async"`;
}
function photo(d,cls='',eager=false){
 if(!d?.image)return '';
 return `<img class="country-photo ${cls}" ${imageAttrs(asset(d.image),eager)} alt="${esc(F.t(d.ja,d.en))}" loading="${eager?'eager':'lazy'}">`;
}
function heart(d){return `<button class="heart ${favorites.includes(d.id)?'saved':''}" data-save="${d.id}" aria-label="${esc(d.ja)}を保存" aria-pressed="${favorites.includes(d.id)}">${favorites.includes(d.id)?'♥':'♡'}</button>`;}
function card(d){return `<article class="destination-card${d.image?'':' text-card'}"><div class="card-visual"><a href="${href(d)}">${photo(d)}<span class="image-glint" aria-hidden="true">✧</span></a>${heart(d)}${d.visited?`<span class="visited-badge">${F.t('トラみの訪問先','Visited by TORAMI')}</span>`:''}</div><div class="card-copy"><p class="eyebrow">${d.region}</p><h3><a href="${href(d)}">${esc(d.en)}</a></h3><p>${esc(d.ja)}</p><a class="text-link" href="${href(d)}">この旅先を見る <span>↗</span></a><button class="text-button" data-compare-add="${d.id}">Compare ＋</button></div></article>`;}
function empty(en,ja,link=''){return `<div class="empty-state glass"><span aria-hidden="true">✧</span><h3>${en}</h3><p>${ja}</p>${link?btn('旅先を探す',link,true):''}</div>`;}
// Paint each aligned texture once. The original paths still own borders, focus and hit testing.
function textureLayer(groups){
 return '<g class="texture-layer" aria-hidden="true" pointer-events="none">'+
  [...groups].map(([key,group],i)=>{
   const clip='atlas-texture-clip-'+i;
   const refs=group.ids.map(id=>`<use href="#${id}" clip-rule="evenodd"/>`).join('');
   return `<defs><clipPath id="${clip}">${refs}</clipPath></defs><g clip-path="url(#${clip})" opacity="${group.opacity}"><use href="#${group.image}"/></g>`;
  }).join('')+'</g>';
}
function paintTextures(view, textureFor){
 const svg=view.querySelector('svg.jewel-world');
 if(!svg)return;
 const groups=new Map();
 for(const country of svg.querySelectorAll('g.gem-country,g.gem-land,g.pass-country')){
  const face=country.querySelector('.gem-face');
  const style=textureFor(country,face);
  if(!style){country.removeAttribute('data-shared-fill');continue}
  country.setAttribute('data-shared-fill','');
  const [image,opacity=1]=style,key=image+'/'+opacity;
  if(!groups.has(key))groups.set(key,{image,opacity,ids:[]});
  groups.get(key).ids.push(face.getAttribute('href').slice(1));
 }
 const old=svg.querySelector('.texture-layer');
 if(old)old.outerHTML=textureLayer(groups);
 else svg.querySelector('defs').insertAdjacentHTML('afterend',textureLayer(groups));
}
function crystalMap(readOnly=false){
  const title=F.t('国を選べる宝石の世界地図','Interactive crystal world map');
  const primary=[];
  const countries=(window.TORAMI_JEWEL_COUNTRIES||[]).map(shape=>{
    const d=by(shape.code);
    const id='jewel-'+shape.code;
    const point=shape.point;
    if(!point && page==='home')primary.push(id);
    const shared=!point&&page==='home'?'data-shared-fill':'';
    const face=point
      ? `<circle id="${id}" cx="${point[0]}" cy="${point[1]}" r="1.12"/>`
      : `<path id="${id}" fill-rule="evenodd" d="${shape.d}"/>`;
    const layers=`<defs>${face}</defs><use href="#${id}" class="gem-face ${point?'gem-pin':''}"/><use href="#${id}" class="gem-rim"/><use href="#${id}" class="gem-light"/>`;
    if(!d)return `<g class="gem-land" ${shared} aria-hidden="true">${layers}</g>`;
    if(readOnly)return `<g class="pass-country" data-pass-id="${d.id}">${layers}</g>`;
    const name=esc(F.t(d.ja,d.en));
    return `<g class="gem-country" ${shared} data-map-country="${d.id}" tabindex="-1" role="button" aria-haspopup="dialog" aria-label="${name}"><title>${name}</title>${layers}</g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="jewel-world" viewBox="8 94 978 584" role="group" aria-label="${title}"><defs>
    ${[1,2,3,4,5,6].map(i=>`<pattern id="jewel-tone-${i}" width="1000" height="750" patternUnits="userSpaceOnUse"><image id="atlas-tone-${i}" ${page==='home'?'data-texture':'href'}="assets/img/crystal-${i}.webp" x="0" y="90" width="1000" height="591" preserveAspectRatio="none"/></pattern>`).join('')}
    ${readOnly?`<pattern id="pass-visited" width="1000" height="750" patternUnits="userSpaceOnUse"><image href="assets/img/collection/purple.webp" x="0" y="90" width="1000" height="591" preserveAspectRatio="none"/></pattern>`:''}
    <pattern id="gem-art" x="0" y="0" width="1000" height="750" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse"><image id="atlas-base-image" href="assets/img/world-map-jewels.webp" x="0" y="90" width="1000" height="591" preserveAspectRatio="none"/></pattern>
    <linearGradient id="lit-stone" x2=".7" y2="1"><stop stop-color="#ffffff" stop-opacity=".84"/><stop offset=".33" stop-color="#b6ffe4" stop-opacity=".65"/><stop offset=".54" stop-color="#fff5bc" stop-opacity=".78"/><stop offset=".69" stop-color="#dcfff3" stop-opacity=".43"/><stop offset="1" stop-color="#66f9da" stop-opacity=".55"/></linearGradient>
    </defs>${primary.length?textureLayer(new Map([['base',{ids:primary,image:'atlas-base-image',opacity:1}]])):''}${countries}</svg>`;
}
function mapHeading(){return `<div class="atlas-heading"><h2>The Jewel Atlas</h2><small>${all.length} ${F.t('の国・地域','countries & regions')}</small></div>`;}
function mapZoomControls(){return `<div class="gem-zoom-buttons" role="group" aria-label="${F.t('地図の倍率','Map zoom')}"><button type="button" id="gem-minus" aria-label="${F.t('地図を縮小','Zoom out')}" disabled>−</button><button type="button" id="gem-scale" aria-label="${F.t('地図を等倍に戻す','Reset zoom')}">100%</button><button type="button" id="gem-plus" aria-label="${F.t('地図を拡大','Zoom in')}">＋</button></div>`}
function mapHero(){return `<section class="map-picture live-atlas" id="travel-map" aria-label="宝石の世界地図">${mapHeading()}<p class="atlas-instruction">${F.t("国をタップ、または下のリストから選択。＋／−で拡大・縮小。","Tap a country or select one below. Use + and − to zoom.")}</p><div class="map-toolbar"><div class="map-switcher">${atlas.menu()}</div></div><div class="map-viewport" id="map-viewport">${crystalMap()}</div><aside id="atlas-caption" class="atlas-caption glass" aria-live="polite" hidden></aside><div class="map-utility"><p id="map-highlight-status" role="status">${F.t('世界の197カ国','197 countries')}</p><div class="map-zoom">${mapZoomControls()}<label class="map-picker-label">${F.t('国名から選ぶ','Choose by country name')}<select id="map-country-picker"><option value="">${F.t('国・地域を選ぶ','Choose a destination')}</option>${atlasCountryOptions()}</select></label></div><details class="atlas-find"><summary>${F.t('地域・別名から探す','Find by region or alternate name')}</summary><label>${F.t('国名・地域・別名','Country, region or alternate name')}<input id="atlas-filter" type="search" placeholder="${F.t('例：英国、北米','e.g. UK, Europe')}"></label><p id="atlas-found" role="status"></p></details><a class="my-map-link" href="my-trip.html#map"><span aria-hidden="true">✧</span> My Map <small>${F.t('自分の地図を見る','Open my map')}</small> →</a></div></section><section class="map-results wrap" id="map-results" hidden aria-live="polite"></section>`;}

function atlasCountryOptions(query=''){
 const groups=new Map();
 for(const d of all){
  if(query&&!termsFor(d).includes(query))continue;
  if(!groups.has(d.region))groups.set(d.region,[]);
  groups.get(d.region).push(d);
 }
 return [...groups].map(([region,places])=>`<optgroup label="${esc(F.t(reg[region]||region,region))}">${places.map(d=>`<option value="${esc(d.id)}">${esc(F.t(d.ja,d.en))}</option>`).join('')}</optgroup>`).join('');
}
function homeStats(){
 const t=F.t,reviews=window.TORAMI_TRAVEL_REVIEWS.items;
 const cells=[[all.filter(d=>d.visited).length,t('トラみの訪問国','Countries visited'),'destinations.html?collection=visited'],[reviews.filter(r=>r.kind==='hotel').length,t('宿泊記録','Stay records'),'reviews.html?reviewsView=guide&amp;reviewsKind=hotel'],[reviews.filter(r=>r.kind==='activity').length,t('体験の記録','Experiences'),'reviews.html?reviewsView=guide&amp;reviewsKind=activity'],[(window.TORAMI_ALBUMS||[]).filter(a=>a.published).reduce((n,a)=>n+a.photos.length,0),t('旅の写真','Journal photos'),'diary.html']];
 return `<nav class="od-stats wrap">${cells.map(([n,label,url])=>`<a href="${url}"><b>${n}</b><span>${label}</span></a>`).join('')}</nav>`;
}
function home(){return `${odysseyHome()}<div class="aurora-atlas">${mapHero()}</div><div class="wrap home-sections">${editorial()}${homeDiary()}${homeDiscover()}${homeReviews()}</div>`;}
function homeDiary(){return `<section class="home-diary">${sectionTitle('Recent Travel Stories',F.t('写真でたどる、旅の記録','From TORAMI’s photo journal'),'diary.html')}${D.diaries.filter(x=>x.published).length?`<div class="diary-grid">${D.diaries.filter(x=>x.published).slice(0,3).map(s=>{const album=(window.TORAMI_ALBUMS||[]).find(a=>a.id===s.id);return album?`<a class="home-album" href="diary.html?country=${esc(album.countryId)}&amp;city=${esc(album.cityKey)}"><img ${imageAttrs(album.cover)} alt="${esc(F.t(album.photos[0].alt,album.photos[0].altEn||album.cityEn))}" loading="lazy"><span><small>${album.photos.length} PHOTOS</small><strong>${esc(album.cityEn)}</strong><em>${esc(F.t(album.cityJa,by(album.countryId).en))} ↗</em></span></a>`:story(s)}).join('')}</div>`:`<a class="diary-invitation glass" href="diary.html"><span class="diary-monogram">T.</span><div><p class="eyebrow">THE PERSONAL ALBUM</p><h3>Some places stay with you.</h3><p>旅先で撮った写真と、そのときの気持ちを。<br>旅先で撮った写真を、少しずつまとめていきます。</p></div><span>↗</span></a>`}</section>`;}
function moodShelf(){
 const items=[['','すべて','All'],...themes.map(([id,en,ja])=>[id,ja,en])];
 return `<div id="themes" class="mood-chips" aria-label="${F.t('テーマ','Themes')}">${items.map(([id,ja,en])=>`<button type="button" data-mood="${id}" aria-pressed="${(Q.get('theme')||'')===id}">${F.t(ja,en)}</button>`).join('')}</div>`;
}
function destinations(){return `${head('Destinations','写真から、次の旅へ。','197カ国から旅先を探す。')}<section class="wrap page-body"><form id="directory-form" class="directory-filters glass"><label class="search-field"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input id="country-query" type="search" placeholder="${F.t('国・都市・写真・宿・体験','Country, city, stay or tour')}" aria-label="旅先を検索" value="${esc(Q.get('q')||'')}"></label><div class="directory-summary" id="directory-summary" hidden><span></span><button type="reset" class="text-button">${F.t('全解除','Clear all')}</button></div><details class="directory-details"${location.hash==='#themes'||Q.has('theme')||Q.has("sort")||Q.has("region")||Q.has("collection")||(Q.has("drop")||document.body.dataset.collection)?" open":""}><summary>${F.t("絞り込み・並べ替え","Filters & sorting")}</summary>${moodShelf()}<div class="filter-selects"><label>地域<select id="country-region">${Object.entries(reg).map(([k,v])=>`<option value="${k}" ${Q.get('region')===k?'selected':''}>${v}</option>`).join('')}</select></label><label class="mood-select-fallback">旅の気分<select id="country-theme"><option value="">すべての気分</option>${themes.map(([k,en,j])=>`<option value="${k}" ${Q.get('theme')===k?'selected':''}>${j}</option>`).join('')}</select></label><label>表示する旅先<select id="country-collection">${[['all','すべての旅先'],['visited','トラみちゃんの訪問先']].map(([k,j])=>`<option value="${k}" ${Q.get('collection')===k?'selected':''}>${j}</option>`).join('')}</select></label></div><label>${F.t("並び順","Sort by")}<select id="directory-sort"><option value="default">${F.t("おすすめ順","Editorial picks")}</option><option value="name" ${Q.get("sort")==="name"?"selected":""}>${F.t("名前順","Name")}</option></select></label><div class="filter-bottom"><p>テーマは旅先を見つけるためのイメージ分類です。</p><button type="reset" class="text-button">条件をリセット</button></div></details></form><details id="choose-assist" class="choose-assist"><summary>${F.t("旅先選びのヒント · 気分・予算から","Inspiration by mood or budget")}</summary></details><div id="od-matches"></div><div class="list-meta"><p id="directory-count" role="status">${all.length}件の旅先</p><a class="text-link" data-compare-link href="compare.html?lang=${F.t('ja','en')}">${F.t('旅先を比較','Compare places')} →</a><h2 id="directory-title">${esc(activeDrop?.en||'Explore the World')}</h2></div><div class="destination-grid" id="destination-grid">${editOrder(activeDrop?all.filter(activeDrop.test):all).slice(0,18).map(card).join('')}</div><div class="load-more-row"><button id="load-more" class="button soft">もっと旅先を見る ＋</button></div><p class="saved-explanation">${F.t('♡で保存した旅先を、ボードや旅行計画にまとめられます。','Save places with the heart, then organise them in boards or trip plans.')} <a href="my-trip.html?lang=${F.t('ja','en')}#saved">${F.t('保存した旅先・ボード','Saved places & boards')} →</a></p><p class="fine-print">${F.t('国別表紙は旅先のイメージビジュアルです。','Country covers are destination visuals.')} <a href="about.html#image-info">${F.t('画像について','About the images')}</a></p></section>`;}
function related(d){const options=all.filter(x=>x.id!==d.id);return options.sort((a,b)=>b.tags.filter(t=>d.tags.includes(t)).length-a.tags.filter(t=>d.tags.includes(t)).length).slice(0,3);}

function guideSource(url,label){
 const clean=validURL(url);
 return clean?`<a class="guide-source" href="${esc(clean)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:'';
}
function countryMoney(budget){
 const original=window.TORAMI_MONEY.budgetSource(budget);
 return original?window.TORAMI_MONEY.format(original.amount,original.iso):'';
}
function climateTable(d){
 const c=d.climate,t=F.t;if(!c)return '';
 const month=new Date().getMonth(),monthName=i=>t((i+1)+'月',new Intl.DateTimeFormat('en',{month:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2020,i,1))));
 return `<section class="guide-climate guide-paper" id="climate"><header class="guide-heading"><div><p class="eyebrow">CLIMATE</p><h2>${t('旅する月の気候','Climate by month')}</h2><p>${esc(c.place)} · ${t('代表地点の平年値','Reference location · climate normals')}</p></div><label>${t('旅行月','Travel month')}<select id="guide-month">${c.temp.map((_,i)=>`<option value="${i}" ${month===i?'selected':''}>${monthName(i)}</option>`).join('')}</select></label></header><div class="climate-readings" aria-live="polite"><div><span>${t('平均気温','Mean temperature')}</span><b id="guide-temp">${esc(c.temp[month])} °C</b></div><div><span>${t('月間降水量','Monthly rainfall')}</span><b id="guide-rain">${esc(c.rain[month])} mm</b></div></div><details><summary>${t('12カ月を比べる','Compare all 12 months')}</summary><div class="table-scroll"><table><thead><tr><th scope="col">${t('月','Month')}</th>${c.temp.map((_,i)=>`<th scope="col">${monthName(i)}</th>`).join('')}</tr></thead><tbody>${[[c.temp,t('気温','Temp.')+' °C'],[c.rain,t('雨量','Rain')+' mm']].map(([r,label])=>`<tr><th scope="row">${label}</th>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>${guideSource('https://www.worldclim.org/data/worldclim21.html','WorldClim 2.1 · 1970–2000')}</section>`;
}
function journalPlaces(d){
 const t=F.t,visits=d.editorVisits||[],spots=d.editorSpots||[];
 if(!visits.length&&!spots.length)return '';
 const en={'ロサンゼルス':'Los Angeles','カンクン':'Cancún','サンタモニカ':'Santa Monica','アナハイム':'Anaheim','イスラ・ムヘーレス':'Isla Mujeres','ハリウッドサイン':'Hollywood Sign','Paul Smith のピンクの壁':'Paul Smith pink wall','エル・キャピタン劇場':'El Capitan Theatre','サンタモニカ・ピア':'Santa Monica Pier','ピクサー・ピア':'Pixar Pier','カラフルな階段':'Colourful steps'};
 const name=s=>esc(t(s,en[s]||s));
 return `<details class="guide-paper"><summary>${t('旅の記録・訪れた場所','Visit log & places')}</summary>${visits.map(v=>`<p>${esc(v.month)} · ${name(v.city)}</p>`).join('')}<ul>${spots.map(v=>`<li>${name(v.name)} · ${name(v.city)}</li>`).join('')}</ul></details>`;
}
function detail(){
 const t=F.t,d=by(document.body.dataset.destination||Q.get('country'));if(!d)return notFound();
 const b=d.budget||{},safe=d.safety||{},pr=d.practical||{},price=countryMoney(b);
 const records=(window.TORAMI_ALBUMS||[]).filter(a=>a.published&&a.countryId===d.id&&a.photos?.length);
 const rates=Object.entries(ratingNames).filter(([key])=>Number(d.ratings?.[key])>0);
 const hasNotes=d.visited&&(d.review||d.recommendation||rates.length||d.highlights?.length||d.visitCount);
 const monthURL='my-trip.html?country='+encodeURIComponent(d.id),diaryURL='diary.html?country='+encodeURIComponent(d.id);
 const selections=d.tags.filter(id=>themes.some(row=>row[0]===id)).map(id=>{const [,en,ja]=themes.find(row=>row[0]===id);return `<a href="destinations.html?theme=${id}">${esc(t(ja,en))}</a>`}).join('');
 const links=(id,label)=>`<a href="${esc(location.pathname+location.search)}#${id}">${label}</a>`;
 const fact=(label,value,caption='')=>value?`<div><dt>${label}</dt><dd>${esc(value)}</dd>${caption?`<small>${caption}</small>`:''}</div>`:'';
 const region=t(reg[d.region]||d.region,d.region);
 const mapAction=`<a class="button soft" href="${monthURL}#map">${t('My Mapに記録','Mark on My Map')} ↗</a>`;
 const guideName=t(d.ja,d.en);
 const level=Number.isInteger(safe.mofaLevel)?safe.mofaLevel:null;
 const levelNames=[t('危険情報の発出なし','No advisory issued'),t('十分注意','Exercise caution'),t('不要不急の渡航中止','Avoid nonessential travel'),t('渡航中止','Avoid travel'),t('退避','Evacuate')];
 const risk=level===null?(d.code==='JP'?t('日本国内','Domestic destination in Japan'):t('公式情報を確認','Check official advice')):level===0?levelNames[0]:t('域内最高レベル','Highest regional level ')+level+' · '+levelNames[level];
 const stat=(v,label,source,person)=>v?`<div><dt>${label}</dt><dd>${esc(F.compactCount(v[1],person))}</dd><small>${esc(v[0])} · ${guideSource(source,t('出典','Source'))}</small></div>`:'';
 const visitDate=a=>(a.visitMonths?.length?a.visitMonths:[a.date]).filter(Boolean).slice().sort().filter((_,i,r)=>!i||i===r.length-1).map(m=>m.replace('-','.')).join(' – ');
 return `<article class="wrap country-guide">
 <nav class="breadcrumb" aria-label="${t('現在地','Breadcrumb')}"><a href="destinations.html">Explore</a><span>／</span><span>${esc(guideName)}</span>${['sweden','finland'].includes(d.id)?`<a href="countries/${d.id}-en.html">English guide</a>`:''}</nav>
 <header class="guide-cover"><figure>${photo(d,'',true)}<figcaption><details><summary>${esc(d.imageType==='photo'?t('旅先写真','Destination photograph'):t('AIによる旅先イメージ','AI destination illustration'))}</summary>${t('画像の出所','Image source')}${d.imageSource?' · '+guideSource(d.imageSource,'Unsplash'):d.imageType==='photo'?'':' · TORAMI Atlas'}</details></figcaption></figure><div class="guide-title"><p class="eyebrow">${esc(region)} · ${d.visited?t('TORAMI 訪問済み','Visited by TORAMI'):t('TORAMI 未訪問','Not visited by TORAMI')}</p><h1>${esc(guideName)}</h1><p class="guide-title-en">${esc(t(d.en,''))}</p><p class="guide-lede">${esc(t(d.lineJa,d.lineEn||d.lineJa))}</p>${d.summary?`<p>${esc(d.summary)}</p>`:''}${d.visited&&d.ratings?.overall?`<p class="cover-rating">◇ ${t('本人評価 · 総合','Personal rating · Overall')} ${d.ratings.overall.toFixed(1)} / 5</p>`:''}<div class="guide-tags">${selections}</div><p class="guide-quick-facts"><a class="text-link" href="#essentials">${t('旅費・基本情報・渡航情報','Costs, essentials & travel advisory')} ↓</a>${safe.updatedAt?` <small>${t('渡航情報の確認','Advisory checked')} · ${esc(safe.updatedAt)}</small>`:''}</p><div class="guide-actions" id="plan">${mapAction}<button class="button soft" data-save="${d.id}" aria-pressed="${favorites.includes(d.id)}">${favorites.includes(d.id)?t('♥ お気に入り済み','♥ Saved'):t('♡ お気に入り','♡ Favorite')}</button><a class="button guide-plan" href="${monthURL}#planner">${t('計画する','Plan a trip')} ↗</a><button type="button" class="text-button" data-compare-add="${d.id}">${t('比較に追加','Add to compare')} ＋</button></div></div></header>
 <nav class="guide-index" aria-label="${t('ページ内メニュー','Page sections')}">${hasNotes?links('notes',t('トラみの感想','TORAMI’s take')):''}${links('essentials',t('基本情報','Essentials'))}${d.climate?links('climate',t('月別の気候','Climate')):''}${window.TORAMI_REVIEW_GUIDE?.has(d.id)?links('hotel-experience-guide',t('宿・体験','Stays & experiences')):''}${records.length?links('country-diary',t('旅の写真','Photo diary')):''}</nav>
 ${hasNotes?`<section class="guide-paper" id="notes"><p class="eyebrow">TORAMI’S NOTES</p><h2>${t('旅のノート','Personal travel notes')}</h2>${d.recommendation?`<h3>${esc(d.recommendation)}</h3>`:''}${d.reviewTitle?`<h3 class="note-title">${esc(t(d.reviewTitle,d.reviewTitleEn||d.reviewTitle))}</h3>`:''}${d.review?`<p class="note-copy">${esc(t(d.review,d.reviewEn||d.review)).replace(/\n/g,'<br>')}</p>`:''}${d.reviewOriginalJa?`<details><summary>${t('トラみの原文','Original note in Japanese')}</summary><p lang="ja">${esc(d.reviewOriginalJa)}</p></details>`:''}${d.visitCount?`<p>${esc(d.visitCount)} ${t('回訪問','visits')} · ${esc(d.visitedAt)}</p>`:''}<p class="od-score">◇ TORAMI · ${t("おすすめ度","Overall")} <b>${esc(d.ratings.overall||"—")} / 5</b></p><details><summary>${t("項目別の評価","Rating breakdown")}</summary><dl class="guide-facts personal-scores">${rates.filter(([key])=>key!=="overall").map(([key,label])=>fact(t(label,englishRatings[key]),String(d.ratings[key])+' / 5')).join('')}</dl></details>${(d.highlights||[]).map(h=>`<h3>${esc(h.title)}</h3><p>${esc(h.text)}</p>`).join('')}</section>`:''}
 <section class="guide-paper" id="essentials"><header class="guide-heading"><div><p class="eyebrow">BEFORE YOU GO</p><h2>${t('ひと目でわかる旅の基本','Travel essentials')}</h2></div></header><dl class="guide-facts">${`<div><dt>${t('1人1日の現地予算','Local budget per person/day')}</dt><dd>${window.TORAMI_MONEY.budgetMarkup(b,true)}</dd>${price?`<small><a href="${esc(location.pathname+location.search)}#guide-budget">${t('内訳・換算','Basis & conversion')} ↓</a></small>`:''}</div>`}${fact(t('通貨','Currency'),pr.currency)}${fact(t('言語','Language'),pr.language)}${d.season?.length?fact(t('おすすめの月','Suggested months'),d.season.join(' / ')):''}</dl><div class="guide-advisory"><div><span class="guide-advisory-label">${t('外務省の渡航情報','Japan MOFA travel advisory')}</span><strong>${esc(risk)}</strong>${safe.updatedAt?`<small>${t('確認','Checked')} ${esc(safe.updatedAt)}</small>`:''}</div>${d.code==='JP'?'':guideSource(safe.source||'https://www.anzen.mofa.go.jp/',t('地域別の最新情報','Latest regional advice'))}</div>
 ${price?`<details id="guide-budget"><summary>${t('現地予算の算出条件','Budget estimate details')}</summary><p>${window.TORAMI_MONEY.budgetMarkup(b)} · ${t('収録','Recorded')} ${esc(b.updatedAt)}</p>${guideSource(b.source,t('費用の出典','Budget source'))}</details>`:''}
 <details><summary>${t('統計・出典','Statistics and sources')}</summary><dl class="guide-facts">${stat(d.arrivalsLast,t('国際観光客到着数','International arrivals'),d.arrSource,false)}${stat(d.population,t('人口','Population'),'https://data.worldbank.org/indicator/SP.POP.TOTL',true)}${fact(t('物価水準','Price level'),pr.prices,pr.prices?guideSource('https://data.worldbank.org/indicator/PA.NUS.PRVT.PP','PPP')+' · '+guideSource('https://data.worldbank.org/indicator/PA.NUS.FCRF',t('為替','Exchange rate')):'')}</dl>${guideSource('https://github.com/restcountries/restcountries','Currency & language · REST Countries')}</details>
 ${[pr.access,pr.clothing,pr.tips].some(Boolean)?`<dl class="guide-facts">${fact(t('アクセス','Getting there'),pr.access)}${fact(t('服装','What to wear'),pr.clothing)}${fact(t('旅のヒント','Travel tips'),pr.tips)}</dl>`:''}</section>
 ${window.TORAMI_REVIEW_GUIDE?.panel({view:'guide',countryId:d.id,lang:t('ja','en')})||''}
 ${climateTable(d)}
 ${journalPlaces(d)}${records.length?`<section class="guide-paper" id="country-diary"><header class="guide-heading"><div><p class="eyebrow">TORAMI’S PHOTO DIARY</p><h2>${t('旅先で撮った写真','Photographed on the journey')}</h2></div></header><div class="guide-albums">${records.map(a=>`<a href="${diaryURL}&amp;city=${encodeURIComponent(a.cityKey||a.cityId||'')}"><img ${imageAttrs(a.cover||a.photos[0].src)} alt="${esc(t(a.title,a.titleEn||a.title))}" loading="lazy"><span><small>${esc(visitDate(a))}</small><b>${esc(t(a.cityJa||a.cityId,a.cityEn||a.cityId))}</b>${a.photos.length}${t('枚を見る',' photos')} ↗</span></a>`).join('')}</div></section>`:''}

 ${F.registeredCities().some(c=>c.countryId===d.id)?`<section class="guide-paper"><h2>${t('都市ガイド','City guides')}</h2><div class="guide-tags">${F.registeredCities().filter(c=>c.countryId===d.id).map(c=>`<a href="${esc(F.cityLink(c))}">${esc(t(c.ja,c.en))} →</a>`).join('')}</div></section>`:''}
 <div class="guide-secondary"><a class="text-link" href="contact.html?country=${encodeURIComponent(d.id)}">${t("この旅先について相談する","Discuss this destination")} ↗</a><button type="button" class="text-button" data-country-share="${d.id}">${t('この旅先をシェア','Share destination')} ↗</button><p class="share-status" role="status"></p></div>
 <section class="country-section"><div class="guide-heading"><div><p class="eyebrow">EXPLORE MORE</p><h2>${t('雰囲気の似た旅先','Similar destinations')}</h2></div></div><div class="destination-grid related-grid">${related(d).map(card).join('')}</div></section></article>`;
}
function gacha(){return `${head('Travel Gacha','行き先が決まらない日に。','気になるテーマを選んで、ひと回し。')}<div class="wrap page-body"><section class="gacha-layout"><div class="gacha-stage glass"><p class="eyebrow">YOUR NEXT ADVENTURE</p><div class="gacha-machine" id="gacha-machine"><img class="machine-body" src="assets/launch/travel-gacha-machine.webp" alt="${F.t('宝石の旅ガチャ','Crystal travel capsule machine')}" width="800" height="1000"><div class="globe-interior" aria-hidden="true"><i></i></div><i class="release-lever" aria-hidden="true"></i><div class="prize-capsule" aria-hidden="true"></div><div class="prize-flash" aria-hidden="true"></div></div><button class="machine-spin" id="spin-button">${F.t("ガチャを回す","Draw a destination")}</button><p class="draw-status" id="draw-status" role="status">次は、どこへ行こう。</p></div><details class="gacha-controls glass"><summary>${F.t("抽選条件を選ぶ","Filter the draw")}</summary><label>旅の気分<select id="gacha-theme"><option value="">すべての気分</option>${themes.filter(x=>all.some(d=>d.tags.includes(x[0]))).map(([k,e,j])=>`<option value="${k}" ${Q.get('theme')===k?'selected':''}>${F.t(j,e)}</option>`).join('')}${[['solo','一人旅 · 評価5','Solo · 5/5'],['scenery','写真映え · 景色5','Scenery · 5/5'],['luxury','ご褒美','Luxury']].filter(([k])=>all.some(d=>drops.get(k)?.test(d)||d.tags.includes(k))).map(([k,j,e])=>`<option value="${k}">${F.t(j,e)}</option>`).join('')}</select></label><label>行きたいエリア<select id="gacha-region">${Object.entries(reg).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label>抽選する旅先<select id="gacha-collection"><option value="all">すべての国・地域</option><option value="visited">トラみちゃんの訪問先</option></select></label><p class="gacha-count" id="gacha-count"></p><div class="control-divider"></div><p>気分が決まらないときは…</p><a class="text-link" href="personality.html">Travel Personality ↗</a></details></section><section class="gacha-result" id="gacha-result" aria-live="polite"></section><section class="gacha-history glass"><h2>Recent journeys</h2><div id="gacha-history-list"></div></section></div>`;}
const quizOptions=[['旅先で、いちばん心が動くのは？',['透き通る海','美しい街並み','壮大な自然','歴史を感じる場所']],['理想の休日の過ごし方は？',['波音を聞いてのんびり','カフェと路地を散歩','森や山で深呼吸','古い物語を探検']],['旅から持ち帰りたいものは？',['ゆったりした気持ち','街角の小さなときめき','忘れられない絶景','知らなかった世界の発見']]];
const quizTypes=[['beach','Crystal Coast Dreamer','海辺で心をほどく旅'],['city','Romantic City Wanderer','街角の物語を探す旅'],['nature','Nature & Wonder Seeker','写真に収まりきらない景色へ。'],['history','Timeless Story Collector','時を越える物語を集める旅']];
function quizHTML(step,answers){if(step===3){let scores=[0,0,0,0];answers.forEach(x=>scores[x]++);const chosen=answers.find(x=>scores[x]===Math.max(...scores)),r=quizTypes[chosen];return `<p class="eyebrow">YOUR TRAVEL PERSONALITY</p><h3>${r[1]}</h3><p>${r[2]}</p>${btn('このタイプの旅先を見る','destinations.html?theme='+r[0])}<button class="text-button" data-quiz-apply="${r[0]}">この気分でガチャを回す ↑</button><button class="text-button" id="quiz-reset">もう一度診断する</button><p class="fine-print">旅の気分を探すエンターテインメント診断です。</p>`;}return `<p class="eyebrow">${step+1} / 3</p><h3>${quizOptions[step][0]}</h3><div class="quiz-options">${quizOptions[step][1].map((s,i)=>`<button data-answer="${i}">${s}<span>↗</span></button>`).join('')}</div>${step?'<button id="quiz-back" class="text-button">← 前の質問</button>':''}`;}
function resultHTML(d){
 const filters=['gacha-theme','gacha-region','gacha-budget','gacha-kind'].map(id=>document.getElementById(id)).filter(el=>el?.selectedIndex>0).map(el=>el.selectedOptions[0].textContent);
 const budget=d.budget?.updatedAt&&window.TORAMI_MONEY?.budgetAmount(d.budget)>0?window.TORAMI_MONEY.budgetMarkup(d.budget,true):'';
 return `<article class="destiny-card glass"><div class="result-image">${photo(d,'',true)}</div><div class="result-copy"><p class="eyebrow">YOUR TRAVEL DESTINY</p><h2>${esc(d.en)}</h2>${F.t('ja','en')==='ja'?`<h3>${esc(d.ja)}</h3>`:''}${d.safety?.mofaLevel>=2?`<a class="jewel-action" target="_blank" rel="noopener" href="${esc(d.safety.source)}">${F.t('外務省の地域別危険情報を見る','Read Japan’s regional travel advisory')} ↗</a>`:''}${filters.length?`<p>${F.t("抽選条件","Your draw")} · ${esc(filters.join(" / "))}</p>`:""}${budget?`<p>${F.t("現地予算／日","Daily budget")} · ${budget}</p>`:""}${d.season?.length?`<p>${F.t("おすすめの月","Suggested months")} · ${esc(d.season.join(" / "))}</p>`:""}<p class="result-line">${esc(F.t(d.lineJa,d.lineEn))}</p>${btn(F.t('旅先の詳細を見る','Open destination guide'),href(d))}<div class="result-actions">${heart(d)}<button class="button soft" id="result-share">シェア ↗</button>${F.exportFormat()}<button class="button soft" id="result-export">画像を保存 ↓</button></div><p class="share-status" role="status"></p><button class="text-button" id="spin-again">もう一度ガチャへ ↑</button></div></article>`;}
function rankings(){const selected=Object.hasOwn(rankOptions,Q.get('type'))?Q.get('type'):'dailyCost';return `${head('Real Rankings','旅したからこそ、伝えたい。','旅費や観光統計、トラみちゃんの体験評価から旅先を比較。')}<div class="wrap page-body"><div class="ranking-tabs" role="group" aria-label="ランキングの種類">${Object.entries(rankOptions).map(([k,l])=>`<button data-rank="${k}" aria-pressed="${selected===k}">${l}</button>`).join('')}</div><section id="ranking-results">${rankingHTML(selected)}</section></div>`;}
let rankDirection='default',expanded=false,rankYear='2025';
function rankingHTML(key){
 const cost=key==='dailyCost', arrivals=key==='arrivals';
 const score=d=>cost?d.budget?.daily:arrivals?(String(d.arrivalsLast?.[0])===rankYear?d.arrivalsLast[1]:0):(d.visited?d.ratings?.[key]:0);
 const rows=all.filter(d=>score(d)>0).sort((a,b)=>(score(a)-score(b))*(cost?1:-1));
 let rank=0;const ranked=rows.map((d,i)=>{if(!i||score(rows[i-1])!==score(d))rank=i+1;return {d,rank}});
 if(rankDirection==='reverse')ranked.reverse();
 const years=[...new Set(all.filter(d=>d.arrivalsLast).map(d=>String(d.arrivalsLast[0])))].sort().reverse();
 return `<section class="rank-panel glass"><h2>${esc(rankOptions[key])}</h2><p class="fine-print">${rows.length}カ国の収録値</p><div class="rank-tools">${arrivals?`<label>収録年 <select id="rank-year">${years.map(y=>`<option ${y===rankYear?'selected':''}>${y}</option>`).join('')}</select></label>`:''}<label>並び順 <select id="rank-order"><option value="default">上位から</option><option value="reverse" ${rankDirection==='reverse'?'selected':''}>下位から</option></select></label></div><ol class="objective-ranks">${ranked.slice(0,expanded?undefined:10).map(({d,rank})=>`<li><span>${rank}</span><a href="${href(d)}">${esc(d.ja)}</a><strong>${cost?'¥':''}${arrivals?F.compactCount(score(d)):score(d).toLocaleString()}${cost||arrivals?'':' / 5'}</strong></li>`).join('')}</ol>${!rows.length?'評価はまだありません。':''}${rows.length>10?`<button id="rank-more" class="button soft">${expanded?'閉じる':'もっと見る'}</button>`:''}</section>`
}
function story(s){const d=by(s.country);if(!d||!s.photos?.length)return '';return `<article class="diary-card glass"><button class="diary-cover" data-story="${esc(s.id)}"><img ${imageAttrs(safePhoto(s.photos[0].src))} alt="${esc(s.photos[0].alt||s.title)}" loading="lazy"><span>${s.photos.length} PHOTOS ↗</span></button><div><p class="eyebrow">${esc(d.en)} · ${esc(s.date)}</p><h3><button class="text-button" data-story="${esc(s.id)}">${esc(s.title)}</button></h3><p>${esc(s.caption||'')}</p><div class="tags">${(s.emotions||[]).map(x=>`<span>${esc(x)}</span>`).join('')}</div></div></article>`;}
function diary(){let records=D.diaries.filter(s=>s.published);let country=Q.get('country')||'';return `${head('Travel Diary','私の目で見た、世界のかけら。','ここには、実際に旅先で撮った写真と、その日の気持ちを。')}<div class="wrap page-body"><div class="diary-toolbar glass"><label>旅先のアルバム<select id="diary-country"><option value="">すべての旅先</option>${all.filter(d=>d.visited||records.some(s=>s.country===d.id)).map(d=>`<option value="${d.id}" ${country===d.id?'selected':''}>${esc(d.ja)}</option>`).join('')}</select></label><p id="diary-count">${records.filter(s=>!country||s.country===country).length}つの旅の記録</p></div><div class="diary-grid" id="diary-grid">${diaryList(country)}</div></div>`;}
function diaryList(country){const entries=D.diaries.filter(s=>s.published&&(!country||s.country===country)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));return entries.length?entries.map(story).join(''):empty('Dear travel diary,','一枚の写真、一瞬の気持ち。アルバムの最初のページは、これから。');}
function imagePolicy(){return `<section class="wrap image-policy" id="image-info"><h2>${F.t('画像について','About the images')}</h2><p>${F.t('国別表紙にはAIで制作したイメージビジュアルを使用しています。旅の記録には、トラみが現地で撮影した写真を掲載しています。','Destination covers include AI-generated artwork. Photographs in the travel diary were taken by TORAMI on location.')}</p><a href="diary.html">${F.t('旅の記録を見る','Open the travel diary')} →</a></section>`;}
function about(){return `${head('The Story of TORAMI','次の旅に恋する場所。')}<section class="wrap page-body"><div class="about-panel glass"><div class="about-pearl"><span>${all.filter(d=>d.visited).length}<small>COUNTRIES VISITED</small></span></div><div><p class="eyebrow">COLLECT MOMENTS</p><h2>For the places<br>that stay with you.</h2><p>世界を旅して集めた、私だけの宝物。<br>TORAMI TRAVELは、トラみちゃんの旅の記録と、次の旅へのときめきを集める場所です。</p><p>写真から心の動く場所を探したり、ガチャで思いがけない旅先に出会ったり。本音の評価と、実際の旅の写真を、少しずつ重ねていきます。</p><a class="instagram-pill" href="${profile}" data-action="instagram_click/profile" target="_blank" rel="noopener noreferrer">Instagram @findmeoutthere25 ↗</a></div></div><div class="about-notes"><h2>このサイトの写真と記録について</h2><p>197カ国のカードは、旅先を表現するためのイメージビジュアルです。トラみちゃんが撮った写真はDiaryで紹介します。</p><p>おすすめ度とランキングは個人の体験をもとに作成します。治安・予算・季節の情報には確認日を添え、空欄を推測で補いません。</p><p>♡やチェックリストはこのブラウザ内に保存されます。アクセス解析にはGoatCounterを利用しています。</p></div></section>`;}
function notFound(){return `${head('A little detour.','このページは見つかりませんでした。')}<div class="wrap page-body">${empty('Let’s find another path.','旅先一覧から、次に心が動く場所を探してみてね。','destinations.html')}</div>`;}
function toggleFavorite(id){try{const ids=JSON.parse(localStorage.getItem('torami-saved')||'[]');if(!Array.isArray(ids))return false;const updated=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];localStorage.setItem('torami-saved',JSON.stringify(updated));favorites=updated;track(updated.includes(id)?'favorite_add':'favorite_remove',id);return true}catch{return false}}
// Every collection uses the same predicate for its cover, count and destination list.
const tag = (...tags) => d => tags.some(k => d.tags?.includes(k));
const five = metric => d => d.visited && d.ratings?.[metric] === 5;
const topReview = kind => r => r.kind === kind && r.publication === 'public' && (r.ratings?.overall ?? r.rating) === 5;
const dropDefinitions = [
 ['blue','Into the Blue','海とリゾート','Coasts & islands','GR',tag('beach','resort')],
 ['winter','Frost & Wonder','雪と冬の旅','Winter escapes','FI',tag('winter')],
 ['city','City Reverie','美しい街並み','City walks','IT',tag('city')],
 ['wild','Wild Beauty','自然と絶景','Into the wild','IS',tag('nature','views')],
 ['food','A Taste of the World','食事の体験評価 5','Food · rated 5/5','TH',five('food')],
 ['stays','Dreamy Stays','宿泊の総合評価 5','Stays · rated 5/5','MX',topReview('hotel'),'hotel'],
 ['golden','Golden Hours','ロマンチックな旅','Romantic places','FR',tag('romance')],
 ['dark','After Dark','夜景とナイトライフ','After nightfall','HK',tag('nightlife','nightscape')],
 ['once','Once in a Lifetime','冒険の旅','Adventure travel','PE',tag('adventure')],
 ['hidden','Hidden Jewels','穴場の体験評価 5','Hidden gems · rated 5/5','VN',five('hidden')],
 ['solo','Solo Escapes','ひとり旅の体験評価 5','Solo travel · rated 5/5','SE',five('solo')],
 ['christmas','Christmas Abroad','海外のクリスマス','Christmas journeys','DE',d=>new Date().getUTCMonth()>=10 && tag('christmas')(d)],
 ['favorites',"TORAMI’s Favorites",'おすすめ度 5','Overall · rated 5/5','SE',five('overall')],
 ['value','Worth Every Penny','コスパの体験評価 5','Value · rated 5/5','VN',five('value')],
 ['scenery','Picture Perfect','景色の体験評価 5','Scenery · rated 5/5','NO',five('scenery')],
 ['return','Again & Again','再訪したい度 5','Would revisit · rated 5/5','US',five('return')],
 ['experiences','Best Experiences','体験の総合評価 5','Tours · rated 5/5','PT',topReview('activity'),'activity'],
 ['season','In Season','今月が旅どき','In season this month','AU',d=>d.season?.includes(new Date().getUTCMonth()+1)],
 ['new','Just Discovered','最近の新着','Recently added','',d=>{const age=Date.now()-Date.parse(d.addedAt);return age>=0&&age<30*86400000}]
];
const drops = new Map(dropDefinitions.map(([id,en,ja,detail,preferred,test,kind])=>[id,{id,en,ja,detail,preferred,test,kind}]));
function dropUrl(drop){
 if(["blue", "winter", "city", "wild", "food", "stays", "golden", "hidden", "solo", "favorites", "value", "scenery", "return", "experiences"].includes(drop.id))return 'drops/'+drop.id+'.html';
 return drop.kind?'reviews.html?reviewsView=guide&reviewsKind='+drop.kind+'&drop='+drop.id:'destinations.html?drop='+drop.id;
}
function editOrder(items){
 const month=new Date().getUTCMonth()+1;
 const score=d=>(d.visited?2:0)+(d.ratings?.overall||0)+(d.season?.includes(month)?2:0);
 const regions=new Map();
 for(const d of [...items].sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id))){
  if(!regions.has(d.region))regions.set(d.region,[]);
  regions.get(d.region).push(d);
 }
 const result=[];
 for(let i=0;result.length<items.length;i++)for(const group of regions.values())if(group[i])result.push(group[i]);
 return result;
}

const F=window.TORAMI_FEATURES({drops,dropUrl,paintTextures,imageAttrs,toggleFavorite,D,all,by,esc,head,card,photo,href,heart,crystalMap,mapHeading,mapZoomControls,bindMapZoom,openDialog,track,SSR,page});
const atlas=page==='home'?window.TORAMI_ATLAS({paintTextures,all,by,t:F.t,esc,photo,href,validURL,compactCount:F.compactCount,visitedIds:F.visitedIds}):null;
const shop=window.TORAMI_BOUTIQUE?.({t:F.t,esc,track,openDialog});
const bannerList={
 destinations:['Find Your Next Journey.','心惹かれる景色から、旅先を探す。','Find your next destination through the places that move you.'],
 discover:['Discover','遊びながら、次の旅に出会う。','Find a destination through play.'],
 mytrip:['My Trip','わたしの地図と、これからの旅。','Your map, saved places and future journeys.'],
 diary:['Travel Diary','旅先で出会った景色を、写真で。','Original photographs from the road.'],
 boutique:['TORAMI Boutique','旅のときめきを、手元に。','Dream it. Keep it. Travel with it.']
};
function banner(){
 const item=bannerList[page];
 const drop=drops.get(document.body.dataset.collection||Q.get('drop'));
 if(page==='destinations'&&drop)return head(drop.en,F.t(drop.ja,drop.detail));
 return item?head(item[0],F.t(item[1],item[2])):'';
}
function currency(){
 return ['country','rankings','compare','reviews','gacha','mytrip'].includes(page) ? `<div class="page-currency">${F.t('表示通貨','Currency')} ${window.TORAMI_MONEY.selector()}</div>`:'';
}
const email='torami.travel25@gmail.com';
const profile='https://www.instagram.com/findmeoutthere25/';
function odysseyHome(){
 const t=F.t, prompt=t('国・都市・宿・体験を探す','Search places & stays');
 const quick=[['camera','国から探す','Countries','destinations.html'],['book','都市から探す','Cities','city.html'],['diamond','旅のテーマ','Travel themes','destinations.html#themes'],['plane','旅ガチャ','Travel gacha','gacha.html']];
 return `<section class="aurora-hero">
 <div class="scenery-bubbles" aria-hidden="true">${['alps','aegean','riviera','paris','canal','abbey'].map(key=>`<i class="scene-${key}"></i>`).join('')}</div><div class="aurora-bubbles" aria-hidden="true">${Array.from({length:5},()=>'<img src="assets/aurora/soap-bubble.svg" width="48" height="48" alt="">').join('')}</div>
 <div class="aurora-center"><h1><img class="aurora-logo" src="assets/img/torami-pearl.webp" srcset="assets/aurora/torami-pearl-768.webp 768w, assets/img/torami-pearl.webp 1400w" sizes="(max-width:767px) min(64vw,280px), (max-width:1280px) 38vw, 480px" alt="TORAMI" width="1400" height="467"><span>TRAVEL</span></h1>
 <p class="aurora-tagline">${t('世界のまだ見ぬ景色に、会いにいこう。','Discover the world beyond the map.')}</p>
 <div class="aurora-search"><form class="atlas-search" action="destinations.html" role="search"><input type="hidden" name="lang" value="${t('ja','en')}"><label><span aria-hidden="true">⌕</span><input name="q" type="search" placeholder="${prompt}" aria-label="${prompt}" autocomplete="off"></label><button aria-label="${t('検索','Search')}">→</button></form><div id="atlas-suggestions" hidden></div></div>
 <div class="hero-plan"><a class="button" href="my-trip.html?lang=${t('ja','en')}#planner">${t('自分の旅を作る','Plan my trip')} →</a></div>
 <nav class="aurora-quick" aria-label="${t('旅の入口','Explore travel')}">${quick.map(([icon,ja,en,url])=>`<a href="${url}"><img src="assets/torami-crystal/icons/travel/${icon}.svg" alt="" width="21" height="21"><span>${t(ja,en)}</span></a>`).join('')}</nav></div></section>`;
}
// Reserve space for distant editorial artwork. Decode it as the reader approaches.
function distantArt(markup,ratio){
 return `<div class="distant-art" style="aspect-ratio:${ratio}"><template>${markup}</template><noscript>${markup}</noscript></div>`;
}
function bindDistantArt(){
 const items=root.querySelectorAll('.distant-art');
 const load=el=>{const slot=el.querySelector('template');if(slot)el.replaceChildren(slot.content)};
 if(!window.IntersectionObserver){items.forEach(load);return}
 const observer=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries)if(isIntersecting){load(target);observer.unobserve(target)}
 },{rootMargin:'500px 0px'});
 const observe=()=>items.forEach(el=>{if(el.querySelector('template'))observer.observe(el)});
 observe();
 window.addEventListener('pagehide',()=>observer.disconnect());
 window.addEventListener('pageshow',e=>{if(e.persisted)observe()});
}
function homeDiscover(){
 const t=F.t,items=[['gacha.html','GR','旅ガチャ','Travel Gacha'],['personality.html','IT','旅タイプ診断','Travel Personality'],['quiz.html','EG','旅クイズ','Travel Quiz'],['discover.html#daily-jewel','JP','今日の旅先','Daily Jewel']];
 return `<section class="aurora-section">${sectionTitle('Discover',t('次の旅を、遊んで見つける','Find a journey through play'),'discover.html')}<div class="play-shelf">${items.map(([url,code,ja,en])=>`<a href="${url}">${distantArt(photo(by(code)),'2 / 1')}<span>${t(ja,en)} <i>↗</i></span></a>`).join('')}</div></section>`;
}
function homeReviews(){
 const t=F.t,rows=window.TORAMI_TRAVEL_REVIEWS?.items||[];
 const kinds=[['hotel','stays','宿泊','Stays'],['activity','experiences','ツアー・体験','Experiences']];
 return `<section class="aurora-section">${sectionTitle('Stays & Experiences',t('泊まった宿と、現地での体験','First-hand stays and tours'),'reviews.html')}<div class="od-duo aurora-reviews">${kinds.map(([kind,art,ja,en])=>{
  const count=rows.filter(r=>r.kind===kind&&r.publication==='public').length;
  return `<a href="reviews.html?reviewsView=guide&amp;reviewsKind=${kind}">${distantArt(`<img loading="lazy" decoding="async" src="assets/launch/${art}-category-600.webp" srcset="assets/launch/${art}-category-600.webp 600w, assets/launch/${art}-category.webp 1440w" sizes="(max-width:767px) 45vw, 520px" alt="">`,'2.7 / 1')}<div><small>${t('カテゴリーイメージ','Category illustration')}</small><h3>${t(ja,en)}</h3><span>${count} ${t('件の記録','records')} →</span></div></a>`;
 }).join('')}</div></section>`;
}
function sectionTitle(en,ja,url=''){
 return `<header class="aurora-heading"><div><h2>${en}</h2><p>${esc(ja)}</p></div>${url?`<a href="${url}">${F.t('すべて見る','View all')} ↗</a>`:''}</header>`;
}
function editorial(){
 const t=F.t,used=new Set(),cards=[];
 for(const drop of drops.values()){
  const rows=(drop.kind?(window.TORAMI_TRAVEL_REVIEWS?.items||[]):all).filter(drop.test);
  if(!rows.length)continue;
  const countries=drop.kind?rows.map(r=>by(r.countryId)).filter(Boolean):rows;
  const d=countries.find(d=>d.code===drop.preferred&&!used.has(d.id))||countries.find(d=>!used.has(d.id))||countries[0];
  used.add(d.id);
  cards.push(`<article class="drop-card"><a href="${esc(dropUrl(drop))}" data-drop="${drop.id}">${photo(d)}<span class="drop-copy"><strong>${esc(drop.en)}</strong><small>${esc(t(drop.ja,drop.detail))} · ${rows.length}</small></span></a>${F.editButton('drop-'+drop.id,d.id)}</article>`);
 }
 return `<section class="aurora-section" id="travel-drops">${sectionTitle('Travel Drops',t('TORAMIが選んだ旅の特集','Curated travel collections'))}<div class="drop-grid">${cards.slice(0,6).join('')}</div>${cards.length>6?`<details class="extra-drops"><summary>${t('特集をもっと見る','More collections')} ＋</summary><template>${cards.slice(6).join('')}</template><div class="drop-grid"></div></details>`:''}</section>`;
}
function motionAndImpressions(){
 const hero=root.querySelector('.aurora-hero');
 const cards=new Set(),timers=new Map(),seen=new Set();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false;
 const inView=()=>{const r=hero.getBoundingClientRect();return r.bottom>0 && r.top<innerHeight};
 const update=()=>hero.classList.toggle('floating',visible&&!document.hidden&&!reduced.matches);
 const cancel=el=>{clearTimeout(timers.get(el));timers.delete(el)};
 const qualify=el=>{cancel(el);if(document.hidden||seen.has(el.dataset.drop))return;
  timers.set(el,setTimeout(()=>{if(!document.hidden){seen.add(el.dataset.drop);track('drop_impression/'+el.dataset.drop,F.t('ja','en'));watch.unobserve(el)}timers.delete(el)},1000));
 };
 const watch=new IntersectionObserver(entries=>{for(const e of entries){
  if(e.target===hero){visible=e.isIntersecting;update();continue}
  if(e.intersectionRatio>=.5){cards.add(e.target);qualify(e.target)}else{cards.delete(e.target);cancel(e.target)}
 }},{threshold:[0,.5]});
 const observe=()=>{watch.observe(hero);root.querySelectorAll('[data-drop]').forEach(el=>{if(!seen.has(el.dataset.drop))watch.observe(el)})};
 const visibility=()=>{visible=inView();update();cards.forEach(qualify)};
 const extra=root.querySelector('.extra-drops');
 extra?.addEventListener('toggle',()=>{const temp=extra.querySelector('template');if(extra.open&&temp){extra.querySelector('.drop-grid').append(temp.content);temp.remove();observe()}});
 const stop=()=>{watch.disconnect();timers.forEach(clearTimeout);timers.clear();cards.clear();visible=false;update();document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',update)};
 const start=()=>{
  visibility();
  observe();
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',update);
 };
 window.addEventListener('pagehide',stop);window.addEventListener('pageshow',e=>{if(e.persisted)start()});
 start();
}
function contactPanel(){
 const t=F.t;
 return `<section class="od-contact wrap"><header class="editorial-hero contact-hero"><img src="assets/img/covers-720/los-angeles-9.webp" alt="" width="720" height="960" decoding="async"><h1>Let’s Create Together.</h1><p>${t('旅のときめきを、世界へ。','Bring the joy of travel to the world.')}</p></header><div class="jc jc-panel"><h2>Work with TORAMI</h2><p>${t('現地で撮った写真と言葉、旅費や気候のデータで、旅を選ぶ人に届く記事・動画・比較資料を制作します。未体験の内容を体験談として掲載せず、広告は明記します。','We pair first-hand photography and writing with travel costs and climate data for features, video and visual guides. We label sponsorships and keep first-hand reviews distinct.')}</p><a href="https://horami55555.github.io/photomi_gallery/ja/" rel="noopener">PHOTOMI GALLERY · ${t('写真制作のご相談','Photography collaborations')} ↗</a></div><div class="od-duo contact-routes"><article><h2>${t('メールで相談する','Email us')}</h2><p>${email}</p><a class="button" id="mail-draft" href="mailto:${email}" data-action="inquiry_click/email">${t('メールの下書きを開く','Open email draft')}</a><button type="button" class="text-button" data-copy="address">${t('アドレスをコピー','Copy address')}</button></article><article><h2>${t('Instagramで相談する','Message on Instagram')}</h2><p>@findmeoutthere25</p><a class="button" href="https://ig.me/m/findmeoutthere25" target="_blank" rel="noopener noreferrer" data-action="inquiry_click/instagram">${t('DMを開く','Open DM')} ↗</a><a href="${profile}" target="_blank" rel="noopener noreferrer" data-action="instagram_click/profile">${t('プロフィールを見る','View profile')} ↗</a></article></div><div class="contact-topics"><label for="inquiry-topic">${t('相談分野','Inquiry topic')}</label><select id="inquiry-topic">${[['','選択してください','Select a topic'],['tourism','観光地PR','Destination PR'],['hotel','ホテル・リゾート','Hotels & resorts'],['activity','ツアー・体験','Tours & activities'],['product','旅行商品','Travel products'],['content','デジタルコンテンツ制作','Digital editorial'],['photo','写真・動画','Photography & video'],['social','SNSコラボ','Social collaboration'],['analysis','旅行データ分析・可視化','Travel data & visualisation'],['other','その他','Other inquiries']].map(([id,ja,en])=>`<option value="${id}">${t(ja,en)}</option>`).join('')}</select><div id="topic-chips"></div></div><details><summary>${t('相談文を編集・コピー','Edit or copy the inquiry')}</summary><label for="inquiry-body">${t('相談内容','Your inquiry')}</label><textarea id="inquiry-body" rows="7"></textarea><button class="button soft" data-copy="draft">${t('相談文をコピー','Copy inquiry')}</button></details><output id="copy-status" aria-live="polite"></output></section>`;
}
function bindContact(){
 const t=F.t, topic=document.querySelector('#inquiry-topic'), body=document.querySelector('#inquiry-body');
 if(!topic)return;
 const chips=document.getElementById('topic-chips');
 for(const opt of [...topic.options].slice(1)){
  const b=document.createElement('button');b.type='button';b.textContent=opt.text;b.value=opt.value;b.setAttribute('aria-pressed','false');
  b.onclick=()=>{topic.value=topic.value===b.value?'':b.value;topic.dispatchEvent(new Event('change'))};chips.append(b);
 }
 topic.classList.add('sr-only');topic.tabIndex=-1;
 const ref=by(Q.get('country')), subject=()=>t('TORAMIへのご相談','Inquiry for TORAMI')+(topic.value?' · '+topic.selectedOptions[0].text:'');
 const update=()=>{document.querySelector('#mail-draft').href='mailto:'+email+'?subject='+encodeURIComponent(subject())+'&body='+encodeURIComponent(body.value)};
 body.value=t('ご相談内容：\n対象地域・商品：\n掲載媒体：\n希望時期：\nご予算（任意）：','Inquiry:\nDestination or product:\nPublication:\nPreferred dates:\nBudget (optional):');
 if(ref)body.value+='\n'+t('関連する旅先','Destination')+' · '+t(ref.ja,ref.en)+'\n'+new URL(href(ref),document.baseURI).href;
 const review=window.TORAMI_TRAVEL_REVIEWS?.items.find(r=>r.id===Q.get('review'));
 if(review){const dest=by(review.countryId);body.value+='\n'+t(review.name.ja,review.name.en)+'\n'+new URL(dest?href(dest)+'?review='+encodeURIComponent(review.id):'reviews.html',document.baseURI).href}
 update();topic.onchange=()=>{for(const b of chips.children)b.setAttribute("aria-pressed",String(b.value===topic.value));update();if(topic.value)track('service_select',topic.value)};body.oninput=update;
 for(const b of document.querySelectorAll('[data-copy]'))b.onclick=async()=>{
  const value=b.dataset.copy==='address'?email:subject()+'\n\n'+body.value;
  const output=document.querySelector('#copy-status');
  try{await navigator.clipboard.writeText(value);track('inquiry_click/copy',t('ja','en'));output.textContent=t('コピーしました','Copied')}catch{output.textContent=value;const range=document.createRange();range.selectNodeContents(output);getSelection().removeAllRanges();getSelection().addRange(range)}
 };
}
function sisterBrand(){
 const t=F.t;
 const brands=[['photomi','PHOTOMI GALLERY','photomi-aurora.webp','https://horami55555.github.io/photomi_gallery/'+t('ja','en')+'/','photomi.camera25',t('レンズ越しに見つける、世界のきらめき。','Explore the world through photography.')],['horami','HORAMI CINEMA','horami-og.webp','https://horami55555.github.io/horami_cinema/index.html?lang='+t('ja','en'),'dontlookback25',t('映画の世界へ、もう一歩。','Step into the world of cinema.')]];
 return `
<section class="od-section wrap"><h2>${t('もっと、世界を楽しむ。','Our sister brands')}</h2><div class="od-duo">${brands.map(([id,name,img,url,ig,desc])=>`<article><a href="${url}" target="_blank" rel="noopener noreferrer" data-action="sister_click/${id}/site">${distantArt(`<img class="od-og" width="1200" height="630" decoding="async" loading="lazy" alt="${name}" src="assets/img/brands/${img}">`,'1200 / 630')}</a><h3>${name}</h3><p>${desc}</p><a href="${url}" target="_blank" rel="noopener noreferrer" data-action="sister_click/${id}/site">${t('サイトを見る','Visit site')} ↗</a> · <a href="https://www.instagram.com/${ig}/" target="_blank" rel="noopener noreferrer" data-action="sister_click/${id}/instagram">Instagram ↗</a></article>`).join('')}</div></section>`;
}
function dailyJewel(){
 const t=F.t,eligible=all.filter(d=>d.visited&&d.ratings?.overall>=4&&d.safety?.mofaLevel!=null&&d.safety.mofaLevel<2);
 if(!eligible.length)return '';
 const now=new Date(), day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
 const d=eligible[day%eligible.length];
 return `<section class="od-work daily-jewel wrap" id="daily-jewel">${photo(d)}<div><small class="daily-mark"><img src="assets/launch/daily-jewel-aquamarine-240.webp" width="42" height="42" alt="" loading="lazy"> Daily Jewel</small><h2>${esc(t(d.ja,d.en))}</h2><p>${t('トラみのおすすめ度','TORAMI’s personal rating')} · ${d.ratings.overall}/5</p>${btn(t('旅ガイドを開く','View travel guide'),href(d))}${heart(d)}</div></section>`;
}
let mounted=false;
window.journeyLinks=(id,review='')=>{
 const q='my-trip.html?'+new URLSearchParams({country:id.split('~')[0],place:id,lang:F.t('ja','en'),...(review?{item:'review:'+review}:{})});
 return [['saved','Board に追加','Add to board'],['planner','計画に追加','Plan'],['boarding-pass','搭乗券を作る','Create ticket']].map(([k,j,e])=>`<a class="jc-btn" href="${esc(q)}#${k}">${F.t(j,e)}</a>`).join('')
};
function render(){
 if(mounted&&!SSR)return;
 const reuse=!SSR&&document.documentElement.lang!=='en'&&root.querySelector('#main')&&F.t('ja','en')==='ja'&&['home','privacy','disclaimer','contact','404'].includes(page);
 if(reuse){
  if(page==='home'){const section=root.querySelector('#travel-drops');if(section)section.outerHTML=editorial()}
  root.querySelector('.skip-link')?.setAttribute('href',location.pathname+location.search+'#main');
 }else{
 let content=F.enhance(({home,destinations,country:detail,gacha,rankings,diary,about,'404':notFound,...F.pages,...shop?.pages,contact:contactPanel}[page]||notFound)());
 if(bannerList[page])content=content.replace(/^<header class="(?:page-intro|collection-hero)[^"]*">[\s\S]*?<\/header>/,'');
 root.innerHTML=`${header()}${banner()}<main id="main">${currency()}${content}${page==='discover'?dailyJewel():''}${page==='home'?sisterBrand():''}${page==='about'?imagePolicy():''}</main>${footer()}<dialog id="travel-dialog" class="travel-dialog"><button class="dialog-close" aria-label="閉じる">×</button><div id="dialog-content"></div></dialog>`;}if(!SSR){mounted=true;bind();F.bind();shop?.bind();if(!document.getElementById('torami-i18n-script')){const script=document.createElement('script');script.id='torami-i18n-script';script.src='assets/js/i18n.js?v=2027g1';document.head.append(script)}}}
function openDialog(html,trigger){lastTrigger=trigger||document.activeElement;const dialog=document.getElementById('travel-dialog');document.getElementById('dialog-content').innerHTML=html;dialog.showModal();dialog.querySelector('.dialog-close').focus();}
function closeDialog(){document.getElementById('travel-dialog').close();lastTrigger?.focus();}
function bind(){
 const markUnavailable=image=>{
  if(!('naturalWidth' in image))return;
  const frame=image.closest('.card-visual > a,.wf-grid picture,.album-open,.review-scenery,.guide-cover figure');
  if(!frame)return;
  frame.classList.add('art-unavailable');
  frame.dataset.artStatus=F.t('画像を読み込めませんでした','Image unavailable');
 };
 root.addEventListener('error',event=>markUnavailable(event.target),true);
 root.querySelectorAll('.card-visual img,.wf-grid picture img,.album-open img,.review-scenery img,.guide-cover img')
   .forEach(image=>{if(image.complete&&image.currentSrc&&!image.naturalWidth)markUnavailable(image)});

 window.addEventListener('error',e=>{if(e.error&&!window.__toramiErrorReported){window.__toramiErrorReported=true;track('js_error',page)}});
 const compactFooter=matchMedia('(max-width:767px)');
 const layoutFooter=()=>root.querySelectorAll('.footer-group').forEach(group=>group.open=!compactFooter.matches);
 layoutFooter();compactFooter.addEventListener('change',layoutFooter);
 bindContact();
 const t=F.t;
 const icon=window.jewelIcon=signatureIcon;
 function signatureIcon(k){return `<svg width="21" height="21" class="atelier-icon" aria-hidden="true"><use href="assets/atelier.svg#${k}"/></svg>`}
 window.jewelPulse=(kind,el)=>{
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   document.getElementById('jewel-pulse')?.remove();
   const b=el?.getBoundingClientRect(),pulse=document.createElement('i');
   pulse.id='jewel-pulse';pulse.className=kind;pulse.setAttribute('aria-hidden','true');pulse.innerHTML=icon(kind==='stamp'?'passport':'dream');
   if(b&&b.width&&b.y>55&&b.y<innerHeight-10){pulse.style.left=Math.min(innerWidth-50,Math.max(6,b.x+b.width/2-22))+'px';pulse.style.top=Math.max(56,b.y-28)+'px'}
   document.body.append(pulse);setTimeout(()=>pulse.remove(),520)
 };
 
 let openingDesk=false;
 async function concierge(){
  if(openingDesk||document.getElementById('jewel-desk')||document.querySelector('dialog[open]'))return;
  openingDesk=true;
  try{
   const {openDesk,catalogue}=await import('./concierge.js');
   openDesk({t,track,find:raw=>catalogue(raw,t,all.length?q=>matchingContent(q,'All','','all','desk'):null)})
  }catch{location.href='destinations.html?lang='+t('ja','en')+'#directory-form'}finally{openingDesk=false}
 }
 const lens=document.querySelector('.nav-search');
 if(lens){
  lens.setAttribute('aria-label',t('検索・コンシェルジュ','Search and concierge'));
  lens.setAttribute('aria-haspopup','dialog');
  lens.onclick=e=>{e.preventDefault();concierge()}
 }
 document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();concierge()}});

 if(lens)lens.innerHTML=icon('search');
 document.querySelectorAll('#site-nav a').forEach(a=>{
  const key=({'index.html':'home','destinations.html':'explore','discover.html':'dream','my-trip.html':'bag','diary.html':'camera','boutique.html':'shop','reviews.html':'board','contact.html':'bell'})[a.pathname.split('/').pop()];
  if(key)a.insertAdjacentHTML('afterbegin',icon(key))
 });
 if(page==='home'){
  document.querySelectorAll('.aurora-quick img').forEach((el,i)=>el.outerHTML=icon(['map','explore','dream','gacha'][i]||'explore'));
  document.querySelector('.atlas-search label span')?.replaceChildren();
  const search=document.querySelector('.atlas-search label span');if(search)search.innerHTML=icon('search');
  document.querySelector('#main')?.insertAdjacentHTML('beforeend',`<nav class="jc atelier-end"><a class="jc-btn" href="destinations.html?lang=${t('ja','en')}#dream">${icon('dream')} Dream Atelier</a><button id="ask-desk">${icon('bell')} Jewel Concierge</button></nav>`);
  document.querySelector('#ask-desk').onclick=concierge
 }
 if(page==='privacy')document.querySelector('main')?.insertAdjacentHTML('beforeend',`<section data-no-translate class="jc jc-panel"><h2>Jewel Atelier</h2>${t('星座とポストカードはブラウザ内で作成します。端末写真はアップロードせず、再読み込みで編集内容は失われます。検索語、訪問国一覧、写真、メッセージを解析には送りません。画像保存の前にプレビューをご確認ください。','Constellations and postcards are made in your browser. Device photos are not uploaded and edits are lost on reload. Search text, your list of visited countries, photos and messages are excluded from analytics. Review your image before saving.')}</section>`);
 
 let hideNotice;
 const mast=document.querySelector('.site-header');
 const shade=()=>mast?.classList.toggle('reading',scrollY>5);
 shade();window.addEventListener('scroll',shade,{passive:true});window.addEventListener('pageshow',shade);
 const notice=window.jewelNotice=(message,undo)=>{
  let box=document.getElementById('jc-toast');
  if(!box){box=document.createElement('div');box.id='jc-toast';box.className='jc';box.setAttribute('role','status');document.body.append(box)}
  clearTimeout(hideNotice);box.textContent=message;
  if(undo){let btn=document.createElement('button');btn.textContent=t('元に戻す','Undo');btn.onclick=()=>{box.replaceChildren();undo()};box.append(' ',btn)}
  hideNotice=setTimeout(()=>box.replaceChildren(),undo?10500:2600)
 };
 if(page==='home'){
  root.querySelectorAll('[data-home-static]').forEach(e=>e.remove());const story=document.querySelector('.home-diary'),play=document.querySelector('.play-shelf')?.closest('section'),reviews=document.querySelector('.aurora-reviews')?.closest('section');
  if(story&&play){
   document.querySelector('.aurora-atlas')?.insertAdjacentHTML('afterend',`<details class="jc wayfinder"><summary>${t('TORAMIの楽しみ方','Start exploring')}</summary><div class="jc-line"><a href="destinations.html#match">${t('条件から探す','Find my match')}</a><a href="travel-boards${t('','-en')}.html" >${t('憧れを集める','Collect ideas')}</a><a href="my-trip.html#planner">${t('旅を計画する','Plan')}</a><a href="discover.html">${t('遊ぶ','Play')}</a><a href="visited-countries-map${t('','-en')}.html" >${t('訪問先を記録','Remember')}</a></div></details>`);
   story.before(play);const heading=play.querySelector('h2');if(heading?.textContent==='Discover')heading.textContent='Play & Explore';
   play.insertAdjacentHTML('beforebegin',`<section class="jc jc-banner"><img class="real-ticket" alt="Dream Ticket" loading="lazy" src="assets/social/pass-aquamarine.webp"><div><h2>Your Journey Awaits</h2><p>${t('まだ日付のない旅も、あなただけの一枚に。','A keepsake for your next adventure, even before you set a date.')}</p><a class="jc-btn precious" href="my-trip.html#boarding-pass">${t('記念搭乗券を作る','Create a boarding pass')} →</a></div></section>`)
  }
  document.querySelector('.jc-banner .jc-btn')?.insertAdjacentHTML('afterend',` <a href="boarding-pass-maker${t('','-en')}.html" >${t('作り方と共有方法','How it works')}</a>`);
  reviews?.insertAdjacentHTML('afterend',`<section class="jc jc-banner"><img alt="" loading="lazy" src="assets/img/boutique/cover-aquamarine.webp"><div><h2>TORAMI Boutique</h2><p>${t('旅のアイデアを、手帳の最初のページへ。','Give your travel ideas a place on paper.')}</p><a class="jc-btn" href="boutique.html">${t('コレクションを見る','View collection')} →</a></div></section>`)
 }
 if(page==='privacy')document.querySelector('#main').insertAdjacentHTML('beforeend',`<section class="jc jc-panel"><h2>Journey Studio</h2>${t('ボード、予約メモ、支出、閲覧履歴や記念搭乗券はこのブラウザに保存され、端末間で自動同期されません。旅先ページで履歴の削除・無効化ができます。共有URLは暗号化されず受取人が再共有できます。配布後の取り消しはできません。バックアップは非公開で保管してください。','Boards, booking notes, spending, history and keepsakes stay in this browser without device sync. Clear or disable history on destination pages. Shared URLs are readable, forwardable and cannot be revoked. Keep backups private.')}</section>`);
 if(page==='home')window.ToramiWorld?.({all,by,href,photo,imageAttrs,esc,heart,F,drops,dropUrl,track,sectionTitle});
 if(page==='discover'){
  const daily=document.querySelector('#daily-jewel a');
  if(daily)daily.dataset.action='daily_jewel_open';
 }
 root.addEventListener('click',e=>{if(e.target.closest('[data-mode][aria-pressed=true]'))track('atlas_interaction');const link=e.target.closest('[data-action],[data-drop]');if(link)track(link.dataset.action||'drop_click/'+link.dataset.drop,F.t('ja','en'))});
 
 window.journeyPlay?.({page,all,by,href,t:F.t,esc,drops,updateGachaCount,dailyJewel,track});
 window.JewelExplore?.({all,by,photo,esc,F,href,track,root,page,Q,drops,notice,filterDirectory,searchKey});
 if(page==='home'){
  const target=document.querySelector('#world-feed .section-heading')||document.querySelector('#world-feed h2')||document.querySelector('.wayfinder');
  target?.insertAdjacentHTML('afterend',`<a class="dream-link" href="destinations.html?lang=${t('ja','en')}#dream">${icon('dream')} Dream Atelier · ${t('気持ちから旅を選ぶ','Find a trip by feeling')} →</a>`)
 }
 if(page==='home'&&window.IntersectionObserver)motionAndImpressions();
 const back=document.querySelector('.nav-back');
 if(back&&document.referrer){try{const from=new URL(document.referrer),base=new URL('.',document.baseURI);if(from.origin===base.origin&&from.pathname.startsWith(base.pathname)&&from.pathname!==location.pathname){
 back.href=from.href;back.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||history.length<=1)return;e.preventDefault();history.back()};
 }}catch{}}
 document.getElementById('language-toggle').onclick=()=>{if(!window.TORAMI_I18N){const u=new URL(location.href);u.searchParams.set('lang','en');location.assign(u.href)}};const menu=document.getElementById('menu-toggle'),navEl=document.getElementById('site-nav');
 const lockMenu=on=>{for(const el of document.querySelectorAll('main,.site-footer,#app>.page-intro'))el.inert=on;document.body.classList.toggle('menu-open',on)};
 const dismiss=()=>{if(!navEl.classList.contains('open'))return;lockMenu(false);menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label',F.t('メニューを開く','Open menu'));navEl.classList.remove('open')};
 matchMedia('(min-width:1121px)').addEventListener('change',e=>{if(e.matches)dismiss()});
 document.addEventListener('pointerdown',e=>{if(!navEl.contains(e.target)&&!menu.contains(e.target))dismiss()});
 document.addEventListener('focusin',e=>{if(!navEl.contains(e.target)&&e.target!==menu)dismiss()});
 menu.onclick=()=>{let on=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'メニューを閉じる':'メニューを開く');navEl.classList.toggle('open',on);lockMenu(on);if(on)navEl.querySelector('[aria-current=page],a')?.focus()};document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(navEl.classList.contains('open')){dismiss();menu.focus()}menu.setAttribute('aria-expanded','false');navEl.classList.remove('open');document.getElementById('more-modes')?.setAttribute('hidden','');document.getElementById('more-modes-toggle')?.setAttribute('aria-expanded','false')}});const dialog=document.getElementById('travel-dialog');dialog.querySelector('.dialog-close').onclick=closeDialog;dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()}};dialog.addEventListener('close',()=>lastTrigger?.focus());
root.addEventListener('click',e=>{const b=e.target.closest('[data-save]');if(b){let id=b.dataset.save;if(!toggleFavorite(id)){notice(t('保存できませんでした','Storage unavailable'));return}
 const savedNow=favorites.includes(id);if(savedNow){window.jewelPulse('save',b);if(b.closest('#dream'))track('dream_atelier_save')}notice(savedNow?t('マイ旅の「保存したもの」に追加しました','Added to My Trip → Saved'):t('保存を解除しました','Removed'),()=>{if(favorites.includes(id)===savedNow){const other=[...document.querySelectorAll('[data-save]')].find(el=>el.dataset.save===id);if(other)other.click();else toggleFavorite(id)}});document.querySelectorAll(`[data-save="${id}"]`).forEach(x=>{const on=favorites.includes(id);x.setAttribute('aria-pressed',String(on));x.classList.toggle('saved',on);if(x.closest('#dream')){x.innerHTML=icon('heart')+' '+(on?t('保存済み','Saved'):t('保存','Save'));return}x.textContent=x.classList.contains('heart')?(on?'♥':'♡'):(on?F.t('♥ 保存済み','♥ Saved'):F.t('♡ この旅先を保存','♡ Save destination'))});if(page==='gacha')updateGachaCount();if(page==='destinations'&&document.getElementById('country-collection').value==='saved')filterDirectory();}const s=e.target.closest('[data-story]');if(s)openStory(s.dataset.story,s);const a=e.target.closest('a');if(a?.href.includes('instagram.com')&&!a.dataset.action)track('instagram');if(a?.getAttribute('href')?.startsWith('country-'))track('destination_link');});
const entryEvent={contact:'contact_view',country:'destination_view',city:'city_view',boutique:'boutique_view','travel-planner':'planner_cover_preview',home:'home_view'}[page];
if(entryEvent&&window.IntersectionObserver){
 const el=document.querySelector('#main');
 let appeared=false;
 const send=()=>{if(!document.hidden&&!appeared&&el){const r=el.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight)return;appeared=true;track(entryEvent);io.disconnect();document.removeEventListener('visibilitychange',send)}};
 const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))send()});
 if(el){io.observe(el);document.addEventListener('visibilitychange',send)}
}
if(page==='home'){bindMap();bindAtlasSearch();bindDistantArt()}if(page==='destinations')bindDirectory();if(page==='gacha')bindGacha();if(page==='country')bindCountry();}
function replaceQuery(values){const q=new URLSearchParams(location.search);for(const [k,v] of Object.entries(values))q.set(k,v);for(const [k,v] of [...q])if(!v||v==='all'||v==='All')q.delete(k);history.replaceState(history.state,'',location.pathname+(q.size?'?'+q:'')+location.hash);}
function bindMap(){
  const map=document.getElementById('map-viewport');
  const theme=atlas.bind(map);
  const picker=document.getElementById('map-country-picker');
  const t=F.t;
  function refreshVisits(){
    const visited=F.visitedIds();
    map.querySelectorAll('[data-map-country]').forEach(el=>{
      el.classList.toggle('is-visited',visited.includes(el.dataset.mapCountry));
    });
    const action=document.getElementById('gem-visit');
    if(action)labelVisit(action,visited.includes(action.dataset.destination));
    theme.refresh();
  }
  function labelVisit(button,on){
    button.setAttribute('aria-pressed',String(on));
    button.textContent=on?t('✓ 訪問済みを解除','✓ Remove from visited'):t('訪問済みに登録','Mark as visited');
  }
  function showCountry(d,trigger){
    if(!d)return;
    const visited=F.visitedIds().includes(d.id);
    track('map_country_open',d.code);
    openDialog(`<div class="map-country-card">${photo(d,'',true)}<p class="eyebrow">${esc(d.region)}</p><h2>${esc(d.en)}</h2><p>${esc(d.ja)}</p><p>${esc(d.lineJa)}</p>${theme.detail(d)}<div class="gem-actions"><button class="button" id="gem-visit" aria-pressed="${visited}"></button><button class="button soft" data-save="${d.id}" aria-pressed="${favorites.includes(d.id)}">${favorites.includes(d.id)?t('♥ 保存済み','♥ Saved'):t('♡ この旅先を保存','♡ Save destination')}</button><button class="button soft" id="gem-wish"></button>${btn(t('この国・地域を見る','Destination guide'),href(d),true)}</div><p class="gem-save-status" role="status"></p></div>`,trigger);
    const button=document.getElementById('gem-visit');
    button.dataset.destination=d.id;
    labelVisit(button,visited);
    const wish=document.querySelector('#gem-wish');
    const paintWish=()=>{const on=F.wantedIds().includes(d.id);wish.setAttribute('aria-pressed',String(on));wish.textContent=on?t('✓ 行きたいを解除','✓ Remove from wish list'):t('☆ 行きたい','☆ Add to wish list')};
    paintWish();wish.onclick=()=>{if(F.setPassportStatus(d.id,F.wantedIds().includes(d.id)?'unwant':'wanted'))paintWish()};
    button.onclick=()=>{
      const on=!F.visitedIds().includes(d.id);
      if(!F.setPassportStatus(d.id,on?'visited':'unvisit'))return;
      labelVisit(button,on);
      const status=document.querySelector('.gem-save-status');
      status.textContent=on?t('このブラウザに保存しました。','Saved in this browser.'):t('訪問済みの記録を解除しました。','Visit removed.');
      refreshVisits();

    };

  }
  map.addEventListener('click',e=>{
    const hit=e.detail>0?document.elementFromPoint(e.clientX,e.clientY):e.target;
    const el=hit?.closest('[data-map-country]');
    if(el&&map.contains(el))showCountry(by(el.dataset.mapCountry),el);
  });
  map.addEventListener('keydown',e=>{
    const el=e.target.closest('[data-map-country]');
    if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)showCountry(by(el.dataset.mapCountry),el)}
  });
  picker.onchange=()=>{const d=by(picker.value);picker.value='';showCountry(d,picker)};
  window.addEventListener('torami-passport-change',refreshVisits);
  window.addEventListener('pageshow',e=>{if(e.persisted)refreshVisits()});
  refreshVisits();

  bindMapZoom(map);
  if(Q.has('country'))showCountry(by(Q.get('country')),picker);
}
function bindMapZoom(view){
  const svg=view.querySelector('svg'),minus=document.getElementById('gem-minus'),plus=document.getElementById('gem-plus'),reset=document.getElementById('gem-scale');
  const levels=[1,1.5,2,3,4,6,8,12];
  let scale=1,pinch=null,drag=null,ignoreClickUntil=0;
  const center=()=>[view.clientWidth/2,view.clientHeight/2];
  const point=(x,y)=>{const r=view.getBoundingClientRect();return [x-r.left,y-r.top]};
  const locationAt=([x,y])=>[(view.scrollLeft+x)/Math.max(1,svg.clientWidth),(view.scrollTop+y)/Math.max(1,svg.clientHeight)];
  function setScale(next,at=center(),anchor=locationAt(at)){
    scale=Math.min(12,Math.max(1,next));
    svg.style.width=(scale*100)+'%';
    view.scrollLeft=anchor[0]*svg.clientWidth-at[0];
    view.scrollTop=anchor[1]*svg.clientHeight-at[1];
    minus.disabled=scale<=1.001;plus.disabled=scale>=11.999;
    reset.textContent=Math.round(scale*100)+'%';
    view.classList.toggle('can-pan',scale>1.001);
  }
  minus.onclick=()=>setScale(levels.filter(n=>n<scale-.001).pop()||1);
  plus.onclick=()=>setScale(levels.find(n=>n>scale+.001)||12);
  reset.onclick=()=>setScale(1);
  const fingers=touches=>{
    const [a,b]=touches;
    return {at:point((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2),distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  };
  view.addEventListener('touchstart',e=>{
    if(e.touches.length!==2)return;
    e.preventDefault();
    const f=fingers(e.touches);
    pinch={scale,anchor:locationAt(f.at),distance:Math.max(1,f.distance)};
  },{passive:false});
  view.addEventListener('touchmove',e=>{
    if(!pinch||e.touches.length!==2)return;
    e.preventDefault();const f=fingers(e.touches);
    setScale(pinch.scale*f.distance/pinch.distance,f.at,pinch.anchor);
  },{passive:false});
  const finishTouch=()=>{if(pinch){ignoreClickUntil=performance.now()+450;pinch=null}};
  view.addEventListener('touchend',finishTouch);view.addEventListener('touchcancel',finishTouch);
  view.addEventListener('pointerdown',e=>{
    if(scale>1&&e.pointerType==='mouse'&&e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop,moved:false};
  });
  view.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;view.setPointerCapture(e.pointerId);
    view.scrollLeft=drag.left-dx;view.scrollTop=drag.top-dy;
  });
  const stopDrag=()=>{if(drag?.moved)ignoreClickUntil=performance.now()+200;drag=null};
  view.addEventListener('pointerup',stopDrag);view.addEventListener('pointercancel',stopDrag);
  view.addEventListener('pointerleave',()=>{if(drag&&!drag.moved)drag=null});
  view.addEventListener('click',e=>{if(performance.now()<ignoreClickUntil){e.stopImmediatePropagation();e.preventDefault()}},true);
  setScale(1);
}
let activeDrop=page==='destinations'?drops.get((Q.get('drop')||document.body.dataset.collection)):null;
let directoryLimit=SSR?18:Math.min(all.length,Math.max(18,Number(history.state?.directoryLimit)||18));
function bindAtlasSearch(){
 const input=document.querySelector('.atlas-search [type=search]'),list=document.getElementById('atlas-suggestions');
 const filter=document.getElementById('atlas-filter'),picker=document.getElementById('map-country-picker'),hint=document.getElementById('atlas-found');
 if(filter)filter.oninput=()=>{
  picker.replaceChildren(picker.options[0].cloneNode(true));
  picker.insertAdjacentHTML('beforeend',atlasCountryOptions(searchKey(filter.value)));
  hint.textContent=F.t(`${picker.options.length-1}件 · 上のリストから選択`,`${picker.options.length-1} results · Choose a country above`);
 };
 input.setAttribute('aria-controls',list.id);
 const clear=()=>{list.hidden=true;list.innerHTML=''};
 input.oninput=e=>{if(e.isComposing)return;const q=input.value.trim();if(!q)return clear();
  list.innerHTML=matchingContent(q,'All','','all',true)||`<p>${F.t('一致する旅先が見つかりません','No destinations found')}</p>`;list.hidden=false};
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.aurora-search'))clear()});
 input.addEventListener('compositionend',()=>input.oninput({}));
 input.closest('.aurora-search').addEventListener('keydown',e=>{
  if(list.hidden||e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();clear();input.focus();return}
  const links=[...list.querySelectorAll('a')],i=links.indexOf(e.target);
  if(links.length&&['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();
   (e.key==='ArrowDown'?links[i+1]||input:i<0?links.at(-1):links[i-1]||input).focus();
  }
 });
}
function matchingContent(query,region,theme,collection,suggest=false){
 const t=F.t, normalize=searchKey;
 const q=normalize(query).trim(),rows=[];
 if(!q)return '';
 function add(d,type,title,url,terms){
  if(!d||region!=='All'&&region!==d.region||theme&&!d.tags.includes(theme)||collection==='visited'&&!d.visited||collection==='saved'&&!favorites.includes(d.id))return;
  if(normalize([d.ja,d.en,title,...terms].join(' ')).includes(q))rows.push({type,title,url});
 }
 if(suggest)for(const d of all)add(d,t('国・地域','Destination'),t(d.ja,d.en),href(d),[d.code,d.id,...(countryAliases[d.code]||[])]);
 for(const c of F.registeredCities())add(by(c.countryId),t('都市','City'),t(c.ja,c.en),F.cityLink(c),[c.ja,c.en,c.id]);
 for(const r of window.TORAMI_TRAVEL_REVIEWS?.items||[]){
  if(r.publication==="public")add(by(r.countryId),r.kind==='hotel'?t('宿','Stay'):t('体験','Activity'),t(r.name.ja,r.name.en),'countries/'+encodeURIComponent(r.countryId)+'.html?review='+encodeURIComponent(r.id)+'#review-'+encodeURIComponent(r.id),[r.city.ja,r.city.en,r.name.ja,r.name.en]);
 }
 for(const a of window.TORAMI_ALBUMS||[])if(a.published){
  const url='diary.html?'+new URLSearchParams({country:a.countryId,city:a.cityKey});
  add(by(a.countryId),t('アルバム','Journal'),t(a.title,a.titleEn),url,[a.title,a.titleEn,a.cityEn,a.cityJa]);
  for(const p of a.photos)add(by(a.countryId),t('旅の写真','Photo'),t(p.caption,p.captionEn),url+'&album='+encodeURIComponent(a.id)+'&photo='+encodeURIComponent(p.id),[p.alt,p.altEn,p.caption,p.captionEn,...(p.tags||[])]);
 }
 if(!theme&&region==='All'&&collection==='all')for(const drop of drops.values()){
   if(normalize([drop.id,drop.en,drop.ja].join(' ')).includes(q))rows.push({type:'Travel Drops',title:t(drop.ja,drop.en),url:dropUrl(drop)})
 }
 for(const [id,en,ja] of themes)if(!theme&&region==='All'&&collection==='all'&&normalize(en+' '+ja).includes(q))rows.push({type:t('テーマ','Theme'),title:t(ja,en),url:'destinations.html?theme='+id});
 if(suggest==='desk')return rows;
 if(!rows.length)return '';
 rows.sort((a,b)=>a.title.localeCompare(b.title,t('ja','en')));
 const row=r=>`<a data-match-kind="${esc(r.type)}" href="${esc(r.url)}"><small>${esc(r.type)}</small><strong>${esc(r.title)}</strong><span aria-hidden="true">↗</span></a>`;
 if(suggest)return `<div class="od-matches">${rows.slice(0,5).map(row).join('')}</div>`;
 return `<section class="od-matches"><h2>${t('関連コンテンツ','Related matches')} · ${rows.length}</h2><label>${t('種類','Type')} <select data-match-filter><option value="">${t('すべて','All')}</option>${[...new Set(rows.map(r=>r.type))].map(v=>`<option>${esc(v)}</option>`).join('')}</select></label>${rows.slice(0,6).map(row).join('')}${rows.length>6?`<details><summary>${t('もっと見る','See more')} (${rows.length-6})</summary>${rows.slice(6).map(row).join('')}</details>`:''}</section>`;
}

const countryAliases={US:['USA','U.S.A.','United States of America','米国','アメリカ合衆国'],GB:['UK','U.K.','英国'],KR:['Korea','韓国'],AE:['UAE'],JP:['日本国'],CN:['中華人民共和国']};
function searchKey(input){return String(input||'').normalize('NFKC').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').trim()}
const searchTerms=new Map();
function termsFor(d){if(!searchTerms.has(d.id))searchTerms.set(d.id,searchKey([d.ja,d.en,d.code,d.id,d.region,reg[d.region],...(countryAliases[d.code]||[]),...F.registeredCities().filter(c=>c.countryId===d.id).map(c=>c.en+" "+c.ja)].join(" ")));return searchTerms.get(d.id)}
function filtered(){const query=searchKey(document.getElementById('country-query').value),region=document.getElementById('country-region').value,theme=document.getElementById('country-theme').value,collection=document.getElementById('country-collection').value;return all.filter(d=>(!activeDrop||!activeDrop.kind&&activeDrop.test(d))&&(region==='All'||d.region===region)&&(!theme||(['scenery','solo'].includes(theme)?drops.get(theme).test(d):d.tags.includes(theme)))&&(collection==='all'||collection==='visited'&&d.visited||collection==='saved'&&favorites.includes(d.id))&&(!query||termsFor(d).includes(query)));}
function filterDirectory(appendFrom=0){document.querySelectorAll("[data-mood]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mood===document.getElementById("country-theme").value)));const list=editOrder(filtered()).filter(d=>!document.getElementById('jc-limit')?.value||d.budget?.updatedAt&&window.TORAMI_MONEY.budgetAmount(d.budget)>0&&window.TORAMI_MONEY.budgetAmount(d.budget)<=+document.getElementById('jc-limit').value),field=id=>document.getElementById(id).value,sort=field('directory-sort');
 const filters=['country-region','country-theme','country-collection','directory-sort'].map(id=>document.getElementById(id));
 const labels=filters.filter(s=>s.selectedIndex>0).map(s=>s.selectedOptions[0].textContent);
 const cap=document.getElementById('jc-limit')?.value;
 if(cap)labels.push(F.t('予算上限 ','Budget limit ')+cap);
 if(activeDrop)labels.unshift(F.t(activeDrop.ja,activeDrop.en));
 const summary=document.getElementById('directory-summary');
 if(summary){
  summary.hidden=!(labels.length||field('country-query').trim());
  summary.firstElementChild.textContent=labels.join(' · ')||F.t('検索語を適用中','Search active');
 }
 if(sort==='name')list.sort((a,b)=>F.t(a.ja,a.en).localeCompare(F.t(b.ja,b.en),F.t('ja','en')));
 document.getElementById('od-matches').innerHTML=matchingContent(field('country-query'),field('country-region'),field('country-theme'),field('country-collection'));
 history.replaceState({...history.state,directoryLimit},'');document.getElementById('directory-count').textContent=list.length+F.t('件の旅先',' destinations');const grid=document.getElementById('destination-grid');if(appendFrom&&list.length)grid.insertAdjacentHTML('beforeend',list.slice(appendFrom,directoryLimit).map(card).join(''));else grid.innerHTML=list.length?list.slice(0,directoryLimit).map(card).join(''):empty('A different path, perhaps?','条件を変えて探してみてね。保存した旅先は、このブラウザの♡から集められます。');document.getElementById('load-more').hidden=directoryLimit>=list.length;replaceQuery({sort:sort==='name'?sort:'',q:document.getElementById('country-query').value,region:document.getElementById('country-region').value,theme:document.getElementById('country-theme').value,collection:document.getElementById('country-collection').value});}
function bindDirectory(){document.getElementById('od-matches').onchange=e=>{if(!e.target.matches('[data-match-filter]'))return;const list=e.currentTarget;for(const a of list.querySelectorAll('[data-match-kind]'))a.hidden=!!e.target.value&&a.dataset.matchKind!==e.target.value;const more=list.querySelector('details');if(more){more.open=!!e.target.value;more.hidden=!more.querySelector('a:not([hidden])')}};document.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{document.getElementById('country-theme').value=b.dataset.mood;directoryLimit=18;filterDirectory()});const form=document.getElementById('directory-form');form.onsubmit=e=>e.preventDefault();form.oncompositionend=()=>{directoryLimit=18;filterDirectory()};form.oninput=e=>{if(e.isComposing)return;directoryLimit=18;filterDirectory()};form.onreset=()=>{setTimeout(()=>{if(document.body.dataset.collection){location.assign(new URL('destinations.html?lang='+F.t('ja','en'),document.baseURI));return}activeDrop=null;replaceQuery({drop:''});const limit=document.getElementById('jc-limit');if(limit)limit.value='';document.getElementById('directory-title').textContent='Explore the World';document.getElementById('directory-sort').value='default';document.getElementById('country-query').value='';document.getElementById('country-region').value='All';document.getElementById('country-theme').value='';document.getElementById('country-collection').value='all';directoryLimit=18;filterDirectory()},0)};document.getElementById('load-more').onclick=()=>{const previous=directoryLimit;directoryLimit+=18;filterDirectory(previous)};filterDirectory();}
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
function gachaPool(){const theme=document.getElementById('gacha-theme').value,region=document.getElementById('gacha-region').value,collection=document.getElementById('gacha-collection').value;const budget=Number(document.getElementById('gacha-budget')?.value)||0,kind=document.getElementById('gacha-kind')?.value;const pool=all.filter(d=>(window.playEligible?.(d)??true)&&d.id!=='north-korea'&&(!theme||(['scenery','solo'].includes(theme)?drops.get(theme).test(d):d.tags.includes(theme)))&&(region==='All'||d.region===region)&&(collection==='all'||collection==='visited'&&d.visited||collection==='saved'&&favorites.includes(d.id))&&(!budget||(window.TORAMI_MONEY.budgetAmount(d.budget)>0&&window.TORAMI_MONEY.budgetAmount(d.budget)<=budget&&d.budget.updatedAt)));if(kind!=='city')return pool;
 const allowed=new Set(pool.map(d=>d.id));
 return F.registeredCities().filter(c=>allowed.has(c.countryId)).map(c=>by(c.countryId+'~'+c.id)).filter(Boolean);
}
function updateGachaCount(){const count=gachaPool().length;document.getElementById('gacha-count').textContent=count?F.t(`${count}の旅先が、あなたを待っています。`,`${count} destinations match your filters.`):F.t('この条件の旅先はまだありません。条件を変えてみてね。','No matches. Try different filters.');}
function bindGacha(){window.addEventListener('pagehide',e=>{if(!e.persisted)releaseResult()});const spin=document.getElementById('spin-button'),handle=document.getElementById('gacha-handle'),machine=document.getElementById('gacha-machine');let busy=false, timer, pending=null;
 const status=document.getElementById('draw-status');
 function finish(scroll=true){
  if(!pending)return;
  const result=pending;pending=null;clearTimeout(timer);busy=false;spin.disabled=false;
  machine.classList.remove('drawing');lastResult=result;
  status.textContent=F.t('今回の行き先はこちら。','Your destination is ready.');
  const reveal=()=>{showResult(result,scroll);F.recordGacha(result);track('gacha_draw',result.id)};
  if(window.revealDraw)window.revealDraw(result,reveal);else reveal();
 }
 function play(){
  if(busy)return;
  let pool=gachaPool();
  if(!pool.length){status.textContent=F.t('条件に合う旅先がありません。抽選条件を変更してください。','No matching destinations. Change the draw filters.');return}
  if(lastResult&&pool.length>1)pool=pool.filter(d=>d.id!==lastResult.id);
  pending=pool[Math.floor(Math.random()*pool.length)];
  busy=true;spin.disabled=true;track('gacha_start');
  status.textContent=F.t('旅のカプセルが回っています…','Your travel capsule is spinning…');
  document.getElementById('gacha-result').replaceChildren();
  machine.classList.add('drawing');machine.scrollIntoView({behavior:motion(),block:'center'});
  timer=setTimeout(()=>finish(!document.hidden),motion()==='auto'?0:2900);
 }
 window.addEventListener('pagehide',()=>{clearTimeout(timer);pending=null;busy=false;spin.disabled=false;machine.classList.remove('drawing')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy)finish(false)});
 document.querySelector('.gacha-controls').addEventListener('change',()=>{if(busy){clearTimeout(timer);pending=null;busy=false;spin.disabled=false;machine.classList.remove('drawing');status.textContent=F.t('条件を変更しました。もう一度回してください。','Filters changed. Spin again.')}});
 spin.onclick=play;['gacha-theme','gacha-region','gacha-collection','gacha-budget','gacha-kind'].forEach(id=>document.getElementById(id).onchange=updateGachaCount);updateGachaCount();let answers=[];function bindQuiz(){document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{answers.push(Number(b.dataset.answer));document.getElementById('quiz-body').innerHTML=quizHTML(answers.length,answers);bindQuiz();if(answers.length===3)track('quiz-complete')});const back=document.getElementById('quiz-back');if(back)back.onclick=()=>{answers.pop();document.getElementById('quiz-body').innerHTML=quizHTML(answers.length,answers);bindQuiz()};const reset=document.getElementById('quiz-reset');if(reset)reset.onclick=()=>{answers=[];document.getElementById('quiz-body').innerHTML=quizHTML(0,[]);bindQuiz()};const apply=document.querySelector('[data-quiz-apply]');if(apply)apply.onclick=()=>{document.getElementById('gacha-theme').value=apply.dataset.quizApply;updateGachaCount();machine.scrollIntoView({behavior:motion(),block:'center'});spin.focus({preventScroll:true})};}const initial=by(Q.get('result'));if(initial){lastResult=initial;showResult(initial,false);}}
let resultURL;
function releaseResult(){if(resultURL)URL.revokeObjectURL(resultURL);resultURL=null}
function showResult(d,scroll=true){releaseResult();const result=document.getElementById('gacha-result');result.innerHTML=resultHTML(d)+(window.playNext?.(d)||'');document.getElementById('result-share').onclick=()=>share('次の旅先は '+d.ja+'！',new URL('gacha.html?result='+encodeURIComponent(d.id),location.href).href,result.querySelector('.share-status'));document.getElementById('result-export').onclick=()=>exportResult(d);document.getElementById('spin-again').onclick=()=>{document.getElementById('gacha-machine').scrollIntoView({behavior:motion(),block:'center'});document.getElementById('spin-button').focus({preventScroll:true})};if(scroll)result.scrollIntoView({behavior:motion(),block:'start'});}
async function share(title,url,status){track('share_attempt',page);if(window.TORAMI_I18N?.language==='en'){title=window.TORAMI_I18N.text(title);const u=new URL(url,location.href);u.searchParams.set('lang','en');url=u.href}try{if(navigator.share){await navigator.share({title:'TORAMI TRAVEL',text:title,url});status.textContent='シェアしました。'}else{await navigator.clipboard.writeText(title+'\n'+url);status.textContent='リンクをコピーしました。'}track(navigator.share?'share_success':'share_copy',page)}catch(e){if(e.name==='AbortError')return;status.innerHTML=`<label>このリンクをコピーしてください<input readonly value="${esc(url)}"></label>`;status.querySelector('input').select();}}
async function exportResult(d){const status=document.querySelector('#gacha-result .share-status'),button=document.getElementById('result-export');button.disabled=true;status.textContent='保存用の画像を作っています…';try{const image=new Image();image.src=imageVariants.has(d.image)?'assets/img/covers-'+Math.min(960,imageVariants.get(d.image)[1])+'/'+imageVariants.get(d.image)[0]+'.webp':asset(d.image);await image.decode();const c=document.createElement('canvas');c.width=1080;c.height=Number(document.querySelector('#gacha-result [data-export-size]')?.value)===1920?1920:1350;const x=c.getContext('2d');const bg=x.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#a4d8da');bg.addColorStop(1,'#edf6ef');x.fillStyle=bg;x.fillRect(0,0,1080,c.height);x.fillStyle='#ffffffb0';x.fillRect(40,40,1000,c.height-80);x.translate(0,(c.height-1350)/2);x.textAlign='center';x.fillStyle='#245b67';const brand=new Image();brand.src='assets/torami-crystal/icons/favicon-512.png';await brand.decode();x.drawImage(brand,377,70,52,52);x.font='28px Georgia';x.fillText('TORAMI TRAVEL',540,112);x.font='18px sans-serif';x.fillText('YOUR TRAVEL DESTINY',540,158);const scale=Math.min(880/image.width,700/image.height),w=image.width*scale,h=image.height*scale;x.drawImage(image,540-w/2,195,w,h);let size=80;do{x.font=size+'px Georgia';size-=2}while(x.measureText(d.en).width>930&&size>28);x.fillText(d.en,540,1000);x.font='30px sans-serif';x.fillText(window.TORAMI_I18N?.language==='en'?'A place to put on your list':d.ja,540,1060);x.font='26px sans-serif';const words=Array.from(window.TORAMI_I18N?.language==='en'?(d.lineEn||window.TORAMI_I18N.text(d.lineJa)):d.lineJa);let lines=[''];for(let ch of words){let i=lines.length-1;if(x.measureText(lines[i]+ch).width>880)lines.push(ch);else lines[i]+=ch;}lines.slice(0,2).forEach((l,i)=>x.fillText(l,540,1120+i*38));x.font='21px Georgia';x.fillText('horami55555.github.io/torami_travel/',540,1240);const blob=await new Promise(res=>c.toBlob(res,'image/png'));if(!blob)throw Error('画像生成に失敗');releaseResult();const u=resultURL=URL.createObjectURL(blob);status.innerHTML=`<a class="text-link" href="${u}" download="torami-${d.id}.png">PNGをダウンロード ↓</a><details><summary>画像を表示して保存</summary><img src="${u}" alt="${esc(d.ja)}のガチャ結果カード" width="1080" height="${c.height}"></details>`;status.querySelector('a').click();track('image-save',d.id);}catch{status.textContent='画像を保存できませんでした。もう一度お試しください。'}finally{button.disabled=false}}
function bindCountry(){const d=by(document.body.dataset.destination);const month=document.querySelector('#guide-month');if(month&&d?.climate)month.onchange=()=>{const i=Number(month.value);document.getElementById('guide-temp').textContent=d.climate.temp[i]+' °C';document.getElementById('guide-rain').textContent=d.climate.rain[i]+' mm'};const basis=document.querySelector('a[href$="#guide-budget"]');if(basis)basis.onclick=()=>{document.getElementById('guide-budget').open=true};document.querySelector('[data-country-share]').onclick=e=>{let d=by(e.currentTarget.dataset.countryShare);share(d.ja+'への旅を見つけた',new URL(href(d),document.baseURI).href,document.querySelector('.share-status'))};}
function openStory(id,trigger){const s=D.diaries.find(x=>x.id===id&&x.published);if(!s)return;const d=by(s.country);let index=0;const draw=()=>{document.getElementById('dialog-content').innerHTML=`<article class="story-view"><p class="eyebrow">${esc(d.en)} · ${esc(s.date)}</p><h2>${esc(s.title)}</h2><img src="${esc(safePhoto(s.photos[index].src))}" alt="${esc(s.photos[index].alt||s.title)}"><div class="gallery-controls"><button id="photo-prev" aria-label="前の写真" ${index===0?'disabled':''}>←</button><span>${index+1} / ${s.photos.length}</span><button id="photo-next" aria-label="次の写真" ${index===s.photos.length-1?'disabled':''}>→</button></div><p>${esc(s.photos[index].caption||s.caption||'')}</p><div class="story-text">${esc(s.body||'').replace(/\n/g,'<br>')}</div><a class="text-link" href="${href(d)}">${esc(d.ja)}の国情報へ ↗</a></article>`;document.getElementById('photo-prev').onclick=()=>{index--;draw()};document.getElementById('photo-next').onclick=()=>{index++;draw()};};openDialog('',trigger);draw();track('diary',id);}
window.TORAMI={render,by,rankingHTML,diaryList,quizHTML};render();
})();

(() => {
 const head=document.querySelector('.site-header'),menu=head.querySelector('#menu-toggle'),nav=head.querySelector('nav');
 head.querySelector('#language-toggle').addEventListener('click',()=>{try{localStorage.setItem('torami-language',document.documentElement.lang==='en'?'ja':'en')}catch{}});
 const t=(j,e)=>document.documentElement.lang==='en'?e:j,track=()=>window.toramiCount?.({path:'torami-concierge_action',title:'concierge_action',event:true});
 
 let openingDesk=false;
 async function concierge(){
  if(openingDesk||document.getElementById('jewel-desk')||document.querySelector('dialog[open]'))return;
  openingDesk=true;
  try{
   const {openDesk,catalogue}=await import('./concierge.js');
   openDesk({t,track,find:raw=>catalogue(raw,t,null)})
  }catch{location.href='destinations.html?lang='+t('ja','en')+'#directory-form'}finally{openingDesk=false}
 }
 const lens=document.querySelector('.nav-search');
 if(lens){
  lens.setAttribute('aria-label',t('検索・コンシェルジュ','Search and concierge'));
  lens.setAttribute('aria-haspopup','dialog');
  lens.onclick=e=>{e.preventDefault();concierge()}
 }
 document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();concierge()}});
 const shade=()=>head.classList.toggle('reading',scrollY>6);
 shade();addEventListener('scroll',shade,{passive:true});
 const open=on=>{
   nav.classList.toggle('open',on);
   menu.setAttribute('aria-expanded',String(on));
   menu.setAttribute('aria-label',document.documentElement.lang==='en'?(on?'Close menu':'Open menu'):(on?'閉じる':'メニューを開く'));
   document.body.classList.toggle('menu-open',on);
   for(const el of document.querySelectorAll('main,.site-footer'))el.inert=on;
 };
 menu.onclick=()=>open(!nav.classList.contains('open'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){open(false);menu.focus()}});
 matchMedia('(min-width:1121px)').addEventListener('change',()=>open(false));
})();

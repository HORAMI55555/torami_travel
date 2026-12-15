(() => {
 const head=document.querySelector('.site-header'),menu=head.querySelector('#menu-toggle'),nav=head.querySelector('nav');
 head.querySelector('#language-toggle').addEventListener('click',()=>{try{localStorage.setItem('torami-language',document.documentElement.lang==='en'?'ja':'en')}catch{}});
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

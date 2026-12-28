/* Hero cards drift a little with the pointer, nearer cards more than far ones. Mouse only, off for reduced motion. */
(function(){
  var s=document.querySelector('.scene');if(!s||!window.gsap)return;
  gsap.matchMedia().add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',function(){
    var hero=s.closest('.hero'),els=[].map.call(s.querySelectorAll('[data-depth]'),function(el){return{d:+el.dataset.depth,x:gsap.quickTo(el,'x',{duration:.9,ease:'power3.out'}),y:gsap.quickTo(el,'y',{duration:.9,ease:'power3.out'})}});
    function move(e){var r=s.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/r.width)),y=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/r.height));els.forEach(function(o){o.x(x*o.d);o.y(y*o.d)})}
    function rest(){els.forEach(function(o){o.x(0);o.y(0)})}
    hero.addEventListener('pointermove',move);hero.addEventListener('pointerleave',rest);
    return function(){hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',rest)};
  });
})();

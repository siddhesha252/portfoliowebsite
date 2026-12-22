/* Shared behaviour for bento case studies: viewer, tabs, flips, slider, section bar. */
(function(){
  var dlg=document.querySelector('.viewer');
  if(dlg){var cap=dlg.querySelector('p'),big=document.createElement('img');dlg.insertBefore(big,cap);
    document.addEventListener('click',function(e){var b=e.target.closest('button.zoom');if(!b||!dlg.showModal)return;var img=b.querySelector('img');big.src=b.dataset.full;big.alt=img.alt;cap.textContent=img.alt;dlg.showModal();});
    dlg.addEventListener('click',function(e){if(e.target!==big)dlg.close();});}

  // tab lists: each tab names its panel in aria-controls
  [].forEach.call(document.querySelectorAll('[role="tablist"]'),function(list){
    var bs=[].slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(b,focus){bs.forEach(function(x){var s=x===b;x.setAttribute('aria-selected',s);x.tabIndex=s?0:-1;var p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!s;});if(focus)b.focus();}
    bs.forEach(function(b,i){b.addEventListener('click',function(){pick(b)});
      b.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;if(d){e.preventDefault();pick(bs[(i+d+bs.length)%bs.length],true);}});});
  });

  // finding cards flip between the finding and the design change
  [].forEach.call(document.querySelectorAll('.flip'),function(f){f.addEventListener('click',function(){var on=f.getAttribute('aria-pressed')==='true';f.setAttribute('aria-pressed',!on);var h=f.querySelector('.hint');if(h)h.textContent=on?'Show the design change':'Show the finding';});});

  // glossary rows on an example card
  [].forEach.call(document.querySelectorAll('.idea'),function(card){var rows=[].slice.call(card.querySelectorAll('button.row')),def=card.querySelector('.def');
    rows.forEach(function(r){r.addEventListener('click',function(){rows.forEach(function(x){x.setAttribute('aria-pressed',x===r)});def.textContent=r.dataset.d;});});});

  // before/after sliders
  [].forEach.call(document.querySelectorAll('.ba'),function(ba){var r=ba.querySelector('input'),after=ba.querySelector('.after'),h=ba.querySelector('.handle');if(!r)return;
    function slide(){after.style.clipPath='inset(0 0 0 '+r.value+'%)';h.style.left=r.value+'%';}r.addEventListener('input',slide);slide();});

  // section bar: active link and progress
  var links=[].slice.call(document.querySelectorAll('.tabs a')),bar=document.querySelector('.tabs .bar i'),main=document.querySelector('main');
  if(links.length&&'IntersectionObserver' in window){var spy=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)links.forEach(function(a){var on=a.getAttribute('href')==='#'+e.target.id;a.classList.toggle('on',on);});});},{rootMargin:'-40% 0px -55% 0px'});
    links.forEach(function(a){var t=document.querySelector(a.getAttribute('href'));if(t)spy.observe(t);});}
  if(bar&&main)addEventListener('scroll',function(){var t=main.getBoundingClientRect(),p=Math.min(1,Math.max(0,-t.top/(t.height-innerHeight)));bar.style.width=(p*100)+'%';},{passive:true});
})();

// annotated trade idea: a pointer from each note to its row on the card
(function(){
  var map=document.querySelector('.idea-map'); if(!map) return;
  function draw(){
    var svg=map.querySelector('.im-lines'); svg.innerHTML='';
    if(getComputedStyle(svg).display==='none') return;
    var box=map.getBoundingClientRect(), card=map.querySelector('.im-card').getBoundingClientRect(), out='';
    map.querySelectorAll('.im-note').forEach(function(n){
      var row=map.querySelector('.im-card [data-row="'+n.dataset.row+'"]').getBoundingClientRect();
      var h=n.querySelector('h4').getBoundingClientRect(), left=n.parentNode.classList.contains('left');
      var y1=h.top+h.height/2-box.top, y2=row.top+row.height/2-box.top;
      var x1=(left?h.right+12:h.left-12)-box.left, x2=(left?card.left:card.right)-box.left;
      var bend=left?x2-22:x2+22;
      out+='<path d="M'+x1+' '+y1+' H'+bend+' L'+x2+' '+y2+'"/><circle cx="'+x2+'" cy="'+y2+'" r="4"/>';
    });
    svg.innerHTML=out;
  }
  draw(); addEventListener('resize',draw); if(document.fonts) document.fonts.ready.then(draw);
})();

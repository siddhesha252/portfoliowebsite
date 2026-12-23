/* Plays a phone prototype like a video. Tapping the phone takes over; Play picks the flow up again.
   Data comes from window.PROTO (see proto-trackit.js). */
(function(){
  var P=window.PROTO,root=document.querySelector('[data-proto]');if(!P||!root)return;
  var $=function(q){return root.querySelector(q)};
  var screen=$('.pscreen'),tap=$('.ptap'),now=$('.pnow'),count=$('.pcount'),bar=$('.pbar i'),list=$('.psteps'),playB=$('[data-play]'),againB=$('[data-again]'),nextB=$('[data-next]'),help=$('.phelp');
  var tabs=[].slice.call(document.querySelectorAll(root.dataset.tabs+' [role=tab]'));
  var row=tabs[0].parentNode,menu=document.querySelector('.tabs');
  // after a flow is picked, bring the cards and the whole phone into one frame under the sticky menu.
  // it follows the cards as it moves, so an image loading further up cannot leave it half way; any scroll by the reader stops it
  var moving=0;
  ['wheel','touchstart','keydown'].forEach(function(n){addEventListener(n,function(){moving++},{passive:true})});
  function frame(){
    var t=tabs[flow],top=(menu?(parseFloat(getComputedStyle(menu).top)||0)+menu.offsetHeight:0)+10,r=row.getBoundingClientRect(),p=$('.pphone').getBoundingClientRect(),how=calm.matches?'auto':'smooth';
    if(row.scrollWidth>row.clientWidth)row.scrollTo({left:t.offsetLeft-row.offsetLeft-(row.clientWidth-t.offsetWidth)/2,behavior:how});
    if(r.top>=top-2&&p.bottom<=innerHeight-4)return;
    var id=++moving,from=r.top-top,t0=0,put=function(left){window.scrollTo({top:scrollY+row.getBoundingClientRect().top-top-left,behavior:'instant'})};
    if(calm.matches)return put(0);
    var end=setTimeout(function(){if(id===moving){moving++;put(0)}},900);
    requestAnimationFrame(function f(n){
      if(id!==moving)return clearTimeout(end);
      t0=t0||n;var q=Math.min(1,(n-t0)/520);put(from*Math.pow(1-q,3));
      if(q<1)requestAnimationFrame(f);else clearTimeout(end);
    });
  }
  var calm=matchMedia('(prefers-reduced-motion: reduce)');
  var flow=0,step=0,cur=null,layer=null,hist=[],playing=false,wanted=!calm.matches,seen=false,ended=false,run=0,busy=false,timer=0;
  var ICON={pause:'<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1h3.6v12H2zM8.4 1H12v12H8.4z"/></svg>',play:'<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1l10 6-10 6z"/></svg>'};
  var cache={};
  function src(k,l){return P.dir+P.screens[k].i+(l?'-long':'')+'.webp'}
  function load(u){if(!cache[u]){var im=new Image();im.src=u;cache[u]=im.decode?im.decode().catch(function(){}):new Promise(function(r){im.onload=im.onerror=r})}return cache[u]}
  function ready(k){var a=[load(src(k))];if(P.screens[k].h)a.push(load(src(k,1)));return Promise.race([Promise.all(a),wait(2500)])}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function title(k){return k.split(':')[1]}
  function u(v){return 'calc(var(--u)*'+v+')'}
  function links(k){var s=P.screens[k],l=(s.l||[]).slice();if(s.n)P.nav.forEach(function(t,i){if(t!==k)l.push([i*93.75,741,93.75,62,t,1])});return l}

  function build(k){
    var s=P.screens[k],d=document.createElement('div');d.className='pscr'+(s.h?' long':'');d.dataset.k=k;
    var sc=document.createElement('div');sc.className='sc';var inn=document.createElement('div');inn.className='in';
    var im=new Image();im.alt=title(k)+' screen';im.draggable=false;im.width=750;im.height=(s.h||P.h)*2;im.src=src(k,s.h?1:0);inn.appendChild(im);sc.appendChild(inn);d.appendChild(sc);
    if(s.h)sc.tabIndex=-1;
    var fix=document.createElement('div');fix.className='bar';
    if(s.h){[[0,44],[s.f,P.h]].forEach(function(r){if(r[0]>=r[1])return;var b=new Image();b.alt='';b.src=src(k);b.style.cssText='position:absolute;inset:0;clip-path:inset('+(r[0]/P.h*100)+'% 0 '+((P.h-r[1])/P.h*100)+'% 0)';fix.appendChild(b)})}
    links(k).forEach(function(l){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',l[4]==='back'?'Go back':'Open '+title(l[4]));
      b.style.left=u(l[0]);b.style.top=u(l[1]);b.style.width=u(l[2]);b.style.height=u(l[3]);b.style.zIndex=Math.max(1,500-Math.round(l[2]*l[3]/60));
      b.addEventListener('click',function(e){e.stopPropagation();user(l[4])});(l[5]&&s.h?fix:inn).appendChild(b)});
    d.appendChild(fix);
    d.addEventListener('click',function(){pause();d.classList.add('hint');setTimeout(function(){d.classList.remove('hint')},700)});
    return d;
  }

  function show(k,how){
    var id=++run;clearTimeout(timer);
    return ready(k).then(function(){
      if(id!==run)return false;
      var old=layer,d=build(k);cur=k;layer=d;mark();
      [].slice.call(screen.querySelectorAll('.pscr')).forEach(function(x){if(x!==old)x.remove()});
      screen.insertBefore(d,tap);
      var a=[];
      if(old&&how!=='none'){
        var o={duration:360,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'};
        if(calm.matches||how==='fade'||P.screens[k].s||P.screens[old.dataset.k].s)a.push(d.animate([{opacity:0},{opacity:1}],{duration:calm.matches?1:220,easing:'ease-out'}));
        else if(how==='back'){screen.insertBefore(d,old);a.push(old.animate([{transform:'none'},{transform:'translateX(100%)'}],o),d.animate([{transform:'translateX(-28%)'},{transform:'none'}],o))}
        else a.push(d.animate([{transform:'translateX(100%)'},{transform:'none'}],o),old.animate([{transform:'none'},{transform:'translateX(-28%)'}],o));
      }
      return Promise.race([Promise.all(a.map(function(x){return x.finished.catch(function(){})})),wait(700)]).then(function(){
        if(old)old.remove();
        links(k).forEach(function(l){if(l[4]!=='back')setTimeout(function(){load(src(l[4]))},300)});
        return id===run;
      });
    });
  }

  function mark(now0){
    var f=P.flows[flow],st=f.st[step],off=!now0&&cur&&cur!==st[0];
    now.textContent=off?title(cur):st[1];
    count.textContent=off?'You are trying the prototype':'Step '+(step+1)+' of '+f.st.length;
    bar.style.transform='scaleX('+(step+1)/f.st.length+')';
    [].forEach.call(list.children,function(li,i){var b=li.firstChild;if(i===step&&!off){b.setAttribute('aria-current','step');var t=li.offsetTop-list.offsetTop;if(t<list.scrollTop||t+li.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=t-60}else b.removeAttribute('aria-current')});
  }
  function ui(){
    playB.innerHTML=playing?ICON.pause+'Pause':ICON.play+(ended?'Play again':'Play');playB.classList.toggle('on',!playing||!ended);
    var n=P.flows[flow+1];nextB.hidden=!n;if(n)nextB.textContent='Next: '+n.n;
    root.classList.toggle('is-playing',playing);
  }

  function scrollTo(el,y,id){
    return new Promise(function(res){var a=el.scrollTop,d=y-a,t0=0,ms=Math.min(1100,450+Math.abs(d)*1.1);if(Math.abs(d)<4)return res();if(calm.matches){el.scrollTop=y;return res()}
      var end=setTimeout(function(){el.scrollTop=y;res()},ms+500);
      requestAnimationFrame(function f(t){if(id!==run||!playing){clearTimeout(end);return res()}t0=t0||t;var p=Math.min(1,(t-t0)/ms);el.scrollTop=a+d*(p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2);if(p<1)requestAnimationFrame(f);else{clearTimeout(end);res()}})});
  }
  function press(l){
    var s=P.screens[cur],sc=layer.querySelector('.sc'),k=screen.clientWidth/P.w,y=(l[1]+l[3]/2)*k-(l[5]?0:sc.scrollTop),x=(l[0]+l[2]/2)*k;
    var m='translate('+x+'px,'+y+'px) ';
    tap.animate([{opacity:0,transform:m+'scale(1.5)'},{opacity:1,transform:m+'scale(1)',offset:.4},{opacity:1,transform:m+'scale(.72)',offset:.65},{opacity:0,transform:m+'scale(1.25)'}],{duration:620,easing:'ease-out'});
    return wait(430);
  }

  // one pass of the loop: rest on the screen, scroll to the button, tap it, open the next screen
  function go(){
    if(!playing||!seen||busy)return;
    var f=P.flows[flow],id=run,nx=f.st[step+1];
    var alive=function(){return playing&&seen&&id===run};
    if(!nx){timer=setTimeout(function(){if(alive()){playing=false;ended=true;wanted=false;ui()}},1600);return}
    var s=P.screens[cur],auto=s.a&&s.a[1]===nx[0],l=null;
    if(!auto){var all=links(cur).filter(function(l){return l[4]===nx[0]});l=all.filter(function(l){return !s.s||l[1]>400})[0]||all[0]}
    if(!auto&&!l){step++;open(nx[0]);return}
    busy=true;
    wait(auto?Math.max(900,s.a[0]*1000):1500).then(function(){
      if(!alive()||auto)return;
      var sc=layer.querySelector('.sc'),k=screen.clientWidth/P.w;
      if(s.h&&!l[5]&&(l[1]+l[3]>s.f-20||l[1]<60)){var y=Math.max(0,Math.min((s.h-P.h)*k,(l[1]+l[3]/2-P.h*.5)*k));return scrollTo(sc,y,id).then(function(){return wait(350)})}
      if(s.h&&!l[5]&&sc.scrollTop>l[1]*k)return scrollTo(sc,0,id);
    }).then(function(){if(alive()&&!auto)return press(l)}).then(function(){busy=false;if(!alive()){if(playing&&seen)go();return}hist.push(cur);step++;open(nx[0],auto?'fade':'push')});
  }
  function open(k,how){return show(k,how).then(function(ok){if(!ok)return;mark();if(playing)go();else after()})}
  // screens that move on by themselves still do that when someone is tapping around
  function after(){var s=P.screens[cur];if(s.a&&!playing){var id=run;timer=setTimeout(function(){if(id===run&&!playing){hist.push(cur);land(s.a[1],'fade')}},s.a[0]*1000)}}
  function land(k,how){var st=P.flows[flow].st;if(st[step+1]&&st[step+1][0]===k)step++;else for(var i=0;i<st.length;i++)if(st[i][0]===k){step=i;break}return open(k,how)}
  function user(to){
    pause();ended=false;ui();
    if(to==='back'){var p=hist.pop();land(p||P.nav[0],'back')}else{hist.push(cur);land(to,P.nav.indexOf(to)>-1?'fade':'push')}
  }
  function pause(){wanted=false;if(playing){playing=false;run++;busy=false;ui()}}
  function play(){
    wanted=true;var st=P.flows[flow].st;
    if(ended){ended=false;step=0;hist=[];playing=true;ui();open(st[0][0],'fade');return}
    playing=true;busy=false;ui();
    if(cur!==st[step][0])open(st[step][0],'fade');else{run++;go()}
  }
  function start(i,auto){
    flow=i;step=0;hist=[];ended=false;busy=false;playing=!!auto&&seen;
    list.innerHTML='';P.flows[i].st.forEach(function(s,n){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.innerHTML='<b>'+(n+1)+'</b><span></span>';b.lastChild.textContent=s[1];b.addEventListener('click',function(){jump(n)});li.appendChild(b);list.appendChild(li)});
    list.scrollTop=0;ui();mark(true);P.flows[i].st.slice(0,3).forEach(function(s){load(src(s[0]))});
    return open(P.flows[i].st[0][0],cur?'fade':'none');
  }
  function jump(n){var p=playing;run++;busy=false;ended=false;step=n;hist=P.flows[flow].st.slice(0,n).map(function(s){return s[0]});playing=p;ui();open(P.flows[flow].st[n][0],'fade')}

  playB.addEventListener('click',function(){playing?pause():play()});
  againB.addEventListener('click',function(){run++;ended=true;play()});
  nextB.addEventListener('click',function(){if(tabs[flow+1]){wanted=true;tabs[flow+1].click()}});
  tabs.forEach(function(t,i){new MutationObserver(function(){if(t.getAttribute('aria-selected')==='true'&&i!==flow){run++;wanted=wanted||ended||!calm.matches;start(i,wanted);frame()}}).observe(t,{attributes:true,attributeFilter:['aria-selected']})});
  start(0,false);
  new IntersectionObserver(function(e){
    seen=e[0].isIntersecting;
    if(seen&&wanted&&!playing&&!ended){playing=true;run++;busy=false;ui();if(cur)go();else open(P.flows[flow].st[step][0],"none")}
    else if(!seen&&playing){playing=false;run++;busy=false;ui()}
  },{threshold:.35}).observe($('.pphone'));
  root.__p={get:function(){return{flow:flow,step:step,cur:cur,playing:playing,ended:ended}},jump:jump};
})();

/* Shared landing engine.
   A concept page calls PF.init({theme, reel, flavor, draw}). The engine builds the stage, the highlight reel,
   the quick menu, the in-place single-scroll panels (deep links like #games/clockout) and parallax. */
(function(){
  /* can this browser draw 3D (WebGL with the graphics card)? Sketchfab shows an error when it can't */
  function glOK(){try{var c=document.createElement('canvas'),o={failIfMajorPerformanceCaveat:true};return !!(window.WebGLRenderingContext&&(c.getContext('webgl2',o)||c.getContext('webgl',o)))}catch(e){return false}}
  var NS='http://www.w3.org/2000/svg',KEYS=['games','docs','art','about','contact'];
  var seed=5;
  function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function svgEl(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
  function h(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}

  window.PF={init:function(cfg){
    var D=window.PF_DATA.sections,F=cfg.flavor;
    document.body.setAttribute('data-theme',cfg.theme);
    var root=document.getElementById('pf');

    var skip=h('a','pf-skip','Skip to sections');skip.href='#pf-menu';skip.onclick=function(e){e.preventDefault();var b=document.querySelector('.pf-menu button');if(b)b.focus()};root.appendChild(skip);
    /* top bar */
    var bar=h('div','pf-bar','<b><a class="pf-home" href="#" title="Back to the workshop">Yoav Stadler<span>Game &middot; Systems Designer</span></a></b><nav><a href="'+window.PF_DATA.cv+'" target="_blank" rel="noopener">CV</a><a href="https://yoavstadler.github.io/portfolio/">Classic site</a></nav>');
    root.appendChild(bar);
    bar.querySelector('.pf-home').addEventListener('click',function(e){e.preventDefault();setHash('')});   /* the name in the top line goes back to the workshop (closes any open section) */

    /* stage + svg */
    var stage=h('div','pf-stage'+(cfg.reelBehind?' behind':''));root.appendChild(stage);
    var svg=svgEl('svg',{class:'pf-svg',viewBox:'0 0 1600 900',preserveAspectRatio:'xMidYMid slice','aria-hidden':'false'});
    stage.appendChild(svg);

    var layers=[],hots={};
    var tip=h('div','pf-tip');document.body.appendChild(tip);

    var P={W:1600,H:900,el:svgEl,rnd:rnd,esc:esc,svg:svg,hots:hots,flavor:F,
      defs:function(html){var d=svg.querySelector('defs')||svgEl('defs',{},svg);d.insertAdjacentHTML('beforeend',html)},
      layer:function(depth,id){var g=svgEl('g',{'data-d':depth},svg);if(id)g.id=id;layers.push(g);return g},
      tag:function(parent,text,x,y){
        var w=text.length*11.6+30,g=svgEl('g',{class:'plq',transform:'translate('+x+','+y+')'},parent);
        svgEl('rect',{x:-w/2,y:-18,width:w,height:36,rx:9},g);
        var t=svgEl('text',{x:0,y:1},g);t.textContent=text;return g},
      sparkle:function(parent,x,y,size){
        var o=svgEl('g',{transform:'translate('+x+','+y+')','pointer-events':'none'},parent),g=svgEl('g',{class:'twinkle'},o);
        svgEl('circle',{r:size*1.5,fill:'url(#spark)'},g);
        svgEl('path',{d:'M0 '+(-size)+' Q'+(size*.18)+' '+(-size*.18)+' '+size+' 0 Q'+(size*.18)+' '+(size*.18)+' 0 '+size+' Q'+(-size*.18)+' '+(size*.18)+' '+(-size)+' 0 Q'+(-size*.18)+' '+(-size*.18)+' 0 '+(-size)+'Z',fill:'#fff2c0'},g);
        return o},
      icon:function(parent,type,x,y,size,color,sw){
        var ICONS={
          sword:'M4 20L16 8M13 5h6v6M20 20L8 8M11 5H5v6',
          scroll:'M6 4h12v14a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2zM6 4a2 2 0 0 0-2 2v2h2M10 9h6M10 13h6',
          gem:'M6 4h12l4 6-10 11L2 10zM2 10h20M9 4l-2 6 5 11 5-11-2-6',
          shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
          feather:'M20 4C10 4 5 10 5 18l-1 2M5 18c8 0 13-5 15-14M9 14l5-5',
          book:'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6',
          wand:'M4 20L16 8M15 3v4M13 5h4M20 9v3M18.5 10.5h3',
          hammer:'M13 4l7 7-3 3-7-7zM12 9L4 17l3 3 8-8',
          mail:'M3 6h18v12H3zM3 7l9 7 9-7'
        };
        var g=svgEl('g',{transform:'translate('+(x-size/2)+','+(y-size/2)+') scale('+(size/24)+')',fill:'none',stroke:color||'#f0bf5a','stroke-width':sw||2,'stroke-linecap':'round','stroke-linejoin':'round','pointer-events':'none'},parent);
        svgEl('path',{d:ICONS[type]||ICONS.gem},g);return g},
      motes:function(parent,n,o){
        o=o||{};for(var i=0;i<n;i++){
          var c=svgEl('circle',{class:'mote',cx:(o.x0||0)+rnd()*((o.x1||1600)-(o.x0||0)),cy:(o.y0||0)+rnd()*((o.y1||900)-(o.y0||0)),r:(o.r||2)+rnd()*(o.rv||1.6),fill:o.color||'#ffd27a'},parent);
          c.style.setProperty('--t',(5+rnd()*7).toFixed(1)+'s');
          c.style.setProperty('--dx',((o.dx||30)*(rnd()*2-1)).toFixed(0)+'px');
          c.style.setProperty('--dy',(-(o.dy||40)*(.3+rnd())).toFixed(0)+'px');
          c.style.animationDelay=(-rnd()*8).toFixed(1)+'s'}},
      /* mark a drawn group as the clickable object for a section */
      hot:function(key,g,o){
        o=o||{};var f=F[key];
        g.setAttribute('class',(g.getAttribute('class')||'')+' hot');
        g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',(f.sign&&f.sign!==f.name?f.sign+' ('+f.name+')':f.name)+' - '+f.sub);
        if(o.box)svgEl('rect',{x:o.box[0],y:o.box[1],width:o.box[2],height:o.box[3],fill:'transparent'},g);
        if(o.box){
          var fr=o.frame||o.box,bx=fr[0],by=fr[1],bw=fr[2],bh=fr[3],L=Math.max(14,Math.min(34,Math.min(bw,bh)*.2)),br=svgEl('g',{class:'hbr','pointer-events':'none'},g);
          br.style.setProperty('--dl',(1.2+Object.keys(hots).length*.35).toFixed(2)+'s');
          [[bx,by,1,1],[bx+bw,by,-1,1],[bx,by+bh,1,-1],[bx+bw,by+bh,-1,-1]].forEach(function(c){
            svgEl('path',{d:'M'+c[0]+' '+(c[1]+c[3]*L)+' V'+c[1]+' H'+(c[0]+c[2]*L)},br)});
        }
        if(o.ping)svgEl('circle',{class:'ping',cx:o.ping[0],cy:o.ping[1],r:o.ping[2]||60},g);
        hots[key]=g;
        g.addEventListener('click',function(e){e.stopPropagation();go(key)});
        g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go(key)}});
        g.addEventListener('pointerenter',function(e){spotOn(key);showTip(key,e.clientX,e.clientY)});
        g.addEventListener('pointermove',function(e){moveTip(e.clientX,e.clientY)});
        g.addEventListener('pointerleave',function(){spotOff();hideTip()});
        g.addEventListener('focus',function(){if(!kbd)return;spotOn(key);var r=g.getBoundingClientRect();showTip(key,r.left+r.width/2,r.top+r.height/2)});   /* keyboard focus only: a mouse click must never leave an object stuck in its hover look */
        g.addEventListener('blur',function(){spotOff();hideTip()});
        return g}
    };
    var kbd=false;   /* true while the last input was the keyboard */
    document.addEventListener('keydown',function(e){if(e.key==='Tab'||e.key==='Enter'||e.key===' '||e.key.indexOf('Arrow')===0)kbd=true},true);
    document.addEventListener('pointerdown',function(){kbd=false},true);
    function spotOn(k){stage.classList.add('spot');Object.keys(hots).forEach(function(j){hots[j].classList.toggle('on',j===k)})}
    function spotOff(){stage.classList.remove('spot');Object.keys(hots).forEach(function(j){hots[j].classList.remove('on')})}
    /* the tooltip follows the pointer, a little below and to the right of it; it flips sideways/upwards near the screen edges */
    function showTip(key,x,y){var f=F[key];tip.innerHTML='<b>'+esc(f.sign||f.name)+'</b>'+esc(f.sub);tipSize();tip.classList.add('on');moveTip(x,y)}
    /* moved with transform on its own graphics layer and with its size measured only when the text changes: following the mouse never makes the page lay itself out again (that lagged and jittered over the playing video) */
    var tipW=0,tipH=0;
    function tipSize(){tipW=tip.offsetWidth;tipH=tip.offsetHeight}
    function moveTip(x,y){var w=tipW,hh=tipH,vw=window.innerWidth,vh=window.innerHeight,tx=x+22,ty=y+26;
      if(tx+w>vw-8)tx=x-22-w;if(ty+hh>vh-8)ty=y-18-hh;
      tip.style.transform='translate3d('+Math.round(Math.max(8,tx))+'px,'+Math.round(Math.max(8,ty))+'px,0)'}
    function hideTip(){tip.classList.remove('on')}

    cfg.draw(svg,P);
    if(document.body.getAttribute('data-theme')==='workshop')setTimeout(function(){['frame','plaque','btn','btn-hot','chip','close-red','close-red-hot','div-l','div-m','div-r','bullet','thumb','track'].forEach(function(n){var i=new Image();i.decoding='async';i.src='ui/'+n+'.png';if(i.decode)i.decode().catch(function(){})})},250);

    /* highlight reel */
    var R=cfg.reel,reel=h('div','pf-reel'+(R.shape==='circle'?' circle':R.shape==='oval'?' oval':R.shape==='rect'?' rect':''));
    reel.style.left=(R.x/16)+'%';reel.style.top=(R.y/9)+'%';reel.style.width=(R.w/16)+'%';reel.style.height=(R.h/9)+'%';
    if(R.tf){reel.style.transform=R.tf}
    if(R.r){reel.style.borderRadius=R.r}
    /* R.fit = CSS object-fit for the video; R.bg = background colour behind the video (shows in the gaps when fit:'contain' meets a frame of another shape); R.pos = which part stays in view when it does crop (CSS object-position); cfg.reelSilent = the reel has no sound, so no sound button */
    reel.innerHTML='<div class="pf-ph"><div><strong>Highlight reel</strong><small>drop your video in assets/reel.mp4</small></div></div>';
    var vid=document.createElement('video');
    vid.muted=true;vid.defaultMuted=true;vid.loop=true;vid.autoplay=true;vid.playsInline=true;vid.preload='auto';vid.setAttribute('playsinline','');vid.setAttribute('muted','');
    vid.poster=cfg.reelPoster||'assets/reel-poster.jpg';
    vid.src=cfg.reelSrc||'assets/reel.mp4';
    if(R.fit){vid.style.objectFit=R.fit}
    if(R.bg){reel.style.background=R.bg}
    if(R.pos){vid.style.objectPosition=R.pos}
    vid.addEventListener('loadeddata',function(){reel.classList.add('live')});
    vid.addEventListener('error',function(){reel.classList.remove('live')});
    reel.insertBefore(vid,reel.firstChild);
    /* R.blur = a blurred, darkened copy of the reel fills the frame behind it; R.inner (0-1) = the sharp video's width inside the frame (desktop only) */
    var bv=null;
    if(R.blur){bv=vid.cloneNode();bv.className='pf-blur';bv.muted=true;bv.setAttribute('aria-hidden','true');bv.removeAttribute('poster');bv.poster=vid.poster;reel.insertBefore(bv,reel.firstChild);reel.classList.add('blurfill');
      var bp=bv.play();if(bp&&bp.catch)bp.catch(function(){});
      vid.addEventListener('timeupdate',function(){if(Math.abs(bv.currentTime-vid.currentTime)>.25)bv.currentTime=vid.currentTime});
      if(R.inner)reel.style.setProperty('--inner',R.inner)}
    var snd=h('button','pf-snd','<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="off" d="M17 9l5 6M22 9l-5 6"/></svg>');
    snd.type='button';snd.setAttribute('aria-label','Toggle sound');
    snd.onclick=function(e){e.stopPropagation();vid.muted=!vid.muted;snd.classList.toggle('unmuted',!vid.muted)};
    if(!cfg.reelSilent)reel.appendChild(snd);
    /* cfg.underlay = the BOTTOM layer {src,x,y,w,h} (same units as reel): a picture behind the video, so whatever shape the video has, the gaps show art, not black. Layers: underlay (bottom) - reel video (middle) - room art with its cutout (top) */
    if(cfg.underlay){var U=cfg.underlay,un=h('div','pf-under');un.style.left=(U.x/16)+'%';un.style.top=(U.y/9)+'%';un.style.width=(U.w/16)+'%';un.style.height=(U.h/9)+'%';un.style.backgroundImage='url('+U.src+')';stage.appendChild(un);reel.classList.add('layered')}
    stage.appendChild(reel);
    /* cfg.reelMap = [[second, 'section/item'], ...]: clicking the reel opens the project that is on screen at that moment; the tooltip names it.
       cfg.reelSpill = seconds the previous project stays clickable after a cut, so a click that comes a moment late still opens what the visitor was reacting to */
    if(cfg.reelMap){
      var reelOver=false,ticking=false,tipX=0,tipY=0,tipFor='',looped=false,lastT=0,M=cfg.reelMap,spill=cfg.reelSpill||0;
      vid.addEventListener('timeupdate',function(){if(vid.currentTime<lastT-1)looped=true;lastT=vid.currentTime});   /* after the video restarts, its last project spills over into the first moment too */
      var reelAt=function(){var t=vid.currentTime+.01-spill,to=M[0][1];if(t<0&&(looped||vid.currentTime<lastT-1))return M[M.length-1][1];M.forEach(function(m){if(t>=m[0])to=m[1]});return to};
      var reelTip=function(){var to=reelAt();if(to===tipFor)return;tipFor=to;
        var k=to.split('/'),it=D[k[0]].items.filter(function(x){return x.id===k[1]})[0];
        tip.innerHTML='<b>'+esc(it?it.name:F[k[0]].name)+'</b>Click to open in '+esc(F[k[0]].name);tipSize();tip.classList.add('on');moveTip(tipX,tipY)};
      var reelTipOn=function(x,y){reelOver=true;tipFor='';tipX=x;tipY=y;reelTip();reelTick()},reelTipOff=function(){if(reelOver){reelOver=false;hideTip()}};
      /* while the mouse is on the reel the name is checked on every video frame (timeupdate alone comes up to 1/4 s late) */
      var reelTick=function(){if(ticking||!vid.requestVideoFrameCallback)return;ticking=true;vid.requestVideoFrameCallback(function(){ticking=false;if(reelOver){reelTip();reelTick()}})};
      reel.classList.add('go');reel.tabIndex=0;reel.setAttribute('role','button');reel.setAttribute('aria-label','Highlight reel - open the project on screen');
      reel.addEventListener('click',function(){var to=reelAt();reelTipOff();setHash(to)});
      reel.addEventListener('keydown',function(e){if(e.target===reel&&(e.key==='Enter'||e.key===' ')){e.preventDefault();reel.click()}});
      reel.addEventListener('pointerenter',function(e){if(e.pointerType!=='touch')reelTipOn(e.clientX,e.clientY)});
      reel.addEventListener('pointermove',function(e){if(reelOver){tipX=e.clientX;tipY=e.clientY;moveTip(tipX,tipY)}});
      reel.addEventListener('pointerleave',reelTipOff);
      reel.addEventListener('focus',function(){if(!kbd)return;var r=reel.getBoundingClientRect();reelTipOn(r.left+r.width/2,r.top+r.height/2)});
      reel.addEventListener('blur',reelTipOff);
      vid.addEventListener('timeupdate',function(){if(reelOver)reelTip()});
    }
    var pp=vid.play();if(pp&&pp.catch)pp.catch(function(){});

    /* quick menu + hint */
    var menu=h('nav','pf-menu');menu.id='pf-menu';menu.setAttribute('aria-label','Sections');
    KEYS.forEach(function(k,i){
      var b=h('button','','<kbd>'+(i+1)+'</kbd>'+(cfg.icons&&cfg.icons[k]?'<img class="pf-mi" src="'+cfg.icons[k]+'" alt="">':'')+esc(F[k].name));b.type='button';
      b.onclick=function(){go(k)};
      b.addEventListener('mouseenter',function(){spotOn(k)});
      b.addEventListener('mouseleave',spotOff);
      b.addEventListener('focus',function(){if(kbd)spotOn(k)});
      b.addEventListener('blur',spotOff);
      menu.appendChild(b)});
    var hint=h('div','pf-hint',cfg.hint||'Click any framed object &middot; or press 1-5');
    stage.appendChild(hint);
    /* the section tabs sit in the top line; on phones they are the big buttons under the reel */
    var mq=window.matchMedia('(max-width:760px)');
    function placeMenu(){if(mq.matches)stage.insertBefore(menu,hint);else bar.insertBefore(menu,bar.querySelector('nav'))}
    placeMenu();if(mq.addEventListener)mq.addEventListener('change',placeMenu);else if(mq.addListener)mq.addListener(placeMenu);
    setTimeout(function(){hint.classList.add('gone')},9000);

    /* panel */
    var over=h('div','pf-over');over.setAttribute('role','dialog');over.setAttribute('aria-modal','true');
    document.body.appendChild(over);
    var cur=null,lastFocus=null;
    function frame(sec){
      var f=F[sec],S=D[sec];
      over.innerHTML='<div class="pf-frame" role="document"><i class="c c1"></i><i class="c c2"></i><i class="c c3"></i><i class="c c4"></i>'+
        '<div class="pf-head"><div class="ttl"><small>'+esc(f.name)+'</small><h2>'+esc(f.sign||S.title)+'</h2></div>'+(cfg.icons&&cfg.icons[sec]?'<img class="pf-icon" src="'+cfg.icons[sec]+'" alt="">':'')+'<button class="pf-x" type="button" aria-label="Close">&times;</button></div>'+
        (S.tabs?'<div class="pf-tabs" role="tablist" aria-label="'+esc(S.title)+' categories">'+S.tabs.map(function(t){return '<button type="button" role="tab" class="pf-tab" data-tab="'+t.id+'" aria-selected="false">'+esc(t.name)+'</button>'}).join('')+'</div>':'')+
        '<div class="pf-body" tabindex="0"></div>'+
        '<div class="pf-foot"><span>'+esc(S.blurb)+'</span><span>'+(S.more||[]).map(function(m){return '<a href="'+m.u+'">'+esc(m.t)+' &rarr;</a>'}).join(' &nbsp; ')+'</span></div></div>';
      over.querySelector('.pf-x').onclick=function(){setHash('')};
    }
    function tabOf(S,id){
      if(!S.tabs)return null;
      for(var i=0;i<S.tabs.length;i++){var t=S.tabs[i];if(t.id===id||t.ids.indexOf(id)>-1)return t}
      return S.tabs[0]}
    /* click-to-load: third-party iframes become a thumbnail + button until the visitor asks for them */
    function lazify(html){
      var tpl=document.createElement('template');tpl.innerHTML=html;
      tpl.content.querySelectorAll('iframe').forEach(function(f){
        var src=f.getAttribute('src')||'';
        /* Google Drive video: keep the player where it is (one click) and lay a picture from the video over it; the picture ignores the mouse, so the click reaches Drive's play button, and it fades out as soon as the player takes focus */
        var dv=src.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
        if(dv&&f.parentNode){var dp=f.getAttribute('data-poster');   /* data-poster = a picture file of ours, or a Drive picture id; without it Google's own frame from the video is used */
          f.insertAdjacentHTML('afterend','<span class="pf-poster" style="background-image:url('+(dp?(/[\/.]/.test(dp)?dp:'https://lh3.googleusercontent.com/d/'+dp+'=w1600-rj'):'https://drive.google.com/thumbnail?id='+dv[1]+'&sz=w1600')+')"><span><i></i>Play video</span></span>')}
        if(!/sketchfab/.test(src))return;   /* videos (YouTube, Vimeo, Drive) load their real player in place, so ONE click on the player's own play button starts them (a click-to-load picture cost a second click wherever the browser blocks autoplay); only the heavy 3D viewer waits for a click */
        var b=document.createElement('button');b.type='button';
        b.className='pf-lazy '+(f.className||'');
        b.setAttribute('data-src',src);if(f.title)b.setAttribute('data-title',f.title);
        if(f.getAttribute('allow'))b.setAttribute('data-allow',f.getAttribute('allow'));
        if(f.hasAttribute('allowfullscreen'))b.setAttribute('data-fs','1');
        var m=src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/);
        if(m)b.style.backgroundImage='url(https://img.youtube.com/vi/'+m[1]+'/maxresdefault.jpg),url(https://img.youtube.com/vi/'+m[1]+'/hqdefault.jpg)';   /* the large picture; the small one shows through if a video has no large one */
        if(f.getAttribute('data-thumb'))b.style.backgroundImage='url('+f.getAttribute('data-thumb')+')';   /* 3D models and Vimeo: picture given in data.js */
        var dm=src.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
        if(dm)b.style.backgroundImage='url(https://drive.google.com/thumbnail?id='+dm[1]+'&sz=w1000)';
        var what=/sketchfab/.test(src)?'3D model':/itch/.test(src)?'game':'video';
        b.setAttribute('aria-label','Load '+what+(f.title?': '+f.title:''));
        b.innerHTML='<span><i></i>'+(what==='game'?'Load playable page':what==='3D model'?'Load 3D model':'Play video')+'</span>';
        f.replaceWith(b)});
      return tpl.innerHTML}
    /* projects in a tab that are already within about 12% of each other get the same minimum height (the tallest one), so the sections read as equal-sized blocks; re-measured when pictures load or the window changes */
    function eqItems(body){
      var its=body.querySelectorAll('.pf-item:not(.card)');if(its.length<2)return;
      its.forEach(function(e){e.style.minHeight=''});return;   /* v70: no equal heights anywhere, so the space between sections is the same everywhere (Yoav) */
      its.forEach(function(e){e.style.minHeight=''});var m=0;
      var lo=1e9;its.forEach(function(e){m=Math.max(m,e.offsetHeight);lo=Math.min(lo,e.offsetHeight)});
      if((m-lo)/m<=0.12)its.forEach(function(e){e.style.minHeight=m+'px'});   /* only when they are already close: a big gap would just be empty space */
      if(!body._eq){body._eq=1;body.addEventListener('load',function(){clearTimeout(body._eqT);body._eqT=setTimeout(function(){eqItems(body)},80)},true);window.addEventListener('resize',function(){eqItems(body)})}
    }
    function select(sec,id){
      var S=D[sec],body=over.querySelector('.pf-body'),it=S.items[0];
      S.items.forEach(function(x){if(x.id===id)it=x});
      var tab=tabOf(S,id),list=tab?S.items.filter(function(x){return tab.ids.indexOf(x.id)>-1}):S.items;
      var key=tab?tab.id:'all';
      if(body.getAttribute('data-tab')!==key){
        body.setAttribute('data-tab',key);
        var multi=S.items.length>1;
        var cards=!!(tab&&tab.cards);
        /* carousel: the projects of a tab are shown one at a time, with arrows and their names above them */
        var car=!!(S.carousel&&!cards&&list.length>1),act=list[0].id;
        /* jump: the projects stay one after another; a row of their names (stays at the top while scrolling) jumps to each one */
        var jump=!!(S.jump&&!car&&!cards&&list.length>1);
        list.forEach(function(x){if(x.id===id)act=x.id});
        body.innerHTML=(tab&&tab.intro?tab.intro:'')+(cards?'<div class="pf-cards">':'')+
          (jump?'<div class="pf-gnav pf-jump"><div class="pf-gpills">'+list.map(function(x){return '<button type="button" class="pf-gp" data-go="'+sec+'/'+x.id+'">'+esc(x.name)+'</button>'}).join('')+'</div></div>':'')+
          (car?'<div class="pf-gcar"><div class="pf-gnav"><button type="button" class="pf-ga prev" aria-label="Previous project">&lsaquo;</button><div class="pf-gpills">'+list.map(function(x){return '<button type="button" class="pf-gp" data-go="'+sec+'/'+x.id+'">'+esc(x.name)+'</button>'}).join('')+'</div><button type="button" class="pf-ga next" aria-label="Next project">&rsaquo;</button></div>':'')+
          list.map(function(x){
          var html=lazify(x.render()).replace(/<iframe(?![^>]*loading=)/g,'<iframe loading="lazy"');
          if(car&&x.id!==act)html=html.replace(/<iframe([^>]*?) src="/g,'<iframe$1 data-real="');   /* a hidden project's players load only when it is shown */
          return '<section class="pf-item'+(cards?' card':'')+(car&&x.id!==act?' gc-off':'')+'" data-id="'+x.id+'">'+(multi&&!cards&&!x.nohead?'<header class="pf-ih"><h3 class="pf-it">'+esc(x.name)+'</h3>'+(x.tag?'<span class="pf-itag">'+esc(x.tag)+'</span>':'')+'<button type="button" class="pf-copy" title="Copy a link to this project" data-copy="'+sec+'/'+x.id+'">Copy link</button></header>':'')+html+'</section>'}).join('')+(car?'</div>':'')+(cards?'</div>':'');
        over.querySelectorAll('.pf-tab').forEach(function(b){var on=b.getAttribute('data-tab')===key;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1});
      }
      var gc=body.querySelector('.pf-gcar');
      if(gc){var want=list.some(function(x){return x.id===id})?id:list[0].id;gameGo(gc,want);it={id:want}}
      eqItems(body);showInit(body);
      cur.item=it.id;
      var t=(!gc&&id&&id!==key)?body.querySelector('[data-id="'+it.id+'"]'):null,jn=body.querySelector('.pf-jump');
      var zoom=body.getBoundingClientRect().height/body.offsetHeight||1;   /* the panel grows a little while it opens: measure at its real size, or a far-down project lands too low */
      var th=t&&jn?(t.querySelector('h3,.pf-ttl')||t):t;var to=th?Math.max(0,(th.getBoundingClientRect().top-body.getBoundingClientRect().top)/zoom+body.scrollTop-(jn?jn.offsetHeight+12:4)):0;
      if(jn&&body._glide&&!(motion&&motion.matches))glide(body,to);else body.scrollTop=to;
      body._glide=0;
      if(jn){var spy=function(){var top=body.getBoundingClientRect().top+jn.offsetHeight+40,on=null;
          body.querySelectorAll('.pf-item').forEach(function(e){if(!on||e.getBoundingClientRect().top<=top)on=e.getAttribute('data-id')});
          if(body.scrollTop+body.clientHeight>=body.scrollHeight-2){var l=body.querySelectorAll('.pf-item');on=l[l.length-1].getAttribute('data-id')}
          jn.querySelectorAll('.pf-gp').forEach(function(b){var o=b.getAttribute('data-go').split('/')[1]===on;b.classList.toggle('on',o);b.setAttribute('aria-current',o?'true':'false')})};
        body.onscroll=spy;spy()}else body.onscroll=null;
    }
    /* game name tabs: a quick, eased scroll to the game (about 0.45 s) instead of a jump */
    function glide(el,to){var from=el.scrollTop,d=to-from,t0=null,dur=Math.min(650,320+Math.abs(d)*.04);if(!d)return;
      cancelAnimationFrame(el._ga);
      function step(ts){if(t0===null)t0=ts;var k=Math.min(1,(ts-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;el.scrollTop=from+d*e;if(k<1)el._ga=requestAnimationFrame(step)}
      el._ga=requestAnimationFrame(step)}
    /* carousel: show one project, stop the players of the one that is hidden */
    function stopPlayers(el){el.querySelectorAll('video:not(.pf-loop)').forEach(function(v){v.pause()});el.querySelectorAll('iframe').forEach(function(f){
      if(f.getAttribute('src')&&f.getAttribute('src')!=='about:blank'){f.setAttribute('data-real',f.getAttribute('src'));f.src='about:blank'}
      var v=f.closest('.pf-video');if(v){v.classList.remove('played');var ps=v.querySelector('.pf-poster');if(ps)ps.classList.remove('gone')}})}
    function gameGo(gc,id){
      gc.querySelectorAll('.pf-item').forEach(function(e){var on=e.getAttribute('data-id')===id;
        if(!on&&!e.classList.contains('gc-off')){stopPlayers(e)}
        e.classList.toggle('gc-off',!on);
        if(on)e.querySelectorAll('iframe[data-real]').forEach(function(f){f.src=f.getAttribute('data-real');f.removeAttribute('data-real')})});
      gc.querySelectorAll('.pf-gp').forEach(function(b){var on=b.getAttribute('data-go').split('/')[1]===id;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'true':'false')})}
    function itemIndex(){
      var body=over.querySelector('.pf-body'),items=D[cur.sec].items,i=-1,top=body.getBoundingClientRect().top;
      if(body.querySelector('.pf-gcar')){items.forEach(function(x,k){if(x.id===cur.item)i=k});return Math.max(i,0)}
      items.forEach(function(x,k){var e=body.querySelector('[data-id="'+x.id+'"]');if(!e)return;if(i<0||e.getBoundingClientRect().top-top<=24)i=k});
      return Math.max(i,0)}
    /* 3D art: rotating presentation (pictures and animation) shown above the 3D viewer */
    function showLoad(sh){sh.querySelectorAll('img[data-src]').forEach(function(im){im.src=im.getAttribute('data-src');im.removeAttribute('data-src')})}
    function showGo(sh,i){
      var sl=sh.querySelectorAll('.pf-slide'),n=sl.length,c=+sh.getAttribute('data-cur');
      i=(i+n)%n;if(i===c)return;
      showLoad(sh);
      var old=sl[c],nw=sl[i];
      /* leaving a video that was started: stop it (and show its picture again when the visitor comes back) */
      old.querySelectorAll('iframe').forEach(function(f){
        var v=f.closest('.pf-video');if(!v||!v.classList.contains('played'))return;
        f.setAttribute('data-real',f.getAttribute('src'));f.src='about:blank';v.classList.remove('played');
        var ps=v.querySelector('.pf-poster');if(ps)ps.classList.remove('gone')});
      nw.querySelectorAll('iframe[data-real]').forEach(function(f){f.src=f.getAttribute('data-real');f.removeAttribute('data-real')});
      old.querySelectorAll('video:not(.pf-loop)').forEach(function(v){v.pause()});
      nw.querySelectorAll('video.pf-loop').forEach(function(v){v._cycled=0;v._lt=null;v.currentTime=0;var q=v.play();if(q&&q.catch)q.catch(function(){})});
      old.classList.remove('on');old.classList.add('out');
      setTimeout(function(){old.classList.remove('out')},650);
      nw.classList.add('on');
      sh.setAttribute('data-cur',i);
      sh.querySelectorAll('.pf-st').forEach(function(b,k){b.classList.toggle('on',k===i)});
    }
    function showInit(body){
      var shows=body.querySelectorAll('.pf-show');
      if(!shows.length)return;
      if('IntersectionObserver' in window){
        var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){showLoad(e.target);io.unobserve(e.target)}})},{rootMargin:'400px'});
        shows.forEach(function(sh){io.observe(sh)})}
      else shows.forEach(showLoad);
    }
    var motion=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)');
    setInterval(function(){
      if(!cur||document.hidden||(motion&&motion.matches))return;
      over.querySelectorAll('.pf-show[data-auto="1"]').forEach(function(sh){
        var r=sh.getBoundingClientRect();
        if(r.bottom<80||r.top>innerHeight-80)return;
        var sl=sh.querySelectorAll('.pf-slide'),n=sl.length,c=+sh.getAttribute('data-cur'),j=c,k=0;
        var lv=sl[c].querySelector('video.pf-loop');
        if(lv){if(!lv._l){lv._l=1;lv.addEventListener('timeupdate',function(){if(this._lt!=null&&this.currentTime<this._lt)this._cycled=1;this._lt=this.currentTime})}if(!lv._cycled&&!lv.error)return}   /* a looping animation is shown once all the way through before the pictures move on */
        do{j=(j+1)%n;k++}while(sl[j].classList.contains('pf-vs')&&k<n);   /* the rotation shows pictures only; a video is opened by the visitor */
        if(!sl[j].classList.contains('pf-vs'))showGo(sh,j)});
    },4500);
    /* hovering or moving the mouse never pauses a slideshow; only pressing something inside it (arrows, thumbs, a video or 3D viewer) does */
    ['pointerdown','keydown'].forEach(function(t){document.addEventListener(t,function(e){var sh=e.target.closest&&e.target.closest('.pf-show');if(sh)sh.setAttribute('data-auto','0')},true)});
    function open(sec,id){
      if(!D[sec])return;
      if(!cur||cur.sec!==sec){
        lastFocus=document.activeElement;frame(sec);cur={sec:sec};
        over.classList.add('open');vid.pause();if(bv)bv.pause();hideTip();
        Object.keys(hots).forEach(function(k){hots[k].classList.toggle('peek',k===sec)});
      }
      select(sec,id);
      if(!id||true){var x=over.querySelector('.pf-x');if(x&&document.activeElement===document.body||!over.contains(document.activeElement))x.focus({preventScroll:true})}
    }
    function close(){
      if(!cur)return;cur=null;over.classList.remove('open');over.innerHTML='';
      Object.keys(hots).forEach(function(k){hots[k].classList.remove('peek')});
      [vid,bv].forEach(function(v){var p=v&&v.play();if(p&&p.catch)p.catch(function(){})});
      if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true});if(!kbd&&lastFocus.blur)lastFocus.blur()}catch(e){}
      spotOff();hideTip();
    }
    function setHash(v){
      if(v)location.hash=v;
      else{ if(location.hash){history.pushState('',document.title,location.pathname+location.search)} route()}
    }
    function go(sec){setHash(sec)}
    function route(){
      var m=location.hash.replace(/^#\/?/,'').split('/');
      if(m[0]&&D[m[0]])open(m[0],m[1]);else close();
    }
    window.addEventListener('hashchange',route);
    /* clicking into a Drive player moves focus into its iframe: that is the moment to remove the picture laid over it */
    window.addEventListener('blur',function(){setTimeout(function(){var a=document.activeElement;
      if(a&&a.tagName==='IFRAME'&&a.parentNode){var ps=a.parentNode.querySelector('.pf-poster');if(ps)ps.classList.add('gone');if(a.parentNode.classList.contains('pf-video'))a.parentNode.classList.add('played')}},0)});

    /* clicks inside panel: read-here embeds, in-page links, contact form */
    over.addEventListener('click',function(e){
      if(e.target===over){setHash('');return}
      var tb=e.target.closest('.pf-tab');
      if(tb){setHash(cur.sec+'/'+tb.getAttribute('data-tab'));return}
      var cp=e.target.closest('.pf-copy');
      if(cp){var u=location.href.split('#')[0]+'#'+cp.getAttribute('data-copy');
        var done=function(){cp.textContent='Link copied';cp.classList.add('ok');setTimeout(function(){cp.textContent='Copy link';cp.classList.remove('ok')},1800)};
        if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,function(){prompt('Copy this link',u)});else{prompt('Copy this link',u)}
        return}
      var vp=e.target.closest('.pf-vplay');   /* our own videos: the big play button starts the video at once (one click), then the browser's controls take over */
      if(vp){var vv=vp.parentNode.querySelector('video');vp.remove();vv.parentNode.classList.add('played');var pr=vv.play();if(pr&&pr.catch)pr.catch(function(){});return}
      var gp=e.target.closest('.pf-gp');
      if(gp){var gb=over.querySelector('.pf-body');if(gb)gb._glide=1;var gg=gp.getAttribute('data-go');if(location.hash==='#'+gg)route();else setHash(gg);return}
      var ga=e.target.closest('.pf-ga');
      if(ga){var ps=[].slice.call(ga.closest('.pf-gcar').querySelectorAll('.pf-gp')),pi=0;ps.forEach(function(b,k){if(b.classList.contains('on'))pi=k});
        pi=(pi+(ga.classList.contains('next')?1:-1)+ps.length)%ps.length;setHash(ps[pi].getAttribute('data-go'));return}
      var sa=e.target.closest('.pf-sa,.pf-st');
      if(sa){var sh=sa.closest('.pf-show'),c=+sh.getAttribute('data-cur');
        sh.setAttribute('data-auto','0');   /* the visitor took over: stop rotating by itself */
        showGo(sh,sa.classList.contains('pf-st')?+sa.getAttribute('data-i'):c+(sa.classList.contains('next')?1:-1));return}
      var lz=e.target.closest('.pf-lazy');
      if(lz&&/sketchfab/.test(lz.getAttribute('data-src'))&&!glOK()){   /* this browser can't run the 3D viewer (WebGL off or blocked): say so and link to Sketchfab instead of showing its error */
        var uid=(lz.getAttribute('data-src').match(/models\/(\w+)/)||[])[1],nb=document.createElement('div');nb.className=lz.className+' pf-nogl';nb.style.backgroundImage=lz.style.backgroundImage;
        nb.innerHTML='<span>3D viewing is turned off in this browser.<a href="https://sketchfab.com/3d-models/'+uid+'" target="_blank" rel="noopener">Open the model on Sketchfab &rarr;</a></span>';lz.replaceWith(nb);return}
      if(lz){var fr=document.createElement('iframe');if(lz.parentNode&&lz.parentNode.classList)lz.parentNode.classList.add('played');fr.className=lz.className.replace(/\bpf-lazy\b/,'').trim();
        var s=lz.getAttribute('data-src');
        if(/youtube|vimeo/.test(s)&&!/autoplay/.test(s))s+=(s.indexOf('?')>-1?'&':'?')+'autoplay=1';
        if(/sketchfab/.test(s)&&!/autostart/.test(s))s+=(s.indexOf('?')>-1?'&':'?')+'autostart=1&preload=1';
        fr.src=s;fr.title=lz.getAttribute('data-title')||'Embedded content';
        fr.setAttribute('allow',(lz.getAttribute('data-allow')||'')+'; autoplay; fullscreen');
        if(lz.getAttribute('data-fs'))fr.setAttribute('allowfullscreen','');
        lz.replaceWith(fr);fr.focus();return}
      var b=e.target.closest('[data-embed]');
      if(b){var slot=(b.closest('.pf-item')||over).querySelector('[data-slot]');
        var it0=b.closest('.pf-item');if(it0)it0.classList.add('open');
        slot.innerHTML='<iframe class="pf-read" src="'+b.getAttribute('data-embed')+'" title="Document preview" allow="fullscreen"></iframe>';
        b.textContent='Reading...';b.disabled=true;slot.scrollIntoView({behavior:'smooth',block:'nearest'})}
    });
    /* keep every screenshot/GIF in its own proportions: vertical ones stay vertical, nothing is cropped */
    over.addEventListener('load',function(e){var im=e.target;
      if(!im||im.tagName!=='IMG'||!im.closest('.pf-shots')||!im.naturalWidth)return;
      var r=im.naturalWidth/im.naturalHeight,fg=im.closest('figure');
      if(r<0.95&&fg)fg.classList.add('tall');else if(r>=0.95)im.style.aspectRatio=r.toFixed(3)},true);
    over.addEventListener('submit',function(e){
      var f=e.target.closest('form[data-mailto]');if(!f)return;e.preventDefault();
      var d=new FormData(f),name=(d.get('first')+' '+d.get('last')).trim();
      var body=d.get('comment')+'\n\n- '+name+' ('+d.get('email')+')';
      location.href='mailto:'+f.getAttribute('data-mailto')+'?subject='+encodeURIComponent('Portfolio message from '+name)+'&body='+encodeURIComponent(body);
    });
    document.addEventListener('error',function(e){if(e.target&&e.target.tagName==='IMG')e.target.classList.add('broken')},true);

    /* keyboard */
    document.addEventListener('keydown',function(e){
      var t=e.target,typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA');
      if(e.key==='Escape'&&cur){setHash('');return}
      if(cur&&e.key==='Tab'){
        var fs=[].slice.call(over.querySelectorAll('a[href],button:not([disabled]),input,textarea,select,iframe,[tabindex="0"]')).filter(function(n){return n.offsetParent!==null&&n.tabIndex>=0});
        if(fs.length){var first=fs[0],last=fs[fs.length-1];
          if(!over.contains(document.activeElement)){first.focus();e.preventDefault()}
          else if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
          else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}}
        return}
      if(cur&&e.target&&e.target.classList&&e.target.classList.contains('pf-tab')&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
        var tabs=D[cur.sec].tabs,ci=0;tabs.forEach(function(t,n){if(t.id===over.querySelector('.pf-body').getAttribute('data-tab'))ci=n});
        ci=(ci+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;setHash(cur.sec+'/'+tabs[ci].id);
        setTimeout(function(){var t=over.querySelector('.pf-tab.on');if(t)t.focus()},0);e.preventDefault();return}
      if(typing||e.metaKey||e.ctrlKey||e.altKey)return;
      if(/^[1-5]$/.test(e.key)){go(KEYS[+e.key-1]);return}
      if(cur&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
        var items=D[cur.sec].items,i=itemIndex();
        i=(i+(e.key==='ArrowRight'?1:-1)+items.length)%items.length;
        setHash(cur.sec+'/'+items[i].id);e.preventDefault()}
    });

    /* parallax */
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      var cx=0,cy=0,tx=0,ty=0,hover=false;
      stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2;hover=true});
      stage.addEventListener('pointerleave',function(){hover=false});
      (function tick(t){
        if(!hover){tx=Math.sin(t/2800)*.3;ty=0}
        cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;
        layers.forEach(function(l){var d=+l.getAttribute('data-d');l.style.transform='translate('+(-cx*d*10).toFixed(2)+'px,'+(-cy*d*4).toFixed(2)+'px)'});
        requestAnimationFrame(tick)})(0);
    }
    route();
  }};
})();


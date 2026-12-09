/* আগুন রাখি pages: theme switch, analytics helper, Turnstile + relay API helpers. No dependencies. */
(function(){
  var AR = window.AR = window.AR || {};
  AR.TS_SITE_KEY = '0x4AAAAAAFX9JOBFpuSWsf5E';

  // Analytics: analytics.js defines window.track once consent/GA are ready; queue until then (max 10 s).
  AR.t = function(name, params){
    var tries = 0;
    (function go(){
      try{ if(window.track){ window.track(name, params || {}); return; } }catch(e){}
      if(++tries < 40) setTimeout(go, 250);
    })();
  };

  // Theme switch (same key as the rest of the site).
  var SUN='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  function want(){var t=null;try{t=localStorage.getItem('shafaat_theme');}catch(e){}if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}return t;}
  function paint(){var b=document.getElementById('theme-toggle');if(!b)return;var dark=document.documentElement.getAttribute('data-theme')!=='light';b.innerHTML=dark?SUN:MOON;b.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');}
  function sync(){var t=want();document.documentElement.setAttribute('data-theme',t);paint();}
  document.addEventListener('DOMContentLoaded', function(){
    paint();
    var b=document.getElementById('theme-toggle');
    if(b) b.addEventListener('click', function(){
      var next=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';
      document.documentElement.setAttribute('data-theme',next);
      try{localStorage.setItem('shafaat_theme',next);}catch(e){}
      paint(); AR.t('ar_theme_toggle',{theme:next});
    });
  });
  window.addEventListener('pageshow',sync);
  window.addEventListener('storage',function(e){if(!e.key||e.key==='shafaat_theme')sync();});

  // Turnstile: load once, render one widget per form, hand back a fresh token per submit.
  var tsLoading=null;
  function loadTs(){
    if(window.turnstile) return Promise.resolve();
    if(tsLoading) return tsLoading;
    tsLoading=new Promise(function(res,rej){
      var s=document.createElement('script');
      s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async=true; s.onload=function(){res();}; s.onerror=function(){rej(new Error('turnstile'));};
      document.head.appendChild(s);
    });
    return tsLoading;
  }
  AR.widget = function(el){
    var w={id:null,token:null,waiters:[]};
    loadTs().then(function(){
      w.id=window.turnstile.render(el,{sitekey:AR.TS_SITE_KEY,appearance:'interaction-only',theme:document.documentElement.getAttribute('data-theme')==='light'?'light':'dark',
        callback:function(tok){w.token=tok;var q=w.waiters;w.waiters=[];q.forEach(function(f){f(tok);});},
        'expired-callback':function(){w.token=null;}});
    }).catch(function(){w.failed=true;});
    w.get=function(){
      if(w.token) return Promise.resolve(w.token);
      if(w.failed) return Promise.resolve('');
      return new Promise(function(res){w.waiters.push(res);setTimeout(function(){res(w.token||'');},12000);});
    };
    w.reset=function(){w.token=null;try{if(w.id!=null)window.turnstile.reset(w.id);}catch(e){}};
    return w;
  };

  AR.post = function(path, body){
    return fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),credentials:'same-origin'})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(j){j._status=r.status;return j;});})
      .catch(function(){return {_status:0,error:'network'};});
  };

  // Mark bad fields from a {fields:{name:true}} reply.
  AR.markFields = function(form, fields){
    form.querySelectorAll('.field').forEach(function(f){f.classList.remove('bad');});
    Object.keys(fields||{}).forEach(function(k){if(!fields[k])return;var i=form.querySelector('[name="'+k+'"]');if(i&&i.closest('.field'))i.closest('.field').classList.add('bad');});
  };


  // Relay member code (set after joining on the hub page). Links tool use to the sign-up without a name.
  AR.mid = function(v){
    try{ if(v){ localStorage.setItem('ar_mid', v); return v; } var m = localStorage.getItem('ar_mid'); return /^[0-9a-f]{24}$/.test(m||'') ? m : ''; }catch(e){ return ''; }
  };

  // Same scrubber as the worker (src/relay.js): contacts, IDs, links and personal-detail lines out.
  var PERSONAL_LINE = /^\s*(?:(?:full name|name|present address|permanent address|address|height|weight|ঠিকানা|নাম)\s*[:：\-]|(?:father'?s name|mother'?s name|date of birth|d\.?o\.?b\.?|birth date|religion|marital status|nationality|blood group|nid|national id|passport|birth certificate|পিতার নাম|মাতার নাম|জন্ম তারিখ|ধর্ম|বৈবাহিক অবস্থা|জাতীয়তা|রক্তের গ্রুপ|জাতীয় পরিচয়)(?![a-z]))/i;
  AR.scrub = function(t){
    var first = true;
    return String(t||'').replace(/\r/g,'').split('\n').map(function(l){
      if (PERSONAL_LINE.test(l)) return '[personal detail removed]';
      var s = l.replace(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi,'[email]')
        .replace(/https?:\/\/\S+|www\.\S+|linkedin\.com\/\S+/gi,'[link]')
        .replace(/\d{10,}/g,'[number]')
        .replace(/(\+?88)?[\s-]?0?1[3-9]\d[\s-]?\d{3,4}[\s-]?\d{3,4}/g,'[phone]')
        .replace(/\+?\d[\d\s().-]{8,}\d/g,function(m){ return m.replace(/\D/g,'').length >= 9 ? '[number]' : m; });
      if (first && s.trim()) { first = false; if (s.trim().split(/\s+/).length <= 4 && !/\d/.test(s) && !/[:|]/.test(s)) return '[name]'; }
      return s;
    }).join('\n');
  };

  // Keep boxes on the tool pages: show the profile box to members, a join hint to everyone else.
  AR.keepBoxes = function(prefix){
    var m = AR.mid(), pw = document.getElementById(prefix+'-prof-wrap'), hint = document.getElementById(prefix+'-join-hint');
    if (pw) pw.hidden = !m; if (hint) hint.hidden = !!m;
    var w = null;
    ['anon','prof'].forEach(function(k){ var b = document.getElementById(prefix+'-'+k); if (b) b.addEventListener('change', function(){ if (b.checked && !w) w = AR.widget(document.getElementById('ts-'+prefix)); }); });
    return {
      anon: function(){ var b = document.getElementById(prefix+'-anon'); return !!(b && b.checked); },
      prof: function(){ var b = document.getElementById(prefix+'-prof'); return !!(m && b && b.checked); },
      token: function(){ return w ? w.get() : Promise.resolve(''); },
      reset: function(){ if (w) w.reset(); }
    };
  };

  // Send one tool use: insights always; text only for the boxes ticked.
  AR.saveTool = function(tool, insights, text, keep){
    var body = { tool: tool, insights: insights, mid: AR.mid() };
    var a = keep && keep.anon(), p = keep && keep.prof();
    if (a) body.anon = { text: AR.scrub(text.text), job: AR.scrub(text.job || '') };
    if (p) body.profile = { text: text.text, job: text.job || '' };
    var go = function(tok){ if (tok) body.turnstile = tok; return AR.post('/api/relay/tool', body); };
    return (a || p ? keep.token() : Promise.resolve('')).then(go).then(function(r){
      if (keep) keep.reset();
      // Human check failed: still record the text-free insights, and tell the page the copy was not kept.
      if ((a || p) && r && r._status === 401) {
        return AR.post('/api/relay/tool', { tool: tool, insights: insights, mid: AR.mid() }).then(function(r2){ r2 = r2 || {}; r2.keepFailed = true; return r2; });
      }
      return r;
    }).then(function(r){
      if (r && r.ok) AR.t('relay_tool_save', { tool: tool, anon: r.anon ? 1 : 0, profile: r.profile ? 1 : 0 });
      return r;
    });
  };

  // "Rewrite it for me": checks the switch once, renders the coach's answer.
  var aiState = null;
  AR.aiOn = function(){ if (!aiState) aiState = fetch('/api/relay/ai').then(function(r){ return r.ok ? r.json() : { on: false }; }).then(function(j){ return !!j.on; }).catch(function(){ return false; }); return aiState; };
  AR.renderAi = function(text){
    var esc = function(s){ return s.replace(/[&<>"]/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]; }); };
    var html = '', inList = false;
    String(text||'').split('\n').forEach(function(l){
      var t = l.trim(); if (!t) { if (inList) { html += '</ul>'; inList = false; } return; }
      t = t.replace(/\*\*/g,'');
      if (/^#{1,4}\s|^\d\.\s/.test(t)) { if (inList) { html += '</ul>'; inList = false; } html += '<h4>' + esc(t.replace(/^#+\s*/,'')) + '</h4>'; return; }
      if (/^[-•*]\s+/.test(t)) { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + esc(t.replace(/^[-•*]\s+/,'')) + '</li>'; return; }
      if (inList) { html += '</ul>'; inList = false; }
      html += '<p>' + esc(t) + '</p>';
    });
    if (inList) html += '</ul>';
    return html;
  };
  AR.rewrite = function(body, widget){
    return (widget ? widget.get() : Promise.resolve('')).then(function(tok){
      body.turnstile = tok; body.text = AR.scrub(body.text); if (body.job) body.job = AR.scrub(body.job);
      return AR.post('/api/relay/rewrite', body);
    }).then(function(r){ if (widget) widget.reset(); return r; });
  };

  AR.copy = function(text){
    function legacy(){var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');}catch(e){}document.body.removeChild(ta);}
    if(navigator.clipboard&&window.isSecureContext) return navigator.clipboard.writeText(text).catch(function(){legacy();});
    legacy(); return Promise.resolve();
  };
})();

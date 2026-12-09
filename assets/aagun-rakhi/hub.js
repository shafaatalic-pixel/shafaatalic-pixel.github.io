/* আগুন রাখি hub page behaviour. Store links and the Channel link live in CFG: fill them in as they go live. */
(function(){
  var CFG = {
    premiere: '2026-12-31T18:00:00Z',          // 00:00 on 1 Jan in Dhaka
    hyperfollow: 'https://distrokid.com/hyperfollow/shafaatalichoyon/aagun-rakhi',
    links: { spotify:'', apple:'', ytmusic:'', youtube:'', amazon:'', deezer:'', jiosaavn:'', all:'' },   // empty = HyperFollow
    channel: 'https://whatsapp.com/channel/0029Vb9ZMQX5kg7AHomm7U0T',   // WhatsApp Channel (created 9 Dec 2026)
    countFrom: 25                              // show "N people keeping a fire" only from this many joins
  };
  var AR = window.AR || {}; var t = AR.t || function(){};
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // 1. Before / after the premiere. ?state=before|after is for previews only.
  var q = new URLSearchParams(location.search);
  var forced = q.get('state');
  var start = Date.parse(CFG.premiere);
  function state(){ return forced === 'before' || forced === 'after' ? forced : (Date.now() < start ? 'before' : 'after'); }
  function paintState(){
    var s = state(); document.body.setAttribute('data-state', s);
    if (s === 'before') {
      var ms = Math.max(0, start - Date.now());
      $('#cdd').textContent = Math.floor(ms / 864e5);
      $('#cdh').textContent = Math.floor(ms / 36e5) % 24;
      $('#cdm').textContent = Math.floor(ms / 6e4) % 60;
    }
  }
  paintState(); setInterval(paintState, 30000);

  // 2. Store links: real links once filled in, HyperFollow until then.
  $$('#lpanel a').forEach(function(a){
    var k = a.getAttribute('data-p'); var u = CFG.links[k];
    if (u) a.href = u;
    a.addEventListener('click', function(){ t('ar_listen', { to: k }); });
  });
  var lb = $('#lbtn');
  if (lb) lb.addEventListener('click', function(){
    var p = $('#lpanel'); var open = !p.classList.contains('open');
    p.classList.toggle('open', open); lb.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) t('ar_listen_open', {});
  });

  // 3. Chorus video: muted loop; the button plays it from the top with sound.
  var v = $('#hv'), snd = $('#snd');
  if (v && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); }
  if (snd && v) snd.addEventListener('click', function(){
    if (v.muted) { v.muted = false; v.currentTime = 0; v.play(); snd.querySelector('span').textContent = 'Mute'; snd.setAttribute('aria-pressed','true'); t('ar_chorus_sound', { on: 1 }); }
    else { v.muted = true; snd.querySelector('span').textContent = 'Hear the chorus'; snd.setAttribute('aria-pressed','false'); }
  });

  // 4. Lyrics tabs.
  $$('.tab').forEach(function(b){ b.addEventListener('click', function(){
    $$('.tab').forEach(function(x){ x.classList.remove('on'); x.setAttribute('aria-selected','false'); });
    b.classList.add('on'); b.setAttribute('aria-selected','true');
    $('#lyr').setAttribute('data-m', b.getAttribute('data-m')); t('ar_lyrics_tab', { tab: b.getAttribute('data-m') });
  }); });

  // 5. Language switches (note, welcome).
  $$('.langsw').forEach(function(sw){
    sw.addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return;
      $$('button', sw).forEach(function(x){ x.classList.toggle('on', x === b); });
      var l = b.getAttribute('data-l'); var box = sw.parentNode;
      if (box.id === 'note') { $('#note-en').hidden = l !== 'en'; $('#note-bn').hidden = l !== 'bn'; }
      $$('[data-wl]', box).forEach(function(x){ x.hidden = x.getAttribute('data-wl') !== l; });
    });
  });

  // 6. Email forms (Buttondown, same pattern as the essays page).
  $$('form[action*="buttondown"]').forEach(function(f){ f.addEventListener('submit', function(){
    try { window.open('https://buttondown.com/shafaat', 'popupwindow'); } catch(e){}
    t('subscribe', { site: 'portfolio', from: 'aagun-rakhi-' + (f.id || 'form') });
  }); });

  // 7. Relay panes.
  var widgets = {};
  function open(name){
    $$('.pane').forEach(function(p){ p.classList.toggle('open', p.id === 'pane-' + name); });
    var p = $('#pane-' + name);
    if (!widgets[name] && AR.widget) widgets[name] = AR.widget($('#ts-' + name));
    p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var first = p.querySelector('input:not([type=hidden]):not([type=radio]):not([tabindex="-1"]),textarea'); if (first) setTimeout(function(){ first.focus({ preventScroll: true }); }, 350);
    t('relay_open', { pane: name });
  }
  $$('[data-open]').forEach(function(b){ b.addEventListener('click', function(){ open(b.getAttribute('data-open')); }); });
  if (location.hash === '#ask' || q.get('ask')) open('ask');
  // Join roles: learner (default), mentor, door. ?join=mentor|door preselects one (links from the Work in 2032 page).
  var ROLE = {
    learner: { l: 'Your fire for 2027 <small lang="bn">২০২৭ সালে তোমার আগুন</small>', ph: 'One goal, in one line. e.g. Get my first marketing job; learn Excel well; publish my first case study', err: 'Tell us your one goal.', b: 'Join the relay' },
    mentor:  { l: 'What can you help with? <small lang="bn">কোন বিষয়ে সাহায্য করতে পারেন?</small>', ph: 'One line. e.g. Review marketing CVs; teach Excel basics; one call a month', err: 'Tell us one thing you can help with.', b: 'Join as a mentor' },
    door:    { l: 'What door can you open? <small lang="bn">কোন দরজাটা খুলতে পারেন?</small>', ph: 'One line. e.g. One internship in Dhaka; a live project for a student; five practice interviews', err: 'Tell us the door you can open.', b: 'Offer this door' }
  };
  function role(){ var r = $('#f-join input[name=role]:checked'); return r ? r.value : 'learner'; }
  function paintRole(){
    var r = ROLE[role()] || ROLE.learner, box = $('#j-fire'); if (!box) return;
    $('.lbl', box).innerHTML = r.l; $('textarea', box).placeholder = r.ph; $('.err', box).textContent = r.err;
    var sb = $('#f-join button[type=submit]'); if (sb) sb.textContent = r.b;
    var jm = $('#j-match'); if (jm) jm.hidden = role() !== 'learner';
  }
  $$('#f-join input[name=role]').forEach(function(x){ x.addEventListener('change', function(){ paintRole(); t('relay_role', { role: x.value }); }); });
  var jr = q.get('join'); if (jr === 'mentor' || jr === 'door') { var ri = $('#f-join input[name=role][value="' + jr + '"]'); if (ri) ri.checked = true; }
  paintRole();
  if (location.hash === '#join' || q.get('join')) open('join');
  if (location.hash === '#story') open('story');

  var BN = /[ঀ-৿]/;
  function val(f, n){ var i = f.querySelector('[name="' + n + '"]'); return i ? (i.type === 'checkbox' ? i.checked : i.value.trim()) : ''; }
  function wire(id, path, build, done){
    var f = $('#' + id); if (!f) return;
    var kind = id.replace('f-', '');
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var msg = $('.msg', f); msg.classList.remove('show');
      var body = build(f);
      var miss = body._check || {}; delete body._check;
      AR.markFields(f, miss);
      if (Object.keys(miss).some(function(k){ return miss[k]; })) { var b1 = f.querySelector('.field.bad input,.field.bad textarea'); if (b1) b1.focus(); return; }
      var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      var w = widgets[kind];
      (w ? w.get() : Promise.resolve('')).then(function(tok){
        body.turnstile = tok; body.website = val(f, 'website');
        return AR.post(path, body);
      }).then(function(r){
        btn.disabled = false; if (w) w.reset();
        if (r.ok) { done(f, body, r); t('relay_' + kind, { field: body.field || '', lang: body.lang, role: body.role || '' }); return; }
        if (r.fields) { AR.markFields(f, r.fields); return; }
        msg.textContent = r.error === 'adult' ? 'The relay is for people 18 or older.'
          : r._status === 429 ? 'Too many tries from this device today. Please try again tomorrow.'
          : r.error === 'verify' ? 'The spam check did not finish. Please wait a moment and press the button again.'
          : 'Something went wrong on our side. Please try again in a minute.';
        msg.classList.add('show'); t('relay_error', { kind: kind, err: r.error || String(r._status) });
      });
    });
  }

  wire('f-join', '/api/relay/join', function(f){
    var b = { role: role(), match: role() === 'learner' && val(f,'match') === true, name: val(f,'name'), email: val(f,'email'), district: val(f,'district'), field: val(f,'field'), fire: val(f,'fire'), adult: val(f,'adult') };
    b.lang = BN.test(b.fire + b.name) ? 'bn' : 'en';
    b._check = { name: !b.name, email: !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(b.email), fire: !b.fire };
    if (!b.adult) { var m = $('.msg', f); m.textContent = 'Please confirm you are 18 or older.'; m.classList.add('show'); b._check.adult = true; }
    return b;
  }, function(f, b, r){
    if (r.mid && AR.mid) AR.mid(r.mid);
    $('#join-form-wrap').hidden = true;
    var w = $('#welcome'); w.hidden = false;
    $$('.wn', w).forEach(function(x){ x.textContent = b.name.split(' ')[0]; });
    $$('.wf', w).forEach(function(x){ x.textContent = b.fire; });
    $$('[data-wr]', w).forEach(function(x){ x.hidden = x.getAttribute('data-wr') !== b.role; });
    var em = $('#w-email input[type=email]'); if (em) em.value = b.email;
    if (b.lang === 'bn') { var bb = $('.langsw button[data-l="bn"]', w); if (bb) bb.click(); }
    $$('.ch-link', w).forEach(function(a){ if (CFG.channel) { a.href = CFG.channel; } else { a.removeAttribute('href'); a.classList.add('soon'); } });
    $$('.ch-soon', w).forEach(function(x){ x.hidden = !!CFG.channel; });
    w.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  wire('f-story', '/api/relay/story', function(f){
    var b = { name: val(f,'name'), district: val(f,'district'), step: val(f,'step'), story: val(f,'story'), passed: val(f,'passed'), link: val(f,'link'), email: val(f,'email'), consent: val(f,'consent') };
    b.lang = BN.test(b.story) ? 'bn' : 'en';
    if (b.link && !/^https:\/\//.test(b.link)) b.link = '';
    b._check = { name: !b.name, story: b.story.length < 20, email: !!b.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(b.email) };
    return b;
  }, function(f){ f.hidden = true; $('#pane-story .done').hidden = false; });

  wire('f-ask', '/api/relay/question', function(f){
    var b = { question: val(f,'question'), field: val(f,'field') };
    b.lang = BN.test(b.question) ? 'bn' : 'en';
    b._check = { question: b.question.length < 10 };
    return b;
  }, function(f){ f.hidden = true; $('#pane-ask .done').hidden = false; });

  // 8. Lamp wall + count (both stay hidden until there is enough to show).
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]; }); }
  fetch('/api/relay/lamps').then(function(r){ return r.ok ? r.json() : { lamps: [] }; }).then(function(j){
    if (!j.lamps || !j.lamps.length) return;
    $('#lamps').innerHTML = j.lamps.map(function(l){
      return '<div class="lamp"><div class="who">' + esc(l.name) + '<span>' + esc([l.district, l.step].filter(Boolean).join(' · ')) + '</span></div><p>' + esc(l.story) + '</p>' + (l.passedOn ? '<p style="color:var(--amber);font-size:13px">Passed the light on</p>' : '') + '</div>';
    }).join('');
    $('#wall').hidden = false;
  }).catch(function(){});
  fetch('/api/relay/stats').then(function(r){ return r.ok ? r.json() : {}; }).then(function(j){
    if (j.joins >= CFG.countFrom) { var c = $('#jcount'); c.textContent = j.joins + ' people are keeping a fire'; c.hidden = false; }
  }).catch(function(){});
})();

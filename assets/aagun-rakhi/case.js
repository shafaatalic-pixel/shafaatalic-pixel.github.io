/* Case Builder: six answers -> a one-page case study, live. Browser only; nothing is sent anywhere. */
(function(){
  var AR = window.AR || {}; var t = AR.t || function(){};
  var $ = function(s){ return document.querySelector(s); };
  var f = $('#cf'), out = $('#preview');
  var H = {
    en: { k: 'Case study', p: 'The situation', r: 'My role', a: 'What I did', res: 'Result', l: 'What I learned', s: 'Skills shown', ph: { title: 'Your case title', p: 'Where and when, and what was not working.', r: 'Your role.', a: 'Your actions.', res: 'The result, with proof.', l: 'What you learned.' }, about: 'About ', foot: 'Built with the free Case Builder at shafaatalichoyon.com/aagun-rakhi' },
    bn: { k: 'কেস স্টাডি', p: 'পরিস্থিতি', r: 'আমার ভূমিকা', a: 'আমি যা করেছি', res: 'ফলাফল', l: 'যা শিখেছি', s: 'যে দক্ষতাগুলো দেখা যায়', ph: { title: 'তোমার কেসের শিরোনাম', p: 'কোথায়, কখন, আর কী কাজ করছিল না।', r: 'তোমার ভূমিকা।', a: 'তোমার কাজগুলো।', res: 'ফলাফল, প্রমাণসহ।', l: 'যা শিখলে।' }, about: 'আনুমানিক ', foot: 'shafaatalichoyon.com/aagun-rakhi এর ফ্রি কেস বিল্ডার দিয়ে তৈরি' }
  };
  function esc(s){ return String(s || '').replace(/[&<>"]/g, function(c){ return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]; }); }
  function v(n){ var e = f.elements[n]; return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; }
  function data(){ return { name: v('name'), lang: v('lang') || 'en', title: v('title'), problem: v('problem'), role: v('role'), a: [v('a1'), v('a2'), v('a3')].filter(Boolean), result: v('result'), estimate: v('estimate'), learned: v('learned'), skills: v('skills').split(',').map(function(s){ return s.trim(); }).filter(Boolean) }; }
  function resultText(d, h){ if (!d.result) return ''; return d.estimate && !/^(about|around|roughly|approximately|আনুমানিক|প্রায়)/i.test(d.result) ? h.about + d.result.charAt(0).toLowerCase() + d.result.slice(1) : d.result; }

  function render(){
    var d = data(), h = H[d.lang];
    var ph = function(x, key){ return x ? esc(x) : '<span class="ph">' + h.ph[key] + '</span>'; };
    out.setAttribute('lang', d.lang === 'bn' ? 'bn' : 'en');
    out.innerHTML =
      '<div class="k" style="margin-top:0">' + h.k + '</div>' +
      '<h2>' + ph(d.title, 'title') + '</h2>' +
      (d.name ? '<div class="by">' + esc(d.name) + '</div>' : '') +
      '<div class="k">' + h.p + '</div><p>' + ph(d.problem, 'p') + '</p>' +
      '<div class="k">' + h.r + '</div><p>' + ph(d.role, 'r') + '</p>' +
      '<div class="k">' + h.a + '</div>' + (d.a.length ? '<ul>' + d.a.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p><span class="ph">' + h.ph.a + '</span></p>') +
      '<div class="k">' + h.res + '</div><p class="res">' + (d.result ? esc(resultText(d, h)) : '<span class="ph">' + h.ph.res + '</span>') + '</p>' +
      '<div class="k">' + h.l + '</div><p>' + ph(d.learned, 'l') + '</p>' +
      (d.skills.length ? '<div class="k">' + h.s + '</div><div class="tags">' + d.skills.map(function(s){ return '<span>' + esc(s) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="foot">' + h.foot + '</div>';
  }
  function asText(){
    var d = data(), h = H[d.lang];
    var L = [(d.title || h.ph.title).toUpperCase()];
    if (d.name) L.push(d.name);
    L.push('', h.p + ': ' + d.problem, '', h.r + ': ' + d.role, '', h.a + ':');
    d.a.forEach(function(x){ L.push('- ' + x); });
    L.push('', h.res + ': ' + resultText(d, h), '', h.l + ': ' + d.learned);
    if (d.skills.length) L.push('', h.s + ': ' + d.skills.join(', '));
    return L.join('\n');
  }
  function aiPrompt(){
    var d = data();
    var bn = d.lang === 'bn';
    return (bn ? 'এই কেস স্টাডিটা একজন নিয়োগকর্তার জন্য আরও পরিষ্কার আর জোরালো করে দাও। কোনো তথ্য বদলাবে না, নতুন সংখ্যা বা দাবি যোগ করবে না; কোথাও প্রমাণ দুর্বল হলে আমাকে প্রশ্ন করো। পুরোটা ১৫০ থেকে ২০০ শব্দের মধ্যে রাখো আর শিরোনামগুলো একই রাখো। শেষে লিংকডইনে পোস্ট করার মতো তিন লাইনের একটা সারাংশ দাও।\n\n'
      : 'Make this case study clearer and stronger for an employer. Do not change any facts and do not add numbers or claims; if the proof is weak somewhere, ask me a question instead. Keep it between 150 and 200 words with the same headings. At the end, give me a three-line version I can post on LinkedIn.\n\n') + asText();
  }

  var EX = { name: 'Example Name', lang: 'en', title: "Doubling sign-ups for our club's career fair", problem: 'Our university marketing club ran a career fair every spring, but in 2025 only 120 students signed up, and the posters went up a week before the event.', role: 'Publicity lead in a team of five', a1: 'Started promotion four weeks out with a weekly Facebook post schedule', a2: 'Asked 10 class representatives to share the sign-up link in their class groups', a3: 'Tracked sign-ups daily in a shared Google Sheet and moved effort to what worked', result: 'Sign-ups went from 120 to 260, and 7 employers asked to come back next year.', estimate: false, learned: 'Class representatives brought more sign-ups than paid boosts. Next time I would recruit them in week one.', skills: 'Facebook page management, Canva, Google Sheets, teamwork' };

  var keep = AR.keepBoxes ? AR.keepBoxes('cb') : null, lastSaved = '', isExample = false;
  function save(){
    var d = data(), txt = asText();
    if (isExample || !d.title && !d.problem && !d.result) return;
    var key = txt + '|' + (keep && keep.anon()) + '|' + (keep && keep.prof());
    if (key === lastSaved) return; lastSaved = key;
    var filled = ['title','problem','role','result','learned'].filter(function(k){ return d[k]; }).length + (d.a.length ? 1 : 0);
    AR.saveTool('case', { lang: d.lang, fields: filled, actions: d.a.length, resultHasNumber: /[0-9০-৯]/.test(d.result), estimate: !!d.estimate, skills: d.skills, words: txt.split(/\s+/).length },
      { text: txt }, keep).then(function(r){ var m = $('#cb-saved'); if (m && r && (r.anon || r.profile || r.keepFailed)) { m.textContent = r.profile ? 'Saved to your relay profile.' : r.anon ? 'Anonymous copy saved. Thank you.' : 'Your copy was not saved this time (the quick human check did not finish). Try again in a moment.'; m.hidden = false; if (r.keepFailed) lastSaved = ''; } });
  }
  f.addEventListener('input', function(){ isExample = false; render(); }); f.addEventListener('change', render);
  var started = false;
  f.addEventListener('input', function(){ if (!started) { started = true; t('tool_use', { tool: 'case_builder' }); } });
  $('#cb-ex').addEventListener('click', function(){ Object.keys(EX).forEach(function(k){ var e = f.elements[k]; if (!e) return; if (e.type === 'checkbox') e.checked = !!EX[k]; else e.value = EX[k]; }); render(); isExample = true; t('tool_preset', { tool: 'case_builder' }); });
  $('#cb-clear').addEventListener('click', function(){ f.reset(); render(); });
  $('#cb-pdf').addEventListener('click', function(){ t('tool_share', { tool: 'case_builder', method: 'pdf' }); save(); window.print(); });
  function flash(msg){ var m = $('#cb-msg'); var old = m.textContent; m.textContent = msg; setTimeout(function(){ m.textContent = old; }, 2200); }
  $('#cb-copy').addEventListener('click', function(){ save(); AR.copy(asText()).then(function(){ flash('Copied as text.'); }); t('tool_share', { tool: 'case_builder', method: 'text' }); });
  $('#cb-ai').addEventListener('click', function(){ save(); AR.copy(aiPrompt()).then(function(){ flash('Prompt copied. Paste it into ChatGPT, Claude or Gemini.'); }); t('tool_share', { tool: 'case_builder', method: 'prompt' }); });
  render();
})();

/* "Polish it for me" */
(function(){
  var AR = window.AR || {}; var t = AR.t || function(){};
  var $ = function(s){ return document.querySelector(s); };
  if (!AR.aiOn) return;
  var w = null;
  AR.aiOn().then(function(on){ if (on) $('#cb-ai-wrap').hidden = false; });
  $('#cb-ai-btn').addEventListener('click', function(){
    var btn = this, box = $('#cb-ai'), f = $('#cf');
    var txt = ($('#preview').innerText || '').replace(/Built with the free Case Builder.*$/m, '').trim();
    if (!f.elements.title.value.trim() && !f.elements.result.value.trim()) { box.hidden = false; box.innerHTML = '<p class="wait">Fill in at least the title and the result first.</p>'; return; }
    if (!w) w = AR.widget($('#ts-cbai'));
    btn.disabled = true; box.hidden = false; box.innerHTML = '<p class="wait">Polishing your case. This takes about 10 to 30 seconds.</p>';
    t('relay_ai', { tool: 'case', lang: f.elements.lang.value });
    AR.rewrite({ tool: 'case', lang: f.elements.lang.value, text: txt }, w).then(function(r){
      btn.disabled = false;
      box.innerHTML = r && r.ok ? AR.renderAi(r.text) : '<p class="wait">' + (r && r.paused ? 'The AI helper is resting for today. Use "Copy AI polish prompt" with any AI assistant instead.' : (r && r.needTurnstile ? 'The quick human check did not finish. Wait a few seconds and press the button again.' : 'That did not work. Please try again in a minute.')) + '</p>';
    });
  });
})();

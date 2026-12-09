/* CV Shaper: six checks + a ready AI prompt. Runs only in the browser; nothing is sent anywhere. */
(function(){
  var AR = window.AR || {}; var t = AR.t || function(){};
  var $ = function(s){ return document.querySelector(s); };
  var f = $('#cvf');

  var STOP = ('a an and are as at be been but by can for from has have in is it its of on or our the their this to was we were will with you your who what when where which while within without should must may also about into more other than then them they those these such any all each per via etc able ability work working years year experience strong good excellent knowledge skills skill including include required requirements preferred candidate candidates role position job company team teams new well using use based plus least minimum responsibilities responsible apply application please equivalent related relevant within across ensure provide support level').split(' ');
  var STOPS = {}; STOP.forEach(function(w){ STOPS[w] = 1; });
  var PHRASES = ['digital marketing','social media','content writing','google analytics','google ads','facebook ads','meta ads','power bi','ms excel','microsoft excel','data analysis','project management','customer service','market research','brand management','key account','b2b sales','email marketing','public health','data entry','financial analysis','supply chain','graphic design','ui ux','machine learning','report writing','team management','event management','business development','lead generation','search engine optimization'];
  var WEAK = /^(responsible for|worked on|working on|helped|helping|assisted|assisting|duties (include|included)|involved in|handled|tasked with|in charge of|participated in|i was|i am|my role)/i;
  var PERSONAL = [
    ['NID or ID number', /\b(nid|national id|passport no|birth certificate)\b|জাতীয় পরিচয়/i],
    ['date of birth', /\b(date of birth|d\.?o\.?b\.?|birth date)\b|জন্ম তারিখ/i],
    ['religion', /\breligion\b|ধর্ম/i],
    ['marital status', /\bmarital status\b|বৈবাহিক/i],
    ["father's or mother's name", /\b(father'?s name|mother'?s name)\b|পিতার নাম|মাতার নাম/i],
    ['blood group', /\bblood group\b|রক্তের গ্রুপ/i],
    ['height or weight', /\b(height|weight)\s*[:\-]/i],
    ['nationality', /\bnationality\b|জাতীয়তা/i]
  ];

  function words(s){ return (s.toLowerCase().match(/[a-z][a-z+#.\-]{1,}/g) || []).map(function(w){ return w.replace(/[.\-]+$/,''); }); }
  function keyTerms(job){
    var low = ' ' + job.toLowerCase().replace(/\s+/g,' ') + ' ';
    var found = PHRASES.filter(function(p){ return low.indexOf(' ' + p) > -1; });
    var cnt = {};
    words(job).forEach(function(w){ if (w.length < 3 || STOPS[w]) return; cnt[w] = (cnt[w] || 0) + 1; });
    var singles = Object.keys(cnt).filter(function(w){ return cnt[w] >= 2 || /^(sql|seo|sem|crm|erp|excel|python|canva|figma|tableau|spss|kpi|sales|marketing|communication|presentation|negotiation|leadership|analytics|research|english|bangla)$/.test(w); })
      .sort(function(a,b){ return cnt[b] - cnt[a]; });
    var out = found.slice();
    singles.forEach(function(w){ if (out.length < 14 && !found.some(function(p){ return p.indexOf(w) > -1; })) out.push(w); });
    return out.slice(0, 14);
  }
  function bulletLines(cv){
    return cv.split(/\n+/).map(function(l){ return l.trim(); }).filter(function(l){
      var w = l.split(/\s+/).length;
      return /^[\-•*●▪◦·\u2013]\s*/.test(l) || (w >= 6 && !/[:：]$/.test(l));
    }).map(function(l){ return l.replace(/^[\-•*●▪◦·\u2013\d.)\s]+/, ''); });
  }

  function check(d){
    var cv = d.cv, job = d.job, res = [];
    var bl = bulletLines(cv);
    // 1 numbers
    var withNum = bl.filter(function(l){ return /[0-9০-৯]/.test(l) || /\b(percent|double|triple|half)\b/i.test(l); }).length;
    var share = bl.length ? withNum / bl.length : 0;
    res.push({ s: share >= .5 ? 'ok' : share >= .25 ? 'warn' : 'bad', k: 'numbers', h: 'Numbers in your bullets',
      p: withNum + ' of ' + bl.length + ' lines show a number. Aim for at least half: how many, how much, how fast, from what to what.' });
    // 2 weak openers
    var weak = bl.filter(function(l){ return WEAK.test(l); });
    res.push({ s: weak.length === 0 ? 'ok' : weak.length <= 2 ? 'warn' : 'bad', k: 'verbs', h: 'Strong opening verbs',
      p: weak.length ? weak.length + ' lines start with phrases like "Responsible for" or "Helped". Start with what you did: Planned, Built, Sold, Cut, Trained, Analysed, Led.' : 'Your lines start with action, not duties. Good.',
      chips: weak.slice(0, 4).map(function(l){ return { t: l.split(/\s+/).slice(0, 5).join(' ') + '…', c: 'miss' }; }) });
    // 3 job match
    var terms = job ? keyTerms(job) : [];
    var lowcv = ' ' + cv.toLowerCase() + ' ';
    var hit = terms.filter(function(k){ return lowcv.indexOf(k) > -1; }), miss = terms.filter(function(k){ return lowcv.indexOf(k) === -1; });
    var m = terms.length ? hit.length / terms.length : 0;
    res.push({ s: !terms.length ? 'warn' : m >= .6 ? 'ok' : m >= .35 ? 'warn' : 'bad', k: 'match', h: 'Match with the job post',
      p: terms.length ? 'Your CV uses ' + hit.length + ' of the ' + terms.length + ' words this post repeats most. Where you truly have a skill, use the employer\'s own words for it.' : 'Paste the job post to see which of its words your CV uses.',
      chips: hit.map(function(k){ return { t: k, c: 'hit' }; }).concat(miss.map(function(k){ return { t: k, c: 'miss' }; })) });
    // 4 personal details
    var pers = PERSONAL.filter(function(x){ return x[1].test(cv); }).map(function(x){ return x[0]; });
    res.push({ s: pers.length ? 'warn' : 'ok', k: 'personal', h: 'Personal details', p: pers.length ? 'Found: ' + pers.join(', ') + '. Most private-sector employers do not need these, and they take space that your results could use. Keep them only if the employer asks.' : 'No unneeded personal details found. Good.' });
    // 5 length
    var wc = cv.split(/\s+/).filter(Boolean).length;
    var max = d.level === 'fresh' ? 600 : 950, min = 150;
    res.push({ s: wc >= min && wc <= max ? 'ok' : wc > max * 1.3 || wc < 80 ? 'bad' : 'warn', k: 'length', h: 'Length',
      p: wc + ' words. ' + (d.level === 'fresh' ? 'For a student or fresh graduate, one page (about 450 to 600 words) is enough.' : 'Two pages at most (about 950 words); recruiters skim the first half page.') });
    // 6 contact and links
    var em = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(cv), li = /linkedin\.com\//i.test(cv);
    res.push({ s: em && li ? 'ok' : em ? 'warn' : 'bad', k: 'contact', h: 'Contact and LinkedIn',
      p: (em ? 'Email found. ' : 'No email found: add one at the top. ') + (li ? 'LinkedIn link found.' : 'Add your LinkedIn link, and make sure the profile says the same things as the CV.') });
    res.meta = { bullets: bl.length, withNum: withNum, weak: weak.length, matched: hit, missing: miss, personal: pers, words: wc };
    return res;
  }

  function prompt(d){
    var lvl = { fresh: 'student or fresh graduate', early: '1 to 3 years of experience', mid: 'more than 3 years of experience' }[d.level];
    if (d.lang === 'bn') {
      return 'আমি একটা নির্দিষ্ট চাকরির জন্য আমার সিভি ভালো করতে চাই। সৎ থাকো, কোনো কিছু বানিয়ে লিখবে না।\n\n'
        + 'যে পদের জন্য: ' + (d.role || '(উল্লেখ নেই)') + '\nআমার অভিজ্ঞতা: ' + lvl + '\n\nচাকরির বিজ্ঞাপন:\n"""\n' + d.job + '\n"""\n\nআমার সিভি:\n"""\n' + d.cv + '\n"""\n\n'
        + 'দয়া করে:\n1. বিজ্ঞাপন থেকে উদ্ধৃতি দিয়ে বলো, এই নিয়োগকর্তা সবচেয়ে বেশি কোন ৫টা দক্ষতা বা যোগ্যতা চান।\n'
        + '2. আমার অভিজ্ঞতার বুলেট পয়েন্টগুলো নতুন করে লেখো এই ধাঁচে: কাজের ক্রিয়া + কী করেছি + ফলাফল। প্রতিটা তথ্য আমার সিভির মতোই সত্য রাখবে। যেখানে সংখ্যা দিলে ভালো হয় কিন্তু আমি দিইনি, সেখানে [সংখ্যা যোগ করো] লিখবে; কখনো সংখ্যা আন্দাজ করবে না।\n'
        + '3. এই পদের জন্য সিভির শুরুতে দুই লাইনের একটা সারাংশ লিখে দাও।\n'
        + '4. বিজ্ঞাপনের কোন যোগ্যতাগুলো আমার সিভিতে এখনো দেখা যাচ্ছে না বলো, আর প্রতিটা দেখানোর একটা উপায় দাও (একটা প্রজেক্ট, কোর্স বা কেস স্টাডি)।\n'
        + '5. কী বাদ দেওয়া উচিত তা বলো (যেমন ধর্ম, বৈবাহিক অবস্থা বা এনআইডি নম্বরের মতো ব্যক্তিগত তথ্য, যদি না নিয়োগকর্তা চান)।\n\n'
        + 'উত্তর বাংলায় দাও, সংক্ষেপে আর কাজের ভাষায়। সিভির বুলেটগুলো ইংরেজিতে রাখবে, যদি না আমি বাংলা সিভি চাই।';
    }
    return 'I want to improve my CV for one specific job. Be honest and do not invent anything.\n\n'
      + 'Target role: ' + (d.role || '(not given)') + '\nMy level: ' + lvl + '\n\nJob post:\n"""\n' + d.job + '\n"""\n\nMy CV:\n"""\n' + d.cv + '\n"""\n\n'
      + 'Please:\n1. List the 5 skills or requirements this employer cares about most, quoting the job post.\n'
      + '2. Rewrite my experience bullet points with this pattern: action verb + what I did + result. Keep every fact true to my CV. Where a number would help but I did not give one, write [add number] so I can fill it in; never guess a number.\n'
      + '3. Suggest a 2-line summary for the top of my CV, aimed at this role.\n'
      + '4. Tell me which requirements from the job post my CV does not show yet, and one way I could show each (a project, a course or a case study).\n'
      + '5. Point out anything I should remove (personal details like religion, marital status or NID number, unless the employer asks for them).\n\n'
      + 'Keep the answer short and practical.';
  }

  var EX = {
    role: 'Marketing Executive', level: 'fresh', lang: 'en',
    job: 'Marketing Executive (Dhaka). Responsibilities: plan and run social media campaigns on Facebook and Instagram; create content calendars; track campaign results with Meta Ads Manager and Google Analytics; support events and brand activations; prepare weekly reports for the marketing manager. Requirements: BBA in Marketing; 0 to 2 years of experience; strong communication in Bangla and English; working knowledge of Canva and MS Excel; experience with social media campaigns is a plus.',
    cv: 'Example Name\nexample@email.com | Dhaka\n\nEducation\nBBA in Marketing, 2026\n\nExperience\n- Responsible for social media of the university marketing club\n- Helped organise the club career fair\n- Designed posters in Canva for 6 club events\n- Worked on a class project about a local bakery brand\n\nPersonal details\nDate of birth: 01/01/2003\nReligion: Islam\nMarital status: Single'
  };

  function run(d){
    if (!d.cv) { $('#cv-empty').textContent = 'Paste your CV first.'; return; }
    var res = check(d), ok = res.filter(function(r){ return r.s === 'ok'; }).length;
    $('#cv-score').textContent = ok;
    $('#cv-checks').innerHTML = res.map(function(r){
      var chips = r.chips && r.chips.length ? '<div class="chips">' + r.chips.map(function(c){ return '<span class="chip ' + c.c + '">' + c.t.replace(/</g,'&lt;') + '</span>'; }).join('') + '</div>' : '';
      return '<div class="ck ' + r.s + '"><i aria-hidden="true">' + (r.s === 'ok' ? '✓' : '!') + '</i><div><h4>' + r.h + ' <span class="sr">(' + (r.s === 'ok' ? 'passed' : 'needs work') + ')</span></h4><p>' + r.p + '</p>' + chips + '</div></div>';
    }).join('');
    $('#cv-empty').hidden = true; $('#cv-res').hidden = false;
    $('#cv-prompt').value = prompt(d); $('#cv-p').hidden = false;
    t('tool_use', { tool: 'cv_shaper', score: ok, level: d.level, lang: d.lang });
    if (!d.example) {
      var checks = {}; res.forEach(function(r){ checks[r.k] = r.s; });
      var m = res.meta, msg = $('#cv-saved');
      AR.saveTool('cv', { role: d.role, level: d.level, lang: d.lang, score: ok, checks: checks, matched: m.matched, missing: m.missing, words: m.words, bullets: m.bullets, withNum: m.withNum, weak: m.weak, personal: m.personal },
        { text: d.cv, job: d.job }, keep).then(function(r){
          if (!msg) return;
          msg.textContent = r && r.profile ? 'Saved to your relay profile.' : r && r.anon ? 'Anonymous copy saved. Thank you.' : r && r.keepFailed ? 'Your copy was not saved this time (the quick human check did not finish). Run the check again to retry.' : '';
          msg.hidden = !msg.textContent;
        });
    }
    if (window.innerWidth < 900) $('#cv-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function read(){ var d = {}; ['role','level','job','cv','lang'].forEach(function(k){ d[k] = (f.elements[k].value || '').trim(); }); return d; }

  var keep = AR.keepBoxes ? AR.keepBoxes('cv') : null;
  f.addEventListener('submit', function(e){ e.preventDefault(); run(read()); });
  $('#cv-ex').addEventListener('click', function(){ Object.keys(EX).forEach(function(k){ f.elements[k].value = EX[k]; }); var d = read(); d.example = true; run(d); t('tool_preset', { tool: 'cv_shaper' }); });
  $('#cv-copy').addEventListener('click', function(){
    AR.copy($('#cv-prompt').value).then(function(){ var b = $('#cv-copy'); b.textContent = 'Copied'; setTimeout(function(){ b.textContent = 'Copy prompt'; }, 1800); });
    t('tool_share', { tool: 'cv_shaper', method: 'prompt' });
  });
  document.querySelectorAll('[data-ai]').forEach(function(a){ a.addEventListener('click', function(){ t('tool_cta', { tool: 'cv_shaper', to: a.getAttribute('data-ai') }); }); });
})();

/* "Rewrite it for me" */
(function(){
  var AR = window.AR || {}; var t = AR.t || function(){};
  var $ = function(s){ return document.querySelector(s); };
  if (!AR.aiOn) return;
  var w = null, f = $('#cvf');
  AR.aiOn().then(function(on){ if (on) $('#cv-ai-wrap').hidden = false; });
  $('#cv-ai-btn').addEventListener('click', function(){
    var btn = this, box = $('#cv-ai');
    if (!w) w = AR.widget($('#ts-ai'));
    var d = { tool: 'cv', role: f.elements.role.value.trim(), level: f.elements.level.value, lang: f.elements.lang.value, text: f.elements.cv.value, job: f.elements.job.value };
    if (d.text.trim().length < 40) { box.hidden = false; box.innerHTML = '<p class="wait">Paste your CV first.</p>'; return; }
    btn.disabled = true; box.hidden = false; box.innerHTML = '<p class="wait">Writing your advice. This takes about 10 to 30 seconds.</p>';
    t('relay_ai', { tool: 'cv', lang: d.lang });
    AR.rewrite(d, w).then(function(r){
      btn.disabled = false;
      if (r && r.ok) { box.innerHTML = AR.renderAi(r.text); box.setAttribute('data-raw', r.text); $('#cv-ai-acts').hidden = false; return; }
      box.innerHTML = '<p class="wait">' + (r && r.paused ? 'The AI helper is resting for today. Use the prompt below with any AI assistant instead.' : r && r._status === 429 ? 'That is the limit for today on this device. Use the prompt below instead.' : (r && r.needTurnstile ? 'The quick human check did not finish. Wait a few seconds and press the button again.' : 'That did not work. Please try again in a minute, or use the prompt below.')) + '</p>';
    });
  });
  $('#cv-ai-copy').addEventListener('click', function(){ AR.copy($('#cv-ai').getAttribute('data-raw') || ''); this.textContent = 'Copied'; t('tool_share', { tool: 'cv_shaper', method: 'ai_copy' }); });
})();

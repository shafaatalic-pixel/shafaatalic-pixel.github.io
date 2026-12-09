/* "Why keep the fire" / Work in 2032: language switch, career-level pyramid, chart tooltips, tracking. */
(function(){
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var t = function(n, p){ try { if (window.AR && AR.t) AR.t(n, p || {}); else if (window.track) window.track(n, p || {}); } catch(e){} };
  // 9. "Why keep the fire" (WEF findings): language switch, chart tooltips, step tracking.
  var why = $('#why');
  if (why) {
    var setL = function(l, user){
      why.setAttribute('data-l', l);
      $$('.ltab', why).forEach(function(x){ var on = x.getAttribute('data-l') === l; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      if (user) { try { localStorage.setItem('ar_why_l', l); } catch(e){} t('ar_why_lang', { lang: l }); }
    };
    var pref = null; try { pref = localStorage.getItem('ar_why_l'); } catch(e){}
    setL(pref || (/^bn/i.test(navigator.language || '') ? 'bn' : 'en'), false);
    $$('.ltab', why).forEach(function(b){ b.addEventListener('click', function(){ setL(b.getAttribute('data-l'), true); }); });
    var tip = $('#wtip');
    var show = function(row, x, y){
      tip.textContent = row.getAttribute('data-tip-' + why.getAttribute('data-l')) || ''; tip.hidden = false;
      var w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x + 14)) + 'px';
      tip.style.top = Math.max(8, y - h - 12) + 'px';
    };
    $$('.wrow, .pseg', why).forEach(function(r){
      r.addEventListener('pointermove', function(e){ show(r, e.clientX, e.clientY); });
      r.addEventListener('pointerleave', function(){ tip.hidden = true; });
      r.addEventListener('focus', function(){ var b = r.getBoundingClientRect(); show(r, b.left + b.width / 2, b.top); });
      r.addEventListener('blur', function(){ tip.hidden = true; });
    });
    if (tip) window.addEventListener('scroll', function(){ tip.hidden = true; }, { passive: true });
    var hasTiers = !!$('.wpanel', why);
    var setT = function(k, user){ if (!hasTiers) return;
      why.setAttribute('data-tier', k);
      $$('button.wlvl', why).forEach(function(x){ x.setAttribute('aria-selected', x.getAttribute('data-tier') === k ? 'true' : 'false'); });
      if (user) { try { localStorage.setItem('ar_why_tier', k); } catch(e){} t('ar_why_tier', { tier: k }); }
    };
    var tpref = (location.hash.match(/^#why-(top|mid|entry)$/) || [])[1]; if (!tpref) { try { tpref = localStorage.getItem('ar_why_tier'); } catch(e){} }
    setT(/^(top|mid|entry)$/.test(tpref || '') ? tpref : 'entry', false);
    $$('button.wlvl', why).forEach(function(b){ b.addEventListener('click', function(){
      setT(b.getAttribute('data-tier'), true);
      var p = $('#why-' + b.getAttribute('data-tier')); var r = p.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.75) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }); });
    $$('[data-wstep]', why).forEach(function(b){ b.addEventListener('click', function(){ t('ar_why_step', { step: b.getAttribute('data-wstep') }); }); });
    var wt = $('.wtable', why); if (wt) wt.addEventListener('toggle', function(){ if (wt.open) t('ar_why_table', {}); });
    if ('IntersectionObserver' in window) {
      var seen = false, io = new IntersectionObserver(function(es){ if (!seen && es[0].isIntersecting) { seen = true; t('ar_why_view', { lang: why.getAttribute('data-l') }); io.disconnect(); } }, { threshold: .3 });
      io.observe(why);
    }
  }
    if (why) $$('a.wlvl', why).forEach(function(a){ a.addEventListener('click', function(){ t('ar_why_level_link', { tier: a.getAttribute('data-wlink') }); }); });
})();

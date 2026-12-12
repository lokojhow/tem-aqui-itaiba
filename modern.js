/* TEM AQUI ITAÍBA — animações do visual moderno.
   Só mexe na aparência: seções e cartões surgem suavemente ao rolar,
   e os botões ganham um efeito de "onda" ao tocar. */
(function () {
  'use strict';
  // Keep in-page navigation clear of the actual sticky header, including landscape/PWA.
  function syncHeaderOffset(){
    var header=document.querySelector('#app .header');
    if(header)document.documentElement.style.setProperty('--tq-header-offset',(Math.ceil(header.getBoundingClientRect().height)+8)+'px');
  }
  function watchHeader(){
    syncHeaderOffset();
    var header=document.querySelector('#app .header');
    if(header&&'ResizeObserver' in window)new ResizeObserver(syncHeaderOffset).observe(header);
    window.addEventListener('resize',syncHeaderOffset,{passive:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchHeader,{once:true});
  else watchHeader();
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  var SECTION_SEL = '#app main .section, #app .modern-shortcuts, #app .home-flash-promotion, #app .food-fixed-offer';
  var ITEM_SEL = '#app .product-card, #shopGrid .partner-vitrine, #app .popular-row, #app .post, #app .listing, #app .cart-store';

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('m-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });

  function tag(el, cls, delay) {
    if (el.dataset.mReveal) return;
    el.dataset.mReveal = '1';
    el.classList.add(cls);
    if (delay) el.style.transitionDelay = delay + 'ms';
    io.observe(el);
    // Garantia: nada fica invisível se o observador falhar
    setTimeout(function () { el.classList.add('m-in'); }, 2500);
  }

  function scan(root) {
    (root || document).querySelectorAll(SECTION_SEL).forEach(function (el) { tag(el, 'm-reveal'); });
    var groups = new Map();
    (root || document).querySelectorAll(ITEM_SEL).forEach(function (el) {
      var p = el.parentElement;
      var i = groups.get(p) || 0;
      groups.set(p, i + 1);
      tag(el, 'm-reveal-item', Math.min(i, 8) * 60);
    });
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; scan(); });
  }

  function start() {
    scan();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }

  // Efeito "onda" nos botões principais
  document.addEventListener('pointerdown', function (ev) {
    var b = ev.target.closest && ev.target.closest('.btn-primary, .btn-blue, .btn-wa, .add-cart, .tq-btn-primary, .access-action, .modern-home-search > button:not(.voice-search-button)');
    if (!b) return;
    var r = b.getBoundingClientRect();
    var s = Math.max(r.width, r.height);
    var dot = document.createElement('span');
    dot.className = 'm-ripple';
    dot.style.width = dot.style.height = s + 'px';
    dot.style.left = (ev.clientX - r.left - s / 2) + 'px';
    dot.style.top = (ev.clientY - r.top - s / 2) + 'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden';
    b.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 650);
  }, { passive: true });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

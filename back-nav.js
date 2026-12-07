/* Tem Aqui — botão "voltar" do celular.
   O app troca de tela sem mudar de endereço, então o Android não tinha
   para onde voltar e fechava o aplicativo. Aqui cada tela e a loja do
   parceiro entram no histórico. O voltar agora:
   1) fecha a loja do parceiro, se estiver aberta;
   2) senão, fecha a janela (modal) aberta;
   3) senão, volta para a tela anterior;
   4) no Início, sem nada antes, sai do app (comportamento normal). */
(function () {
  'use strict';
  if (!window.history || !history.pushState || typeof window.navigate !== 'function') return;

  var originalNavigate = window.navigate;
  var restoring = false;

  function current() { return (typeof currentView !== 'undefined' && currentView) || 'home'; }

  history.replaceState({ tqView: current() }, '');

  window.navigate = function (view) {
    var before = current();
    var result = originalNavigate.apply(this, arguments);
    var after = current();
    if (!restoring && after !== before) history.pushState({ tqView: after }, '');
    return result;
  };

  if (typeof window.visitPartnerStore === 'function') {
    var originalVisit = window.visitPartnerStore;
    window.visitPartnerStore = async function () {
      var result = await originalVisit.apply(this, arguments);
      if (document.getElementById('partnerStoreOverlay')) history.pushState({ tqView: current(), tqOverlay: 'partner' }, '');
      return result;
    };
  }

  // O "← Voltar" da loja usa o mesmo caminho do voltar do celular.
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('#partnerStoreOverlay > .btn:first-child');
    if (!btn) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (history.state && history.state.tqOverlay === 'partner') history.back();
    else document.getElementById('partnerStoreOverlay')?.remove();
  }, true);

  function closeTopLayer() {
    var overlay = document.getElementById('partnerStoreOverlay');
    if (overlay) { overlay.remove(); return true; }
    var dialogs = document.querySelectorAll('dialog[open]');
    if (dialogs.length) { dialogs[dialogs.length - 1].close(); return true; }
    var modals = document.querySelectorAll('.modal-backdrop.open, .media-viewer-backdrop.open');
    if (modals.length) {
      var m = modals[modals.length - 1];
      m.classList.remove('open');
      if (m.id === 'mediaViewerModal') { var c = document.getElementById('mediaViewerContent'); if (c) c.innerHTML = ''; }
      return true;
    }
    var rail = document.getElementById('homeCategoryRail');
    if (rail && rail.classList.contains('open') && typeof closeHomeCategoryRail === 'function') { closeHomeCategoryRail(); return true; }
    return false;
  }

  window.addEventListener('popstate', function (e) {
    var st = e.state || {};
    var hadPartner = !!document.getElementById('partnerStoreOverlay');
    if (closeTopLayer()) {
      // A loja tinha a própria entrada no histórico; janelas não tinham,
      // então devolvemos a entrada que o voltar consumiu.
      if (!hadPartner) history.pushState({ tqView: current() }, '');
      return;
    }
    var target = st.tqView || 'home';
    if (target !== current()) {
      restoring = true;
      try { originalNavigate(target); } finally { restoring = false; }
    }
  });
})();

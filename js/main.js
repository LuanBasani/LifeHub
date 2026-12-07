// Life Hub: menu, busca de resíduos e filtro de pontos de coleta
(function () {
  var D = window.LIFEHUB;

  // menu mobile
  var btn = document.getElementById('menuBtn'), nav = document.getElementById('nav');
  if (btn) btn.addEventListener('click', function () {
    var on = nav.classList.toggle('on');
    btn.setAttribute('aria-expanded', on);
  });

  function norm(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function binIcon(cor) {
    return '<svg class="bin" width="44" height="44" viewBox="0 0 64 64" aria-hidden="true">' +
      '<rect x="12" y="18" width="40" height="40" rx="5" fill="' + cor + '"/>' +
      '<rect x="8" y="12" width="48" height="8" rx="3" fill="' + cor + '" opacity=".78"/>' +
      '<rect x="26" y="7" width="12" height="6" rx="2" fill="' + cor + '" opacity=".78"/>' +
      '<path d="M24 30h16M24 38h16M24 46h16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>';
  }

  // busca de resíduos (página inicial)
  var form = document.getElementById('buscaForm');
  if (form && D) {
    var input = document.getElementById('busca'), out = document.getElementById('resultado');

    function buscar(q) {
      var t = norm(q);
      if (!t) { out.innerHTML = ''; return; }
      var palavras = t.split(/\s+/);
      var achados = D.itens.filter(function (i) {
        return i.k.indexOf(t) !== -1 || palavras.every(function (p) { return i.k.indexOf(p) !== -1; });
      }).slice(0, 5);
      if (!achados.length) {
        out.innerHTML = '<div class="vazio">Não encontramos “' + esc(q) + '”. Tente outro nome ou veja todas as <a href="categorias.html"><b>categorias</b></a>.</div>';
        return;
      }
      out.innerHTML = achados.map(function (i) {
        var c = D.categorias[i.cat];
        return '<div class="res" style="--cat:' + c.cor + '">' + binIcon(c.cor) +
          '<div><b>' + esc(i.nome.charAt(0).toUpperCase() + i.nome.slice(1)) + '</b>' +
          '<span>Vai em: <em>' + c.nome + '</em>' + (i.nota ? ' · ' + esc(i.nota) : '') + '</span></div>' +
          '<a href="categorias/' + i.cat + '.html">Ver guia →</a></div>';
      }).join('');
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); buscar(input.value); });
    input.addEventListener('input', function () { buscar(input.value); });
    document.querySelectorAll('.chip[data-q]').forEach(function (c) {
      c.addEventListener('click', function () { input.value = c.dataset.q; buscar(c.dataset.q); input.focus(); });
    });
  }

  // pontos de coleta: filtro + busca no mapa
  var locais = document.querySelectorAll('.local');
  if (locais.length) {
    var cidadeInput = document.getElementById('cidade'), msg = document.getElementById('cidadeMsg');
    var cidade = '';
    try { cidade = localStorage.getItem('lifehub-cidade') || ''; } catch (e) {}
    if (cidade) cidadeInput.value = cidade;

    function atualizarLinks() {
      locais.forEach(function (l) {
        var a = l.querySelector('[data-busca]');
        var q = a.dataset.busca + (cidade ? ' em ' + cidade : '');
        a.href = 'https://www.google.com/maps/search/' + encodeURIComponent(q);
      });
    }
    document.getElementById('cidadeForm').addEventListener('submit', function (e) {
      e.preventDefault();
      cidade = cidadeInput.value.trim();
      try { localStorage.setItem('lifehub-cidade', cidade); } catch (err) {}
      atualizarLinks();
      msg.textContent = cidade ? 'Cidade salva: ' + cidade + '. Os botões “Buscar no mapa” já usam essa cidade.' : 'Cidade removida.';
    });

    function filtrar(f) {
      document.querySelectorAll('#filtros .chip').forEach(function (c) { c.classList.toggle('on', c.dataset.f === f); });
      locais.forEach(function (l) { l.hidden = !(f === 'todos' || l.dataset.slug === f); });
    }
    document.querySelectorAll('#filtros .chip').forEach(function (c) {
      c.addEventListener('click', function () { filtrar(c.dataset.f); });
    });
    var m = new URLSearchParams(location.search).get('material');
    if (m && document.querySelector('.local[data-slug="' + m + '"]')) filtrar(m);
    atualizarLinks();
  }
})();

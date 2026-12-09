/* =========================================================
   can2027.info — script commun à toutes les pages
   Gère : Google Analytics (via GTM), liens affiliés,
   bannières 1xBet, copie du code promo, WhatsApp,
   suivi des clics et compte à rebours.
   👉 Pour changer un lien ou le code : modifie CONFIG ci-dessous.
   ========================================================= */
(function () {
  var CONFIG = {
    gtm: 'GTM-PDXKSCQW',
    code: 'FAPRONO',
    whatsapp: 'https://whatsapp.com/channel/0029Vb8ndj9GufIrQJ6QW42e',
    bookmakers: {
      '1xbet':  { nom: '1xBet',  url: 'https://reffpa.com/L?tag=d_6474886m_97c_&site=6474886&ad=97', bonus: "jusqu'à 130 000 FCFA" },
      'melbet': { nom: 'Melbet', url: 'https://refpa3665.com/L?tag=d_6453433m_59775c_&site=6453433&ad=59775', bonus: "jusqu'à 130 000 FCFA" },
      '1win':   { nom: '1Win',   url: 'https://lkdd.cc/543b26', bonus: "jusqu'à 100 $" }
    },
    // Coup d'envoi : 19 juin 2027 (heure d'Afrique de l'Est, UTC+3)
    coupEnvoi: '2027-06-19T19:00:00+03:00'
  };

  /* ---------- 1. Google Tag Manager / Analytics ---------- */
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  var g = document.createElement('script');
  g.async = true;
  g.src = 'https://www.googletagmanager.com/gtm.js?id=' + CONFIG.gtm;
  document.head.appendChild(g);

  var PAGE = document.body.getAttribute('data-page') || location.pathname;

  function suivre(evenement, bookmaker, emplacement) {
    window.dataLayer.push({
      event: evenement,
      Bookmaker: bookmaker || '',
      Emplacement: emplacement || '',
      Page: PAGE
    });
  }

  /* ---------- 2. Liens affiliés : <a data-bk="1xbet" data-pos="hero"> ---------- */
  function preparerLien(a) {
    var bk = CONFIG.bookmakers[a.getAttribute('data-bk')];
    if (!bk) return;
    a.href = bk.url;
    a.target = '_blank';
    a.rel = 'sponsored nofollow noopener';
    a.addEventListener('click', function () {
      suivre('clic_affilie', bk.nom, a.getAttribute('data-pos') || 'inconnu');
    });
  }

  /* ---------- 3. Bannières 1xBet : <div data-banner="728x90" data-pos="haut"> ---------- */
  // Images officielles 1xBet (fichiers à la racine du site)
  var IMAGES = {
    '728x90':  { src: '1xbet-750x100.gif', w: 750, h: 100 },
    '300x250': { src: '1xbet-300x250.gif', w: 300, h: 250 },
    '300x50':  { src: '1xbet-300x50.gif',  w: 300, h: 50 }
  };
  function banniere(format, pos) {
    var img = IMAGES[format] || IMAGES['300x250'];
    var a = document.createElement('a');
    a.className = 'ban-img';
    a.setAttribute('data-bk', '1xbet');
    a.setAttribute('data-pos', 'banniere-' + format + '-' + pos);
    a.innerHTML = '<img src="' + img.src + '" width="' + img.w + '" height="' + img.h +
      '" alt="Bonus 1xBet avec le code ' + CONFIG.code + '" loading="lazy">';
    preparerLien(a);
    return a;
  }

  document.querySelectorAll('[data-banner]').forEach(function (box) {
    box.appendChild(banniere(box.getAttribute('data-banner'), box.getAttribute('data-pos') || 'page'));
  });

  // Bannière 300x50 collée en bas sur mobile
  var collee = document.createElement('div');
  collee.className = 'sticky-ad';
  collee.appendChild(banniere('300x50', 'bas-mobile'));
  var x = document.createElement('button');
  x.className = 'x'; x.type = 'button'; x.textContent = '×';
  x.setAttribute('aria-label', 'Fermer la bannière');
  x.addEventListener('click', function () { collee.remove(); document.body.style.paddingBottom = '0'; });
  collee.appendChild(x);
  document.body.appendChild(collee);

  document.querySelectorAll('a[data-bk]').forEach(function (a) {
    if (!a.closest('.ad') && !a.closest('.sticky-ad')) preparerLien(a);
  });

  /* ---------- 4. Copier le code promo : <button data-copy="hero"> ---------- */
  var toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  function message(t) {
    toast.textContent = t; toast.classList.add('on');
    setTimeout(function () { toast.classList.remove('on'); }, 2200);
  }
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var ok = function () { message('Code ' + CONFIG.code + ' copié ✓'); };
      try {
        navigator.clipboard.writeText(CONFIG.code).then(ok, function () { message('Code : ' + CONFIG.code); });
      } catch (e) { message('Code : ' + CONFIG.code); }
      suivre('copie_code', 'Tous', b.getAttribute('data-copy'));
    });
  });

  /* ---------- 5. WhatsApp : <a data-wa="footer"> ---------- */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = CONFIG.whatsapp; a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function () { suivre('clic_whatsapp', 'WhatsApp', a.getAttribute('data-wa')); });
  });

  /* ---------- 6. Compte à rebours : éléments #cd-j #cd-h #cd-m #cd-s ---------- */
  var cj = document.getElementById('cd-j');
  if (cj) {
    var fin = new Date(CONFIG.coupEnvoi).getTime();
    var ch = document.getElementById('cd-h'), cm = document.getElementById('cd-m'), cs = document.getElementById('cd-s');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var tic = function () {
      var r = Math.max(0, fin - Date.now());
      cj.textContent = Math.floor(r / 864e5);
      ch.textContent = pad(Math.floor(r / 36e5) % 24);
      cm.textContent = pad(Math.floor(r / 6e4) % 60);
      cs.textContent = pad(Math.floor(r / 1e3) % 60);
    };
    tic(); setInterval(tic, 1000);
  }

  /* ---------- 7. Année du pied de page ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

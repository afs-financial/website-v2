/* AFS Commercial Systems, site behaviour. No dependencies, no build step. */
(function () {
  'use strict';

  /* ==========================================================================
     BOOKING LINK

     Paste Andrew's Google Calendar appointment schedule link between the
     quotes below. Every "Book a Demo" button on the site then points at it
     and opens it in a new tab.

     To create the link: Google Calendar, Create, Appointment schedule.
     Set the days and hours there, connect it to his calendar so it checks
     for conflicts, then use Open booking page and copy the URL.

     Leave it empty and every button falls back to the mailto link already
     written into the HTML, so the site always works.

     Example:
     var BOOKING_URL = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ...';
     ========================================================================== */
  var BOOKING_URL = 'https://calendar.app.google/mWvefSubw2LFCc177';

  /* ==========================================================================
     ANNOUNCEMENT BAR

     The black bar above the navigation on every page. One message shows at a
     time; every few seconds it rolls down and the next rolls in from the top.

     Each message is one line of HTML between quotes:
       <em>words</em>        shows those words in the accent colour
       <a href="pricing/">   links to another page (paths are from the site
                             root, so they work from every page)

     Keep each message short enough to fit one line on a phone.
     ========================================================================== */
  var BAR_MESSAGES = [
    'Every project, balanced daily <a href="auto-balance/">Auto-balance</a>',
    'Four Australian builders are piloting AFS',
    'Founding Partners reserve your preferential pricing <a href="pricing/">Founding Partners</a>'
  ];
  var BAR_SECONDS = 5;

  /* ==========================================================================
     NAVIGATION AND FOOTER

     The header and footer are written here once and placed on every page, so
     a change made here appears site-wide. Each page sets two attributes on its
     <html> tag: data-root (the path back to the site root, "" on the home page
     and "../" one folder down) and data-page (which nav item is current).

     A nav item with a "menu" opens a mega menu: groups of links, each with a
     one-line description and an optional status ('live' or 'dev'), plus a
     feature panel with a screenshot. Paths are from the site root.
     ========================================================================== */
  var NAV_ITEMS = [
    {
      key: 'platform', label: 'Platform', href: 'afs-core/',
      keys: ['platform', 'products', 'auto-balance', 'afs-core', 'project-administration'],
      menu: {
        spotlight: {
          label: 'Auto-balance', icon: 'balance', href: 'auto-balance/',
          cta: 'See how it works'
        },
        groups: [
          {
            title: 'AFS Core', href: 'afs-core/',
            items: [
              { label: 'Organisational Architecture', icon: 'org', href: 'afs-core/#organisational-architecture' },
              { label: 'Entity Management', icon: 'entity', href: 'afs-core/#entity-management' },
              { label: 'Bespoke Reporting', icon: 'custom', href: 'afs-core/#bespoke-reporting' },
              { label: 'Aggregated Reporting', icon: 'aggregate', href: 'afs-core/#aggregated-reporting' }
            ]
          },
          {
            title: 'Project Administration', href: 'project-administration/',
            items: [
              { label: 'Project Cost Control', icon: 'clipboard', href: 'project-administration/#project-cost-control' },
              { label: 'Revenue Management', icon: 'revenue', href: 'project-administration/#revenue' },
              { label: 'Commitments &amp; Forecasting', icon: 'costs', href: 'project-administration/#costs' },
              { label: 'Reporting', icon: 'chart', href: 'project-administration/#reporting' }
            ]
          }
        ]
      }
    },
    { key: 'consulting', label: 'Consulting', href: 'consulting/' },
    { key: 'resources', label: 'Resources', href: 'resources/' },
    { key: 'pricing',   label: 'Pricing',   href: 'pricing/' },
    { key: 'about',     label: 'About',     href: 'about/' }
  ];
  var MAILTO = 'mailto:support@afscommercial.com.au?subject=Book%20a%20Demo&amp;body=Name%3A%0D%0ACompany%3A%0D%0ARole%3A%0D%0APhone%3A%0D%0APreferred%20time%3A%0D%0A';

  var ROOT = document.documentElement.getAttribute('data-root') || '';
  var PAGE = document.documentElement.getAttribute('data-page') || 'home';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var isRelative = function (href) { return !/^(https?:|mailto:|tel:|#|\/)/.test(href); };
  var home = ROOT || './';

  var STATUS = { live: 'Live', dev: 'In development' };

  /* Line icons for menu tiles (24 x 24, drawn with the current text colour). */
  var ICONS = {
    balance:   'M12 3v18M7 21h10M5 7h14M12 5V3M2 14l3-7 3 7a3 3 0 0 1-6 0zM16 14l3-7 3 7a3 3 0 0 1-6 0z',
    org:       'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
    entity:    'M4 21V6l8-3 8 3v15M2 21h20M10 21v-4h4v4M8 9h2M14 9h2M8 13h2M14 13h2',
    aggregate: 'M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5',
    clipboard: 'M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M8 11h8M8 15h5',
    revenue:   'M3 17l6-6 4 4 8-8M15 7h6v6',
    costs:     'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4',
    chart:     'M4 20V11M10 20V4M16 20v-7M21 20H3',
    custom:    'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4'
  };
  var icon = function (key) {
    return ICONS[key] ? '<span class="mega__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + ICONS[key] + '"/></svg></span>' : '';
  };
  var CHEVRON = '<svg class="nav__chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var megaMenu = function (item) {
    var m = item.menu;
    var groups = m.groups.map(function (g) {
      var links = g.items.map(function (it) {
        var pill = it.status ? ' <span class="pill pill--' + it.status + '">' + STATUS[it.status] + '</span>' : '';
        return '<li><a class="mega__link" href="' + ROOT + it.href + '">' + icon(it.icon) +
          '<span class="mega__text"><span class="mega__title">' + it.label + pill + '</span>' +
          (it.desc ? '<span class="mega__desc">' + it.desc + '</span>' : '') + '</span></a></li>';
      }).join('');
      var head = g.href
        ? '<a class="mega__h" href="' + ROOT + g.href + '">' + g.title + '</a>'
        : '<p class="mega__h">' + g.title + '</p>';
      return '<div class="mega__group">' + head + '<ul>' + links + '</ul></div>';
    }).join('');
    var f = m.feature;
    var feature = f ? '<a class="mega__feature" href="' + ROOT + f.href + '">' +
      '<span class="mega__shot"><img src="' + ROOT + f.img + '" alt="" loading="lazy" width="3200" height="1500"></span>' +
      '<span class="mega__ftitle">' + f.title + '</span>' +
      '<span class="mega__ftext">' + f.text + '</span>' +
      '<span class="mega__fcta">' + f.cta + ' <span aria-hidden="true">&rarr;</span></span></a>' : '';
    var sp = m.spotlight;
    var spotlight = sp ? '<a class="mega__spot" href="' + ROOT + sp.href + '">' + icon(sp.icon) +
      '<span class="mega__spot-text"><span class="mega__spot-title">' + sp.label + '</span>' +
      (sp.desc ? '<span class="mega__spot-desc">' + sp.desc + '</span>' : '') + '</span>' +
      '<span class="mega__spot-cta">' + sp.cta + ' <span aria-hidden="true">&rarr;</span></span></a>' : '';
    return '<div class="mega" id="menu-' + item.key + '"><div class="mega__inner">' +
      '<div class="mega__groups" style="--cols:' + m.groups.length + '">' + spotlight + groups + '</div>' + feature + '</div></div>';
  };

  var navLinks = NAV_ITEMS.map(function (item) {
    if (item.menu) {
      var curCls = (item.keys || [item.key]).indexOf(PAGE) !== -1 ? ' is-current' : '';
      return '<div class="nav__item">' +
        '<button class="nav__trigger' + curCls + '" type="button" aria-expanded="false" aria-controls="menu-' + item.key + '">' +
        item.label + CHEVRON + '</button>' + megaMenu(item) + '</div>';
    }
    var cls = item.highlight ? ' class="nav__hl"' : '';
    var cur = item.key === PAGE ? ' aria-current="page"' : '';
    return '<a href="' + ROOT + item.href + '"' + cls + cur + '>' + item.label + '</a>';
  }).join('');

  var bookBtn = function () {
    return '<a class="btn btn--primary btn--sm" data-book href="' + MAILTO + '">Book a Demo</a>';
  };

  var headerSlot = document.querySelector('[data-site-header]');
  if (headerSlot) {
    var msgs = BAR_MESSAGES.map(function (m, i) {
      return '<p class="topbar__msg' + (i === 0 ? ' is-current' : '') + '">' + m + '</p>';
    }).join('');
    headerSlot.outerHTML =
      '<div class="topbar" role="region" aria-label="Announcements"><div class="topbar__track">' + msgs + '</div></div>' +
      '<header class="nav"><div class="nav__inner">' +
        '<div class="nav__brand">' +
          '<a class="wordmark" href="' + home + '" aria-label="AFS Commercial Systems, home">AFS<span class="dot">.</span>' +
          '<span class="wordmark-sub">Project Financial Software</span></a>' +
        '</div>' +
        '<button class="nav__toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="primary-nav"><span></span><span></span><span></span></button>' +
        '<nav class="nav__links" id="primary-nav" aria-label="Primary">' + navLinks + '<a class="nav__login" href="' + ROOT + 'login/">Log in</a>' + bookBtn() + '</nav>' +
        '<div class="nav__cta">' + bookBtn() + '</div>' +
      '</div></header>';
  }

  var footerSlot = document.querySelector('[data-site-footer]');
  if (footerSlot) {
    /* Footer links: the real pages, rather than the nav groupings */
    var FOOT_LINKS = [
      ['Auto-balance', 'auto-balance/'], ['AFS Core', 'afs-core/'], ['Project Administration', 'project-administration/'],
      ['AFS Consulting', 'consulting/'], ['Founding Partners', 'pricing/'], ['Resources', 'resources/'], ['About', 'about/']
    ];
    var footLinks = FOOT_LINKS.map(function (l) {
      return '<li><a href="' + ROOT + l[1] + '">' + l[0] + '</a></li>';
    }).join('');
    footerSlot.outerHTML =
      '<footer class="footer"><div class="shell">' +
        '<div class="footer__top">' +
          '<div class="footer__brand">' +
            '<a class="wordmark" href="' + home + '" aria-label="AFS Commercial Systems, home">AFS<span class="dot">.</span></a>' +
            '<p class="footer__tag">Project financial management and reporting for the Australian construction and property market.</p>' +
          '</div>' +
          '<div><h2 class="footer__h">Explore</h2><ul class="footer__list">' + footLinks + '</ul></div>' +
          '<div><h2 class="footer__h">Contact</h2><ul class="footer__list">' +
            '<li><a href="mailto:support@afscommercial.com.au">support@afscommercial.com.au</a></li>' +
            '<li><a data-book href="' + MAILTO + '">Book a Demo</a></li>' +
            '<li><span>Australian owned and operated</span></li>' +
          '</ul></div>' +
        '</div>' +
        '<div class="footer__bottom">' +
          '<p>&copy; <span data-year>2026</span> AFS Commercial Systems Pty Ltd &nbsp;&middot;&nbsp; ABN 69 696 632 514 &nbsp;&middot;&nbsp; <a href="' + ROOT + 'privacy/">Privacy</a></p>' +
          '<p>Australian owned. Built in Australia.</p>' +
        '</div>' +
      '</div></footer>';
  }

  /* -------------------------------------------------------- Announcement bar */
  var topbar = document.querySelector('.topbar');
  if (topbar) {
    topbar.querySelectorAll('a').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (isRelative(href)) { a.setAttribute('href', ROOT + href); }
    });

    var barMsgs = Array.prototype.slice.call(topbar.querySelectorAll('.topbar__msg'));
    var barIndex = 0;
    var barPaused = false;

    var setActive = function (el, on) {
      if (on) { el.removeAttribute('aria-hidden'); } else { el.setAttribute('aria-hidden', 'true'); }
      el.querySelectorAll('a').forEach(function (a) { a.tabIndex = on ? 0 : -1; });
    };
    barMsgs.forEach(function (el, i) { setActive(el, i === 0); });

    var roll = function () {
      if (barPaused || document.hidden) { return; }
      var current = barMsgs[barIndex];
      barIndex = (barIndex + 1) % barMsgs.length;
      var next = barMsgs[barIndex];

      /* Park the incoming line above the bar without animating it there. */
      next.classList.add('no-anim');
      next.classList.remove('is-leaving', 'is-current');
      void next.offsetHeight;
      next.classList.remove('no-anim');

      current.classList.remove('is-current');
      current.classList.add('is-leaving');
      next.classList.add('is-current');
      setActive(current, false);
      setActive(next, true);
    };

    if (barMsgs.length > 1) {
      window.setInterval(roll, BAR_SECONDS * 1000);
      topbar.addEventListener('mouseenter', function () { barPaused = true; });
      topbar.addEventListener('mouseleave', function () { barPaused = false; });
      topbar.addEventListener('focusin', function () { barPaused = true; });
      topbar.addEventListener('focusout', function () { barPaused = false; });
    }
  }

  /* --------------------------------------------------------------- Mega menus */
  var menuItems = Array.prototype.slice.call(document.querySelectorAll('.nav__item'));
  var desktop = window.matchMedia('(min-width: 1021px)');

  var setMenu = function (item, open) {
    item.classList.toggle('is-open', open);
    item.querySelector('.nav__trigger').setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  var closeMenus = function (except) {
    menuItems.forEach(function (it) { if (it !== except) { setMenu(it, false); } });
  };

  menuItems.forEach(function (item) {
    var trigger = item.querySelector('.nav__trigger');
    var timer = null;

    trigger.addEventListener('click', function () {
      var open = !item.classList.contains('is-open');
      closeMenus(item);
      setMenu(item, open);
    });

    /* On desktop, hovering opens the menu; a short delay on leaving lets the
       pointer cross the gap between the nav and the panel. */
    item.addEventListener('mouseenter', function () {
      if (!desktop.matches) { return; }
      window.clearTimeout(timer);
      closeMenus(item);
      setMenu(item, true);
    });
    item.addEventListener('mouseleave', function () {
      if (!desktop.matches) { return; }
      timer = window.setTimeout(function () { setMenu(item, false); }, 160);
    });

    item.addEventListener('focusout', function (e) {
      if (desktop.matches && !item.contains(e.relatedTarget)) { setMenu(item, false); }
    });
  });

  /* Auto-balance tile: tilts towards the pointer and lights up beneath it. */
  document.querySelectorAll('.mega__spot').forEach(function (spot) {
    if (reduced) { return; }
    spot.addEventListener('mousemove', function (e) {
      var r = spot.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      spot.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      spot.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      spot.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
      spot.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
    });
    spot.addEventListener('mouseleave', function () {
      ['--mx', '--my', '--rx', '--ry'].forEach(function (v) { spot.style.removeProperty(v); });
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    var open = menuItems.filter(function (it) { return it.classList.contains('is-open'); })[0];
    if (open) { setMenu(open, false); open.querySelector('.nav__trigger').focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.nav__item')) { closeMenus(null); }
  });

  /* ---------------------------------------------------------------- Navigation */
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');

  if (nav) {
    var onScroll = function () {
      if (topbar) { nav.style.top = Math.max(0, topbar.offsetHeight - window.scrollY) + 'px'; }
      if (window.scrollY > 24) { nav.classList.add('is-stuck'); }
      else { nav.classList.remove('is-stuck'); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.nav__links a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Highlight whichever section is currently in view. */
  var sectionLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav__links a[href^="#"]')
  );
  if (sectionLinks.length && 'IntersectionObserver' in window) {
    var targets = sectionLinks
      .map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = sectionLinks.filter(function (a) {
          return a.getAttribute('href') === '#' + entry.target.id;
        })[0];
        if (!link) { return; }
        if (entry.isIntersecting) { link.setAttribute('aria-current', 'true'); }
        else { link.removeAttribute('aria-current'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    targets.forEach(function (t) { spy.observe(t); });
  }

  /* ------------------------------------------------------------ Scroll reveals */
  var reveals = document.querySelectorAll('.reveal');

  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------- Hero screenshot slideshow */
  /* The hero screen cycles through the product screenshots. The incoming image
     fades in over the outgoing one, so the screen never dips to dark. */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.laptop__slide'));
  if (slides.length > 1 && !reduced) {
    var slideIndex = 0;
    window.setInterval(function () {
      if (document.hidden) { return; }
      var prev = slides[slideIndex];
      slideIndex = (slideIndex + 1) % slides.length;
      var next = slides[slideIndex];
      slides.forEach(function (s) { s.classList.remove('is-prev'); });
      prev.classList.remove('is-active');
      prev.classList.add('is-prev');
      next.classList.add('is-active');
      window.setTimeout(function () { prev.classList.remove('is-prev'); }, 950);
    }, 4500);
  }

  /* ------------------------------------------- Accounting system ticker */
  /* Rolls through the accounting systems AFS connects to, then the AFS ledger.
     On the AFS turn the box switches to full AFS branding. */
  var ledger = document.querySelector('.ledger');
  if (ledger) {
    var tItems = Array.prototype.slice.call(ledger.querySelectorAll('.atick__item'));
    var tIndex = 0;
    window.setInterval(function () {
      if (document.hidden) { return; }
      var cur = tItems[tIndex];
      tIndex = (tIndex + 1) % tItems.length;
      var nxt = tItems[tIndex];
      nxt.classList.add('no-anim');
      nxt.classList.remove('is-leaving', 'is-current');
      void nxt.offsetHeight;
      nxt.classList.remove('no-anim');
      cur.classList.remove('is-current');
      cur.classList.add('is-leaving');
      nxt.classList.add('is-current');
      ledger.classList.toggle('is-afs', nxt.hasAttribute('data-afs'));
    }, reduced ? 3600 : 2400);
  }

  /* --------------------------------------------------------------- Folder tabs */
  document.querySelectorAll('.ftabs').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('.ftab'));
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) { panel.hidden = !on; }
      });
      if (focus) { tab.focus(); }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
        }
      });
    });
  });

  /* ------------------------------------------------------ Platform layer stack */
  /* Hovering, clicking or tabbing to a slab shows that layer's text. */
  var slabEls = Array.prototype.slice.call(document.querySelectorAll('.slab'));
  var layerItems = Array.prototype.slice.call(document.querySelectorAll('.lpanel__item'));
  if (slabEls.length && layerItems.length) {
    var showLayer = function (i) {
      slabEls.forEach(function (s) {
        var on = +s.getAttribute('data-layer') === i;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      layerItems.forEach(function (p) { p.classList.toggle('is-active', +p.getAttribute('data-i') === i); });
    };
    slabEls.forEach(function (s) {
      var i = +s.getAttribute('data-layer');
      s.addEventListener('click', function () { showLayer(i); });
      s.addEventListener('mouseenter', function () { showLayer(i); });
      s.addEventListener('focus', function () { showLayer(i); });
    });
  }

  /* ----------------------------------------------------- Platform card stack */
  /* The pinning is pure CSS sticky. This only adds the settle: as each card is
     covered by the one below it, it eases back very slightly, so the stack
     reads as depth rather than as a flat pile. */
  var stack = document.querySelector('.stack');
  if (stack && !reduced) {
    var cards = Array.prototype.slice.call(stack.querySelectorAll('.stack__card'));
    var ticking = false;

    var settle = function () {
      ticking = false;
      for (var i = 0; i < cards.length - 1; i++) {
        var card = cards[i];
        var next = cards[i + 1];
        var height = card.offsetHeight || 1;
        var overlap = height - (next.getBoundingClientRect().top - card.getBoundingClientRect().top);
        var progress = overlap / height;
        progress = progress < 0 ? 0 : (progress > 1 ? 1 : progress);
        card.style.transform = 'scale(' + (1 - progress * 0.045).toFixed(4) + ')';
        card.style.setProperty('--dim', (progress * 0.6).toFixed(3));
      }
    };

    var onFrame = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(settle); }
    };

    window.addEventListener('scroll', onFrame, { passive: true });
    window.addEventListener('resize', onFrame);
    settle();
  }

  /* --------------------------------------------------------- Mobile sticky CTA */
  var sticky = document.querySelector('.stickybar');
  var heroCta = document.querySelector('[data-cta-hero]');
  var closer = document.querySelector('.closer');

  if (sticky && 'IntersectionObserver' in window) {
    var heroVisible = true;
    var closerVisible = false;
    var sync = function () {
      if (!heroVisible && !closerVisible) { sticky.classList.add('is-visible'); }
      else { sticky.classList.remove('is-visible'); }
    };
    if (heroCta) {
      new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; sync(); },
        { threshold: 0 }).observe(heroCta);
    } else { heroVisible = false; }
    if (closer) {
      new IntersectionObserver(function (e) { closerVisible = e[0].isIntersecting; sync(); },
        { threshold: 0.2 }).observe(closer);
    }
    sync();
  }

  /* ------------------------------------------------------------------- Booking */
  if (BOOKING_URL) {
    document.querySelectorAll('[data-book]').forEach(function (a) {
      a.href = BOOKING_URL;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* --------------------------------------------------------------------- Footer */
  var year = document.querySelector('[data-year]');
  if (year) { year.textContent = new Date().getFullYear(); }
})();

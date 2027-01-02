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
    'Renovating? Track one job for free <a href="small-works/">Small Works</a>',
    'Four Australian builders are piloting AFS',
    'Every project, balanced daily <a href="auto-balance/">Auto-balance</a>'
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
    { key: 'small-works', label: 'Small Works', href: 'small-works/' },
    {
      key: 'business', label: 'Business', href: 'business/', keys: ['business'],
      menu: {
        spotlight: { label: 'Business overview', icon: 'clipboard', href: 'business/', cta: 'From $99 a month' },
        groups: [
          {
            title: 'Your projects',
            items: [
              { label: 'Project Cost Control', icon: 'clipboard', href: 'business/#project-cost-control' },
              { label: 'Variations and Claims', icon: 'revenue', href: 'business/#revenue' },
              { label: 'Commitments &amp; Forecasting', icon: 'costs', href: 'business/#costs' },
              { label: 'Cashflow Reporting', icon: 'chart', href: 'business/#reporting' }
            ]
          },
          {
            title: 'Your company',
            items: [
              { label: 'Payments and Cashflow', icon: 'entity', href: 'business/#company' },
              { label: 'Connect Your Accounting', icon: 'aggregate', href: 'business/#accounting', status: 'dev' }
            ]
          }
        ]
      }
    },
    {
      key: 'enterprise', label: 'Enterprise', href: 'enterprise/', keys: ['enterprise'],
      menu: {
        spotlight: { label: 'Enterprise overview', icon: 'org', href: 'enterprise/', cta: '$2,100 a seat a year' },
        groups: [
          {
            title: 'Your organisation',
            items: [
              { label: 'Automation in Four Layers', icon: 'balance', href: 'enterprise/#platform' },
              { label: 'Organisational Architecture', icon: 'org', href: 'enterprise/#organisational-architecture' },
              { label: 'Entity Management', icon: 'entity', href: 'enterprise/#entity-management' },
              { label: 'Aggregated Reporting', icon: 'aggregate', href: 'enterprise/#aggregated-reporting' },
              { label: 'Bespoke Reporting', icon: 'custom', href: 'enterprise/#bespoke-reporting', status: 'dev' },
              { label: 'Moving From Your Old System', icon: 'chart', href: 'enterprise/#migration' }
            ]
          }
        ]
      }
    },
    { key: 'auto-balance', label: 'Auto-balance', href: 'auto-balance/' },
    { key: 'pricing',   label: 'Pricing',   href: 'pricing/' },
    {
      key: 'about', label: 'About', href: 'about/', keys: ['about', 'consulting', 'resources'],
      menu: {
        spotlight: { label: 'About AFS', icon: 'entity', href: 'about/', cta: 'Our story and team' },
        groups: [
          {
            title: 'More from AFS',
            items: [
              { label: 'Consulting', icon: 'clipboard', href: 'consulting/' },
              { label: 'Resources', icon: 'custom', href: 'resources/' }
            ]
          }
        ]
      }
    }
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
    var cls = (item.highlight ? ' class="nav__hl"' : '') + ' data-nav="' + item.key + '"';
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
        '<nav class="nav__links" id="primary-nav" aria-label="Primary">' + navLinks + '<a class="nav__login" href="https://uat.afscommercial.com.au">Log in</a>' + bookBtn() + '</nav>' +
        '<div class="nav__cta">' + bookBtn() + '</div>' +
      '</div></header>';
  }

  var footerSlot = document.querySelector('[data-site-footer]');
  if (footerSlot) {
    /* Footer links: the real pages, rather than the nav groupings */
    var FOOT_LINKS = [
      ['Small Works', 'small-works/'], ['Business', 'business/'], ['Enterprise', 'enterprise/'], ['Pricing', 'pricing/'],
      ['Auto-balance', 'auto-balance/'], ['Founding Partners', 'founding-partners/'], ['AFS Consulting', 'consulting/'],
      ['Resources', 'resources/'], ['About', 'about/']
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
  document.querySelectorAll('.laptop__screen').forEach(function (screen) {
  var slides = Array.prototype.slice.call(screen.querySelectorAll('.laptop__slide'));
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
  });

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

  /* ==========================================================================
     PLANS

     One list feeds the welcome bubble and the Pricing page.

     A row is { t: label, v: [Small Works, Business, Enterprise] }. Each value is
       true = green tick, false = dash, '*' = green tick with a footnote star,
       or any words, such as 'Partial'.
     Add kids: [rows] to make a row open and close. Add open: true to start it
     open. Add fixed: true to keep its rows always showing.

     dev: true marks a feature that is not built yet. While SHOW_DEV is true
     those ticks read "In development" instead. Take dev off a row once its
     feature is live.
     ========================================================================== */
  var SHOW_DEV = false;
  var ALL = [true, true, true];
  var PAID = [false, true, true];
  var OPT = ['Opt in', true, true];
  var PLANS = [
    { key: 'small-works', name: 'Small Works' },
    { key: 'business', name: 'Business' },
    { key: 'enterprise', name: 'Enterprise' }
  ];
  var PLAN_ROWS = [
    { t: 'Cost', v: ['<b>Free</b>', 'From $99 a month', '$2,100 a seat a year'], cls: 'is-cost' },
    { t: 'Best for', v: ['Renovations and small jobs', 'Growing builders and trades', 'Larger companies and groups'] },
    { t: 'Live projects', v: ['1', 'Up to 10', 'Unlimited'] },
    { t: 'Project value', v: ['Up to $750,000 inc GST', 'Up to $5M each ex GST', 'Unlimited'] },
    { t: 'Companies', v: ['1 (as applicable)', '1', 'Unlimited'] },
    /* From here down, names and order follow "What you get" on the Small Works
       page (small-works.html). Change both together. */
    { t: 'Trades &amp; Suppliers', v: ALL },
    { t: 'Customer Management', v: PAID },
    { t: 'Budget', v: ALL, kids: [
      { t: 'Original Budget', v: ALL },
      { t: 'Budget Variations', v: ALL },
      { t: 'Adjusted Budget Reconciliation', v: ALL }
    ] },
    { t: 'Commitments', v: ALL, kids: [
      { t: 'Subcontracts &amp; Purchase Orders', v: ALL },
      { t: 'Variations', v: ALL },
      { t: 'Invoices Without Commitments', v: ALL }
    ] },
    { t: 'Forecasting', v: ALL, kids: [
      { t: 'Forecast', v: ALL },
      { t: 'Forecast Final Cost', v: ALL },
      { t: 'Budget v Final Cost', v: ALL }
    ] },
    { t: 'Accounts Payable', v: ['Partial', true, true], kids: [
      { t: 'Invoice Inbox', v: ALL },
      { t: 'Invoice Allocations', v: ALL },
      { t: 'Progress Claims', v: ALL },
      { t: 'Invoice Reconciliation', v: ALL },
      { t: 'Payment Reconciliation', v: ALL },
      { t: 'Retention', v: ALL },
      { t: 'Approval Workflows', v: PAID },
      { t: 'Accounts Payable Register', v: PAID },
      { t: 'Batching Invoices', v: PAID },
      { t: 'Bank Feeds', v: PAID, dev: true }
    ] },
    { t: 'Accounts Receivable', v: ['Partial', true, true], kids: [
      { t: 'Claims &amp; Invoices', v: OPT, kids: [
        { t: 'Claim Creation', v: OPT },
        { t: 'Claim Issue Pathways', v: OPT },
        { t: 'Claim Assessment Reconciliation', v: OPT },
        { t: 'Invoice Generation and Issue Pathways', v: OPT }
      ] },
      { t: 'Payments &amp; Retention', v: ALL },
      { t: 'Accounts Receivable Register', v: PAID },
      { t: 'Bank Feeds', v: PAID, dev: true }
    ] },
    { t: 'Reporting', v: ['Partial', true, true], open: true, kids: [
      { t: 'Project Cashflow', v: ALL },
      { t: 'Project Dashboard', v: ALL },
      { t: 'Bespoke Reporting Dashboard', v: ['Limited', true, true], dev: true },
      { t: 'Company Cashflow', v: PAID },
      { t: 'Enterprise Cashflow', v: [false, false, true] }
    ] },
    { t: '<a href="' + ROOT + 'auto-balance/">Auto-balance</a><em class="indev">In development</em>', v: ALL },
    { t: 'AI', v: ['Partial', true, true], open: true, kids: [
      { t: 'AI Control', v: ALL },
      { t: 'Your Own AI', v: [true, '*', '*'], dev: true },
      { t: 'AFS Connected AI (usage charges)', v: PAID }
    ] },
    { t: 'Accounting', v: PAID, open: true, kids: [
      { t: 'Accounting System Connectors', v: PAID, open: true, kids: [
        { t: 'Xero', v: PAID, dev: true },
        { t: 'MYOB', v: PAID, dev: true },
        { t: 'SAP', v: PAID, dev: true },
        { t: 'Sage', v: PAID, dev: true },
        { t: 'Other', v: [false, 'Upon request', 'Upon request'] }
      ] },
      { t: 'In-system Accounting', v: [false, false, true] }
    ] },
    { t: 'Access and Permissions', v: ['Partial', 'Partial', true], open: true, kids: [
      { t: 'Single Sign-on (SSO)', v: [false, false, true], dev: true },
      { t: 'Two-factor Login (2FA)', v: ALL, dev: true },
      { t: 'Access Permissions', v: PAID }
    ] }
  ];
  var FINE = '<p class="fine">Prices exclude GST.</p><p class="fine">* A connection fee applies, to cover setting up and maintaining the connection.</p>';
  /* Small Works waitlist. Anything marked data-waitlist opens this pop-up. It
     sends the name and email to a HubSpot form, which makes the contact.
     WAITLIST_FORM is that form's ID. While it is empty, the pop-up opens an
     email with the details filled in instead. It never says where someone is in
     the queue. When Small Works opens, set WAITLIST to false and reword that page. */
  var WAITLIST = true;
  var WAITLIST_FORM = 'e339968d-00c8-4684-87be-a0519abd5e8e';
  var WAITLIST_URL = 'https://api-ap1.hsforms.com/submissions/v3/integration/submit/443713746/';
  if (WAITLIST && window.HTMLDialogElement) { (function () {
    var box = document.createElement('dialog');
    box.className = 'wait';
    box.setAttribute('aria-labelledby', 'wait-title');
    box.innerHTML = '<button class="bubble__x wait__x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
      '<form class="wform" novalidate><h2 id="wait-title">Join the Small Works waitlist</h2>' +
      '<p class="wform__sub">Small Works is still in production. It will be free for one project, with a project value of up to $750,000 including GST.</p>' +
      '<label class="wform__f"><span>Full name</span><input type="text" name="fullname" autocomplete="name" maxlength="120" required autofocus></label>' +
      '<label class="wform__f"><span>Email address</span><input type="email" name="email" autocomplete="email" inputmode="email" maxlength="200" required></label>' +
      '<label class="wform__trap" aria-hidden="true">Leave this empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label>' +
      '<p class="wform__msg" role="alert" data-waitmsg></p>' +
      '<button class="btn btn--primary" type="submit">Join the waitlist</button>' +
      '<p class="wform__note">We’ll email you about Small Works. You can opt out at any time. <a href="' + ROOT + 'privacy/">Privacy policy</a></p></form>' +
      '<div class="wform__done" data-waitdone tabindex="-1" hidden><h2>You’re on the waitlist.</h2><p>Thanks<span data-waitname></span>. We’ll email you when Small Works opens.</p><button class="btn btn--primary" type="button" data-waitclose>Close</button></div>';
    document.body.appendChild(box);
    var form = box.querySelector('form'), msg = box.querySelector('[data-waitmsg]'), done = box.querySelector('[data-waitdone]');
    var btn = form.querySelector('.btn'), nameEl = form.elements.fullname, mailEl = form.elements.email, busy = false;
    var close = function () { box.close(); };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-waitlist]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
      e.preventDefault();
      if (box.open) { return; }
      if (!done.hidden) { form.reset(); done.hidden = true; form.hidden = false; }
      msg.textContent = '';
      box.showModal(); if (!form.hidden) { nameEl.focus(); }
    });
    box.querySelector('.wait__x').addEventListener('click', close);
    box.querySelector('[data-waitclose]').addEventListener('click', close);
    box.addEventListener('mousedown', function (e) { if (e.target === box) { close(); } });
    box.querySelector('.wform__note a').addEventListener('click', function () {
      document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
    });
    var mailto = function (name, email) {
      return 'mailto:support@afscommercial.com.au?subject=' + encodeURIComponent('Small Works waitlist') +
        '&body=' + encodeURIComponent('Please add me to the Small Works waitlist.\r\n\r\nFull name: ' + name + '\r\nEmail address: ' + email);
    };
    var fail = function (text, el) {
      msg.textContent = text;
      if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    };
    [nameEl, mailEl].forEach(function (el) {
      el.addEventListener('input', function () { el.removeAttribute('aria-invalid'); msg.textContent = ''; });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) { return; }
      var name = nameEl.value.trim().replace(/\s+/g, ' '), email = mailEl.value.trim();
      msg.textContent = '';
      if (!name) { fail('Please enter your full name.', nameEl); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fail('Please enter a valid email address.', mailEl); return; }
      if (form.elements.website.value) { return; }
      if (!WAITLIST_FORM) { window.location.href = mailto(name, email); return; }
      var cut = name.indexOf(' '), first = cut < 0 ? name : name.slice(0, cut), last = cut < 0 ? '' : name.slice(cut + 1);
      var fields = [{ objectTypeId: '0-1', name: 'email', value: email }, { objectTypeId: '0-1', name: 'firstname', value: first }];
      if (last) { fields.push({ objectTypeId: '0-1', name: 'lastname', value: last }); }
      busy = true; btn.disabled = true; btn.textContent = 'Sending';
      var again = function () { busy = false; btn.disabled = false; btn.textContent = 'Join the waitlist'; };
      fetch(WAITLIST_URL + WAITLIST_FORM, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: fields, context: { pageUri: window.location.href.split('#')[0], pageName: 'Small Works waitlist' } })
      }).then(function (r) {
        if (r.ok) {
          done.querySelector('[data-waitname]').textContent = ', ' + first;
          again(); form.hidden = true; done.hidden = false; done.focus();
          return;
        }
        return r.text().then(function (body) {
          again();
          if (/INVALID_EMAIL|BLOCKED_EMAIL/.test(body)) { fail('That email address was not accepted. Please check it or try another.', mailEl); return; }
          throw new Error('rejected');
        });
      }).catch(function () {
        again();
        msg.textContent = 'That didn’t go through. Please try again, or ';
        var a = document.createElement('a'); a.href = mailto(name, email); a.textContent = 'email us instead'; msg.appendChild(a); msg.appendChild(document.createTextNode('.'));
      });
    });
  })(); }
  var TICK = '<span class="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg><span class="sr">Included</span></span>';
  var planCell = function (v, dev) {
    if (dev && SHOW_DEV && (v === true || v === '*')) { return '<span class="lim">In development</span>'; }
    if (v === true) { return TICK; }
    if (v === '*') { return '<span class="star">' + TICK + '<i>*</i></span>'; }
    if (v === false) { return '<span class="nope" aria-hidden="true">&ndash;</span><span class="sr">Not included</span>'; }
    return '<span class="lim">' + v + '</span>';
  };
  var planRows = function (rows, depth, path) {
    return rows.map(function (r, i) {
      var id = path + (path ? '.' : '') + i;
      var opens = r.kids && !r.fixed;
      var label = opens ? '<button type="button" class="ptable__open" aria-expanded="' + (r.open ? 'true' : 'false') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg><span>' + r.t + '</span></button>' : r.t;
      var cells = r.v ? r.v.map(function (v) { return '<td>' + planCell(v, r.dev) + '</td>'; }).join('') : '<td></td><td></td><td></td>';
      return '<tr class="d' + depth + (r.kids ? ' is-group' : '') + (r.cls ? ' ' + r.cls : '') + '" data-row="' + id + '"' + (r.fixed ? ' data-fixed' : '') + (r.open ? ' data-open' : '') + '><th scope="row">' + label + '</th>' + cells + '</tr>' +
        (r.kids ? planRows(r.kids, depth + 1, id) : '');
    }).join('');
  };
  var planTable = function () {
    return '<table class="ptable"><thead><tr><th scope="col"><span class="sr">Feature</span></th>' + PLANS.map(function (p) {
      return '<th scope="col"><a href="' + ROOT + p.key + '/">' + p.name + '</a>' + (WAITLIST && p.key === 'small-works' ? '<a class="waitbtn" data-waitlist href="' + ROOT + 'small-works/#waitlist">Waitlist</a>' : '') + '</th>';
    }).join('') + '</tr></thead><tbody>' + planRows(PLAN_ROWS, 0, '') + '</tbody></table>';
  };
  /* A row shows when every row above it in its section is open */
  var wirePlanTable = function (box) {
    var rows = Array.prototype.slice.call(box.querySelectorAll('tr[data-row]'));
    var open = {};
    rows.forEach(function (r) { if (r.hasAttribute('data-fixed') || r.hasAttribute('data-open')) { open[r.dataset.row] = true; } });
    var draw = function () {
      rows.forEach(function (r) {
        var up = r.dataset.row.split('.').slice(0, -1);
        r.hidden = up.some(function (x, i) { return !open[up.slice(0, i + 1).join('.')]; });
      });
    };
    rows.forEach(function (r) {
      var b = r.querySelector('.ptable__open');
      if (!b) { return; }
      r.addEventListener('click', function () {
        open[r.dataset.row] = !open[r.dataset.row];
        b.setAttribute('aria-expanded', open[r.dataset.row] ? 'true' : 'false');
        draw();
      });
    });
    draw();
  };
  document.querySelectorAll('[data-plan-table]').forEach(function (el) { el.innerHTML = planTable() + FINE; wirePlanTable(el); });

  /* The welcome bubble. It opens on the home page once a visit. Closing it
     draws it into Pricing in the menu, which is always lit. That it has been
     seen is kept in sessionStorage, so it opens again on the next visit. */
  var SEEN = 'afs-plans-seen';
  var seen = false;
  try { seen = window.sessionStorage.getItem(SEEN) === '1'; } catch (e) { /* storage off */ }
  var lightPricing = function (flash) {
    var link = document.querySelector('[data-nav="pricing"]');
    if (link) { link.classList.add('is-lit'); if (flash) { link.classList.add('is-landing'); } }
    if (toggle) { toggle.classList.add('is-lit'); }
  };
  lightPricing(false);

  if (window.HTMLDialogElement) {
    var bubble = document.createElement('dialog');
    bubble.className = 'bubble';
    bubble.setAttribute('aria-labelledby', 'bubble-title');
    bubble.innerHTML = '<div class="bubble__head"><h2 id="bubble-title">Which AFS suits you?</h2>' +
      '<button class="bubble__x" type="button" aria-label="Close" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
      '<div class="bubble__body">' + planTable() + '</div>' +
      '<div class="bubble__foot">' + FINE + '</div>';
    document.body.appendChild(bubble);
    wirePlanTable(bubble);

    var closing = false;
    var closeBubble = function () {
      if (closing || !bubble.open) { return; }
      closing = true;
      try { window.sessionStorage.setItem(SEEN, '1'); } catch (e) { /* storage off */ }
      var done = function () {
        bubble.close(); closing = false; bubble.classList.remove('is-going');
        lightPricing(true);
      };
      var link = document.querySelector('[data-nav="pricing"]');
      var target = desktop.matches ? link : toggle;
      if (reduced || !target || !bubble.animate) { done(); return; }
      var b = bubble.getBoundingClientRect();
      var t = target.getBoundingClientRect();
      var dx = t.left + t.width / 2 - (b.left + b.width / 2);
      var dy = t.top + t.height / 2 - (b.top + b.height / 2);
      bubble.classList.add('is-going');
      var run = bubble.animate([
        { transform: 'none', borderRadius: '28px', opacity: 1, easing: 'cubic-bezier(.4,0,.7,.4)' },
        { transform: 'translate(' + dx * 0.35 + 'px,' + dy * 0.45 + 'px) scale(.5,.42)', borderRadius: '80px', opacity: 1, offset: 0.5, easing: 'cubic-bezier(.3,.3,.6,1)' },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.04,.02)', borderRadius: '300px', opacity: 0.7 }
      ], { duration: 620, fill: 'forwards' });
      run.onfinish = function () { done(); run.cancel(); };
    };
    var openBubble = function () { if (!bubble.open) { bubble.showModal(); bubble.querySelector('.bubble__body').scrollTop = 0; } };
    bubble.querySelector('.bubble__x').addEventListener('click', closeBubble);
    bubble.addEventListener('cancel', function (e) { e.preventDefault(); closeBubble(); });
    bubble.addEventListener('click', function (e) { if (e.target === bubble) { closeBubble(); } });
    bubble.querySelectorAll('a:not([data-waitlist])').forEach(function (a) {
      a.addEventListener('click', function () {
        try { window.sessionStorage.setItem(SEEN, '1'); } catch (e) { /* storage off */ }
        bubble.close(); lightPricing(false);
      });
    });
    document.querySelectorAll('[data-open-plans]').forEach(function (b) { b.addEventListener('click', openBubble); });
    if (PAGE === 'home' && !seen) { window.setTimeout(openBubble, 700); }
  }

  /* Sign-up is not built yet. Until SIGNUP_URL is set, these buttons say so. */
  var SIGNUP_URL = '';
  document.querySelectorAll('[data-signup]').forEach(function (b) {
    if (SIGNUP_URL) { b.setAttribute('href', SIGNUP_URL); return; }
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var n = b.parentNode.querySelector('.signup-note');
      if (!n) { n = document.createElement('p'); n.className = 'signup-note'; n.setAttribute('role', 'status'); b.parentNode.appendChild(n); }
      n.textContent = 'Sign-up opens here at launch.';
    });
  });

  /* Screens on a circle seen from the front. Each stops at the front, then swings left
     and away to the back while the next comes round from the right. It waits while the
     pointer is on it, off screen, or paused. */
  document.querySelectorAll('[data-ring]').forEach(function (root) {
    var HOLD = 3.2, TURN = 1.6, stage = root.querySelector('.ring__stage'), cards = root.querySelectorAll('.ring__card'), btn = root.querySelector('[data-ring-pause]');
    var n = cards.length, clock = 0, last = 0, frame = 0, seen = false, over = false;
    var paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var draw = function (t) {
      var step = Math.floor(t / (HOLD + TURN)), k = Math.max(0, (t - step * (HOLD + TURN) - HOLD) / TURN), cw = cards[0].offsetWidth;
      var turn = step + (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
      cards.forEach(function (c, i) {
        var a = (i - turn) / n * 2 * Math.PI, side = Math.sin(a), back = (1 - Math.cos(a)) / 2;
        /* at rest the side screens sit just past the front one, so only their edge shows */
        c.style.transform = 'translateX(-50%) translate3d(' + Math.sign(side) * Math.pow(Math.abs(side), 2.2) * (cw * 1.19 + 22) + 'px,0,' + -back * 1500 + 'px) rotateY(' + -side * 24 + 'deg)';
        c.style.opacity = Math.max(0, Math.min(1, (0.72 - back) / 0.2)).toFixed(3);
        c.style.zIndex = Math.round((1 - back) * 100); c.style.setProperty('--far', (back * 0.5).toFixed(3));
      });
    };
    var tick = function (now) {
      frame = 0;
      if (!seen || paused) { return; }
      var d = Math.min(0.05, (now - last) / 1000), into = clock % (HOLD + TURN); last = now;
      /* a pointer on the screens stops the next turn, but never one already moving */
      if (!over || into >= HOLD) { clock = (clock + d) % (n * (HOLD + TURN)); draw(clock); }
      run();
    };
    var run = function () { if (!frame && seen && !paused) { frame = window.requestAnimationFrame(tick); } };
    var label = function () { btn.setAttribute('aria-label', paused ? 'Play the screens' : 'Pause the screens'); btn.firstElementChild.innerHTML = paused ? '<path d="M8 5v14l11-7z"/>' : '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>'; };
    btn.addEventListener('click', function () { paused = !paused; label(); last = performance.now(); run(); });
    stage.addEventListener('mouseenter', function () { over = true; });
    stage.addEventListener('mouseleave', function () { over = false; });
    window.addEventListener('resize', function () { draw(clock); });
    root.classList.add('is-live'); label(); draw(0);
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { draw(clock); last = performance.now(); run(); } }, { threshold: 0.25 }).observe(stage);
    root.ringAt = function (t) { paused = true; clock = t; draw(t); };
  });

  /* A link to a tab, such as auto-balance/#tab-business, opens that tab. Waits a
     moment so it runs after the tabs are wired up and the page has settled. */
  var openLinkedTab = function () {
    var t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!t || !t.classList.contains('ftab')) { return; }
    t.click(); t.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  window.addEventListener('hashchange', function () { window.setTimeout(openLinkedTab, 60); });
  window.addEventListener('load', function () { window.setTimeout(openLinkedTab, 60); });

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

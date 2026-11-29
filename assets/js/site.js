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
    'Every project, balanced daily <a href="daily-close/">Daily Close</a>',
    'Four Australian builders are piloting AFS',
    'Founding Partners reserve your preferential pricing <a href="founding-partners/">Founding Partners</a>'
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
    { key: 'daily-close', label: 'Daily Close', href: 'daily-close/', highlight: true },
    { key: 'founding-partners', label: 'Founding Partners', href: 'founding-partners/' },
    {
      key: 'products', label: 'Products', href: 'products/',
      menu: {
        groups: [
          {
            title: 'Project controls',
            items: [
              { label: 'Cost codes and budgets', href: 'products/#cost-codes', desc: 'Every project structured by cost code, with original and adjusted budgets.' },
              { label: 'Commitments and subcontracts', href: 'products/#commitments', desc: 'Subcontracts and purchase orders committed against cost codes.' },
              { label: 'Variations', href: 'products/#variations', desc: 'Variations tracked against the head contract and each subcontract.' },
              { label: 'Forecast Final Cost', href: 'products/#forecast-final-cost', desc: 'Forecast final cost and cost to complete, line by line.' },
              { label: 'Project Cost Control report', href: 'products/#project-cost-control', desc: 'Budget, commitments, forecast and variance by cost code.' },
              { label: 'Progress claims (SOPA)', href: 'products/#progress-claims', desc: 'Progress claims in and out, under Security of Payment.' },
              { label: 'Cashflow forecasting', href: 'products/#cashflow', desc: 'Cash forecast at project, entity and organisation level.' }
            ]
          },
          {
            title: 'Finance and accounting',
            items: [
              { label: 'AI accounts payable', href: 'products/#accounts-payable', status: 'live', desc: 'Invoices read, coded and matched to commitments by AI.' },
              { label: 'Accounts receivable', href: 'products/#accounts-receivable', desc: 'Client invoicing and what is owed, by project.' },
              { label: 'General ledger', href: 'products/#general-ledger', desc: 'One ledger, fed by every coded transaction.' },
              { label: 'Retention and security', href: 'products/#retention', desc: 'Retention held and released, on both sides of the contract.' },
              { label: 'GST, BAS and TPAR', href: 'products/#tax', desc: 'Tax reporting from the same coded data.' }
            ]
          }
        ],
        feature: {
          img: 'assets/img/pcc.webp', title: 'Project Cost Control',
          text: 'Every figure calculated the same way every time, and traced to its source.',
          cta: 'Explore products', href: 'products/'
        }
      }
    },
    {
      key: 'platform', label: 'Platform', href: 'platform/',
      menu: {
        groups: [
          {
            title: 'How AFS works',
            items: [
              { label: 'Deterministic core', href: 'platform/#core', status: 'live', desc: 'Coded logic, a full audit trail, the same answer every time.' },
              { label: 'Automation by inference', href: 'platform/#automation', status: 'live', desc: 'AI does the processing inside the rules you configure.' },
              { label: 'AI-built reporting', href: 'platform/#ai-reporting', status: 'dev', desc: 'Describe the report you need and AI builds it from live data.' },
              { label: 'Agentic reporting automation', href: 'platform/#agentic-reporting', status: 'dev', desc: 'Agents assemble, check and send your reports on a schedule.' }
            ]
          },
          {
            title: 'Platform',
            items: [
              { label: 'Org, entity and project structure', href: 'platform/#structure', desc: 'Configured top down, reported bottom up.' },
              { label: 'Delegations and approvals', href: 'platform/#delegations', desc: 'Your delegations of authority, applied to every approval.' },
              { label: 'Reporting and analytics', href: 'platform/#reporting', desc: 'Reporting built in, not exported.' },
              { label: 'Migration', href: 'platform/#migration', desc: 'Done for you, full history included.' },
              { label: 'AFS Intelligence', href: 'platform/#intelligence', status: 'dev', desc: 'AI that works inside the rules your business sets.' }
            ]
          }
        ],
        feature: {
          img: 'assets/img/cashflow-org.webp', title: 'Organisation cashflow',
          text: 'Every project and overhead rolled up to the whole business, from the same coded data.',
          cta: 'See the platform', href: 'platform/'
        }
      }
    },
    { key: 'resources',   label: 'Resources',   href: 'resources/' },
    { key: 'pricing',     label: 'Pricing',     href: 'pricing/' }
  ];
  var MAILTO = 'mailto:hello@afscommercial.com.au?subject=Book%20a%20Demo&amp;body=Name%3A%0D%0ACompany%3A%0D%0ARole%3A%0D%0APhone%3A%0D%0APreferred%20time%3A%0D%0A';

  var ROOT = document.documentElement.getAttribute('data-root') || '';
  var PAGE = document.documentElement.getAttribute('data-page') || 'home';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var isRelative = function (href) { return !/^(https?:|mailto:|tel:|#|\/)/.test(href); };
  var home = ROOT || './';

  var STATUS = { live: 'Live', dev: 'In development' };
  var CHEVRON = '<svg class="nav__chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var megaMenu = function (item) {
    var m = item.menu;
    var groups = m.groups.map(function (g) {
      var links = g.items.map(function (it) {
        var pill = it.status ? ' <span class="pill pill--' + it.status + '">' + STATUS[it.status] + '</span>' : '';
        return '<li><a class="mega__link" href="' + ROOT + it.href + '">' +
          '<span class="mega__title">' + it.label + pill + '</span>' +
          '<span class="mega__desc">' + it.desc + '</span></a></li>';
      }).join('');
      return '<div class="mega__group"><p class="mega__h">' + g.title + '</p><ul>' + links + '</ul></div>';
    }).join('');
    var f = m.feature;
    var feature = f ? '<a class="mega__feature" href="' + ROOT + f.href + '">' +
      '<span class="mega__shot"><img src="' + ROOT + f.img + '" alt="" loading="lazy" width="3200" height="1500"></span>' +
      '<span class="mega__ftitle">' + f.title + '</span>' +
      '<span class="mega__ftext">' + f.text + '</span>' +
      '<span class="mega__fcta">' + f.cta + ' <span aria-hidden="true">&rarr;</span></span></a>' : '';
    return '<div class="mega" id="menu-' + item.key + '"><div class="mega__inner">' +
      '<div class="mega__groups" style="--cols:' + m.groups.length + '">' + groups + '</div>' + feature + '</div></div>';
  };

  var navLinks = NAV_ITEMS.map(function (item) {
    if (item.menu) {
      var curCls = item.key === PAGE ? ' is-current' : '';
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
        '<nav class="nav__links" id="primary-nav" aria-label="Primary">' + navLinks + bookBtn() + '</nav>' +
        '<div class="nav__cta">' + bookBtn() + '</div>' +
      '</div></header>';
  }

  var footerSlot = document.querySelector('[data-site-footer]');
  if (footerSlot) {
    var footLinks = NAV_ITEMS.map(function (item) {
      return '<li><a href="' + ROOT + item.href + '">' + item.label + '</a></li>';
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
            '<li><a href="mailto:hello@afscommercial.com.au">hello@afscommercial.com.au</a></li>' +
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

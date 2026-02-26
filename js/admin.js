/* ============================================
   Happy Eats & Acai Bar — Admin Portal JS
   Pure vanilla JavaScript, no frameworks.
   ============================================ */

(function () {
  'use strict';

  /* --------------------------------------------------
     Constants & localStorage keys
     -------------------------------------------------- */
  var PASS = 'happyeats2026';
  var LS_KEYS = {
    auth:      'he_admin_auth',
    menu:      'he_menu_items',
    hours:     'he_business_hours',
    heroImg:   'he_hero_image',
    featured:  'he_featured_images'
  };

  /* --------------------------------------------------
     Default data — seeded on first visit
     -------------------------------------------------- */
  var DEFAULT_MENU = [
    // Coffee
    { id: uid(), category: 'Coffee', name: 'Small (12 oz)',              desc: '',                                              price: '$5'   },
    { id: uid(), category: 'Coffee', name: 'Medium (16 oz)',             desc: '',                                              price: '$6'   },
    { id: uid(), category: 'Coffee', name: 'Large (20 oz)',              desc: '',                                              price: '$7'   },
    { id: uid(), category: 'Coffee', name: 'Add Flavored Cold Foam',    desc: '',                                              price: '+$1'  },
    // Acai Bowls
    { id: uid(), category: 'Acai Bowls', name: 'Classic Acai Bowl',     desc: 'Acai, granola, banana, strawberries, blueberries, honey',       price: '$12'  },
    { id: uid(), category: 'Acai Bowls', name: 'Tropical Acai Bowl',    desc: 'Acai, mango, pineapple, coconut flakes, granola',               price: '$13'  },
    { id: uid(), category: 'Acai Bowls', name: 'PB & Acai Bowl',        desc: 'Acai, peanut butter, banana, granola, chocolate drizzle',       price: '$13'  },
    { id: uid(), category: 'Acai Bowls', name: 'Build Your Own Bowl',   desc: 'Choose your base and toppings',                                price: '$11+' },
    // Fresh Eats
    { id: uid(), category: 'Fresh Eats', name: 'Chicken Wrap',          desc: 'Grilled chicken, lettuce, tomato, cheese, ranch',               price: '$10'  },
    { id: uid(), category: 'Fresh Eats', name: 'Buffalo Chicken Wrap',  desc: 'Crispy chicken, buffalo sauce, lettuce, ranch',                 price: '$10'  },
    { id: uid(), category: 'Fresh Eats', name: 'Loaded Fries',          desc: 'Seasoned fries loaded with cheese, bacon, sour cream',          price: '$9'   },
    { id: uid(), category: 'Fresh Eats', name: 'Loaded Nachos',         desc: 'Tortilla chips, cheese, meat, jalapenos, sour cream, salsa',    price: '$10'  },
    { id: uid(), category: 'Fresh Eats', name: 'Quesadilla',            desc: 'Grilled tortilla with melted cheese and your choice of protein', price: '$9'  },
    { id: uid(), category: 'Fresh Eats', name: 'Grilled Cheese',        desc: 'Classic melted cheese on toasted bread',                        price: '$7'  },
    // Smoothies & Sweet Treats
    { id: uid(), category: 'Smoothies & Sweet Treats', name: 'Fresh Fruit Smoothie',           desc: 'Choice of fruits blended to perfection',         price: '$8' },
    { id: uid(), category: 'Smoothies & Sweet Treats', name: 'Protein Smoothie',               desc: 'Fruit smoothie with added protein',              price: '$9' },
    { id: uid(), category: 'Smoothies & Sweet Treats', name: 'Parfait',                        desc: 'Layered yogurt, granola, and fresh fruit',       price: '$7' },
    { id: uid(), category: 'Smoothies & Sweet Treats', name: 'Chocolate Covered Strawberries', desc: 'Fresh strawberries dipped in rich chocolate',     price: '$8' },
    { id: uid(), category: 'Smoothies & Sweet Treats', name: 'Cake Pops',                      desc: 'Handmade cake pops in assorted flavors',         price: '$3' },
    { id: uid(), category: 'Smoothies & Sweet Treats', name: 'Energy Drinks',                  desc: 'Alani Nu canned energy drinks — assorted flavors', price: '$4' }
  ];

  var DEFAULT_HOURS = [
    { id: uid(), day: 'Monday',    open: '06:30', close: '17:00', closed: false },
    { id: uid(), day: 'Tuesday',   open: '06:30', close: '17:00', closed: false },
    { id: uid(), day: 'Wednesday', open: '06:30', close: '17:00', closed: false },
    { id: uid(), day: 'Thursday',  open: '06:30', close: '17:00', closed: false },
    { id: uid(), day: 'Friday',    open: '06:30', close: '17:00', closed: false },
    { id: uid(), day: 'Saturday',  open: '06:30', close: '17:00', closed: false },
    { id: uid(), day: 'Sunday',    open: '',      close: '',      closed: true  }
  ];

  /* --------------------------------------------------
     Utility helpers
     -------------------------------------------------- */

  /** Generate a short unique id */
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }

  /** Read JSON from localStorage (returns fallback if missing) */
  function lsGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  /** Write JSON to localStorage */
  function lsSet(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  /** Convert 24-h "HH:MM" to friendly "h:MM AM/PM" */
  function formatTime(t) {
    if (!t) return '';
    var parts = t.split(':');
    var h = parseInt(parts[0], 10);
    var m = parts[1];
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + m + ' ' + ampm;
  }

  /** Escape HTML to prevent XSS in rendered content */
  function esc(str) {
    var div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  /** Show a toast notification */
  function toast(message) {
    var el = document.getElementById('adminToast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.classList.remove('show');
    }, 2600);
  }

  /* --------------------------------------------------
     Password gate
     -------------------------------------------------- */

  function initGate() {
    var gate      = document.getElementById('adminGate');
    var wrapper   = document.getElementById('adminWrapper');
    var passInput = document.getElementById('gatePassword');
    var submitBtn = document.getElementById('gateSubmit');
    var errorMsg  = document.getElementById('gateError');

    if (!gate || !wrapper) return;

    // If already authenticated in this session, skip gate
    if (sessionStorage.getItem(LS_KEYS.auth) === '1') {
      gate.style.display = 'none';
      wrapper.classList.add('visible');
      return;
    }

    function tryLogin() {
      var val = passInput.value.trim();
      if (val === PASS) {
        sessionStorage.setItem(LS_KEYS.auth, '1');
        gate.style.display = 'none';
        wrapper.classList.add('visible');
      } else {
        errorMsg.style.display = 'block';
        passInput.value = '';
        passInput.focus();
      }
    }

    submitBtn.addEventListener('click', tryLogin);
    passInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        tryLogin();
      }
    });
  }

  /* --------------------------------------------------
     Tab switching
     -------------------------------------------------- */

  function initTabs() {
    var tabs = document.querySelectorAll('.admin-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-tab');

        // Deactivate all tabs and panels
        document.querySelectorAll('.admin-tab').forEach(function (t) {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        document.querySelectorAll('.tab-panel').forEach(function (p) {
          p.classList.remove('active');
        });

        // Activate clicked tab and corresponding panel
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        var panel = document.getElementById('panel-' + target);
        if (panel) panel.classList.add('active');
      });
    });
  }

  /* --------------------------------------------------
     MENU ITEMS — CRUD
     -------------------------------------------------- */

  var menuItems = [];

  function loadMenu() {
    menuItems = lsGet(LS_KEYS.menu, null);
    if (menuItems === null) {
      menuItems = DEFAULT_MENU;
      lsSet(LS_KEYS.menu, menuItems);
    }
  }

  function saveMenu() {
    lsSet(LS_KEYS.menu, menuItems);
  }

  function renderMenu() {
    var tbody = document.getElementById('menuTableBody');
    var empty = document.getElementById('menuEmpty');
    var table = document.getElementById('menuTable');
    if (!tbody) return;

    if (menuItems.length === 0) {
      table.style.display = 'none';
      empty.style.display = 'block';
      return;
    }
    table.style.display = '';
    empty.style.display = 'none';

    // Sort by category order, then by name
    var catOrder = ['Coffee', 'Acai Bowls', 'Fresh Eats', 'Smoothies & Sweet Treats'];
    var sorted = menuItems.slice().sort(function (a, b) {
      var ai = catOrder.indexOf(a.category);
      var bi = catOrder.indexOf(b.category);
      if (ai === -1) ai = 99;
      if (bi === -1) bi = 99;
      if (ai !== bi) return ai - bi;
      return a.name.localeCompare(b.name);
    });

    var html = '';
    sorted.forEach(function (item) {
      html += '<tr>' +
        '<td>' + esc(item.category) + '</td>' +
        '<td><strong>' + esc(item.name) + '</strong></td>' +
        '<td>' + esc(item.desc) + '</td>' +
        '<td><strong>' + esc(item.price) + '</strong></td>' +
        '<td class="actions">' +
          '<button class="btn btn-outline btn-sm" onclick="AdminApp.editMenuItem(\'' + item.id + '\')">Edit</button>' +
          '<button class="btn btn-danger btn-sm" onclick="AdminApp.deleteMenuItem(\'' + item.id + '\')">Delete</button>' +
        '</td>' +
      '</tr>';
    });
    tbody.innerHTML = html;
  }

  function initMenuForm() {
    var form      = document.getElementById('menuForm');
    var editIdEl  = document.getElementById('menuEditId');
    var submitBtn = document.getElementById('menuSubmitBtn');
    var cancelBtn = document.getElementById('menuCancelBtn');

    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var category = document.getElementById('menuCategory').value;
      var name     = document.getElementById('menuName').value.trim();
      var desc     = document.getElementById('menuDesc').value.trim();
      var price    = document.getElementById('menuPrice').value.trim();
      var editId   = editIdEl.value;

      if (!category || !name || !price) {
        toast('Please fill out category, name, and price.');
        return;
      }

      if (editId) {
        // Update existing
        var idx = menuItems.findIndex(function (m) { return m.id === editId; });
        if (idx !== -1) {
          menuItems[idx].category = category;
          menuItems[idx].name     = name;
          menuItems[idx].desc     = desc;
          menuItems[idx].price    = price;
          toast('Menu item updated.');
        }
        resetMenuForm();
      } else {
        // Add new
        menuItems.push({
          id: uid(),
          category: category,
          name: name,
          desc: desc,
          price: price
        });
        toast('Menu item added.');
        form.reset();
      }

      saveMenu();
      renderMenu();
    });

    cancelBtn.addEventListener('click', function () {
      resetMenuForm();
    });
  }

  function resetMenuForm() {
    var form      = document.getElementById('menuForm');
    var editIdEl  = document.getElementById('menuEditId');
    var submitBtn = document.getElementById('menuSubmitBtn');
    var cancelBtn = document.getElementById('menuCancelBtn');
    form.reset();
    editIdEl.value = '';
    submitBtn.textContent = 'Add Item';
    cancelBtn.style.display = 'none';
  }

  function editMenuItem(id) {
    var item = menuItems.find(function (m) { return m.id === id; });
    if (!item) return;

    document.getElementById('menuCategory').value = item.category;
    document.getElementById('menuName').value      = item.name;
    document.getElementById('menuDesc').value       = item.desc;
    document.getElementById('menuPrice').value      = item.price;
    document.getElementById('menuEditId').value     = item.id;
    document.getElementById('menuSubmitBtn').textContent = 'Update Item';
    document.getElementById('menuCancelBtn').style.display = '';

    // Scroll to form
    document.getElementById('menuForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function deleteMenuItem(id) {
    if (!confirm('Delete this menu item?')) return;
    menuItems = menuItems.filter(function (m) { return m.id !== id; });
    saveMenu();
    renderMenu();
    toast('Menu item deleted.');
  }

  /* --------------------------------------------------
     BUSINESS HOURS — CRUD
     -------------------------------------------------- */

  var hoursData = [];

  function loadHours() {
    hoursData = lsGet(LS_KEYS.hours, null);
    if (hoursData === null) {
      hoursData = DEFAULT_HOURS;
      lsSet(LS_KEYS.hours, hoursData);
    }
  }

  function saveHours() {
    lsSet(LS_KEYS.hours, hoursData);
  }

  function renderHours() {
    var list  = document.getElementById('hoursList');
    var empty = document.getElementById('hoursEmpty');
    if (!list) return;

    if (hoursData.length === 0) {
      list.style.display = 'none';
      empty.style.display = 'block';
      return;
    }
    list.style.display = '';
    empty.style.display = 'none';

    // Sort by day order
    var dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var sorted = hoursData.slice().sort(function (a, b) {
      return dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
    });

    var html = '';
    sorted.forEach(function (entry) {
      var timeStr = entry.closed
        ? '<span class="hours-time closed-tag">Closed</span>'
        : '<span class="hours-time">' + formatTime(entry.open) + ' &ndash; ' + formatTime(entry.close) + '</span>';

      html += '<li>' +
        '<span class="hours-day">' + esc(entry.day) + '</span>' +
        timeStr +
        '<span class="actions">' +
          '<button class="btn btn-outline btn-sm" onclick="AdminApp.editHours(\'' + entry.id + '\')">Edit</button>' +
          '<button class="btn btn-danger btn-sm" onclick="AdminApp.deleteHours(\'' + entry.id + '\')">Delete</button>' +
        '</span>' +
      '</li>';
    });
    list.innerHTML = html;
  }

  function initHoursForm() {
    var form      = document.getElementById('hoursForm');
    var editIdEl  = document.getElementById('hoursEditId');
    var submitBtn = document.getElementById('hoursSubmitBtn');
    var cancelBtn = document.getElementById('hoursCancelBtn');
    var closedChk = document.getElementById('hoursClosed');

    if (!form) return;

    // Toggle open/close fields when "Closed" is checked
    closedChk.addEventListener('change', function () {
      var openEl  = document.getElementById('hoursOpen');
      var closeEl = document.getElementById('hoursClose');
      openEl.disabled  = closedChk.checked;
      closeEl.disabled = closedChk.checked;
      if (closedChk.checked) {
        openEl.value  = '';
        closeEl.value = '';
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var day    = document.getElementById('hoursDay').value;
      var open   = document.getElementById('hoursOpen').value;
      var close  = document.getElementById('hoursClose').value;
      var closed = closedChk.checked;
      var editId = editIdEl.value;

      if (!day) {
        toast('Please select a day of the week.');
        return;
      }
      if (!closed && (!open || !close)) {
        toast('Please set open and close times, or mark as closed.');
        return;
      }

      if (editId) {
        // Update existing
        var idx = hoursData.findIndex(function (h) { return h.id === editId; });
        if (idx !== -1) {
          hoursData[idx].day    = day;
          hoursData[idx].open   = closed ? '' : open;
          hoursData[idx].close  = closed ? '' : close;
          hoursData[idx].closed = closed;
          toast('Hours updated.');
        }
        resetHoursForm();
      } else {
        // Check for duplicate day
        var exists = hoursData.find(function (h) { return h.day === day; });
        if (exists) {
          toast('Hours for ' + day + ' already exist. Edit the existing entry instead.');
          return;
        }
        hoursData.push({
          id: uid(),
          day: day,
          open: closed ? '' : open,
          close: closed ? '' : close,
          closed: closed
        });
        toast('Hours added for ' + day + '.');
        form.reset();
      }

      saveHours();
      renderHours();
    });

    cancelBtn.addEventListener('click', function () {
      resetHoursForm();
    });
  }

  function resetHoursForm() {
    var form      = document.getElementById('hoursForm');
    var editIdEl  = document.getElementById('hoursEditId');
    var submitBtn = document.getElementById('hoursSubmitBtn');
    var cancelBtn = document.getElementById('hoursCancelBtn');
    form.reset();
    editIdEl.value = '';
    submitBtn.textContent = 'Add Hours';
    cancelBtn.style.display = 'none';
    document.getElementById('hoursOpen').disabled  = false;
    document.getElementById('hoursClose').disabled = false;
  }

  function editHours(id) {
    var entry = hoursData.find(function (h) { return h.id === id; });
    if (!entry) return;

    document.getElementById('hoursDay').value   = entry.day;
    document.getElementById('hoursOpen').value   = entry.open;
    document.getElementById('hoursClose').value  = entry.close;
    document.getElementById('hoursClosed').checked = entry.closed;
    document.getElementById('hoursEditId').value = entry.id;
    document.getElementById('hoursSubmitBtn').textContent = 'Update Hours';
    document.getElementById('hoursCancelBtn').style.display = '';

    // Disable time fields if closed
    document.getElementById('hoursOpen').disabled  = entry.closed;
    document.getElementById('hoursClose').disabled = entry.closed;

    document.getElementById('hoursForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function deleteHours(id) {
    if (!confirm('Delete this hours entry?')) return;
    hoursData = hoursData.filter(function (h) { return h.id !== id; });
    saveHours();
    renderHours();
    toast('Hours entry deleted.');
  }

  /* --------------------------------------------------
     IMAGES — Hero & Featured
     -------------------------------------------------- */

  var featuredImages = [];

  function loadImages() {
    featuredImages = lsGet(LS_KEYS.featured, []);
  }

  function saveImages() {
    lsSet(LS_KEYS.featured, featuredImages);
  }

  function initHeroImageForm() {
    var form     = document.getElementById('heroImageForm');
    var input    = document.getElementById('heroImageUrl');
    var clearBtn = document.getElementById('heroClearBtn');
    var preview  = document.getElementById('heroPreview');

    if (!form) return;

    // Load current value
    var current = lsGet(LS_KEYS.heroImg, '');
    if (current) {
      input.value = current;
      renderHeroPreview(current);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var url = input.value.trim();
      lsSet(LS_KEYS.heroImg, url);
      renderHeroPreview(url);
      toast(url ? 'Hero image URL saved.' : 'Hero image URL cleared.');
    });

    clearBtn.addEventListener('click', function () {
      input.value = '';
      lsSet(LS_KEYS.heroImg, '');
      preview.innerHTML = '';
      toast('Hero image URL cleared.');
    });

    function renderHeroPreview(url) {
      if (!url) {
        preview.innerHTML = '';
        return;
      }
      preview.innerHTML = '<p style="font-size:0.85rem;color:var(--text-light);margin-bottom:6px;">Preview:</p>' +
        '<img src="' + esc(url) + '" alt="Hero preview" style="max-width:100%;max-height:200px;border-radius:10px;border:1px solid rgba(205,92,92,0.1);" onerror="this.style.display=\'none\'">';
    }
  }

  function renderFeatured() {
    var list  = document.getElementById('featuredList');
    var empty = document.getElementById('featuredEmpty');
    if (!list) return;

    if (featuredImages.length === 0) {
      list.style.display = 'none';
      empty.style.display = 'block';
      return;
    }
    list.style.display = '';
    empty.style.display = 'none';

    var html = '';
    featuredImages.forEach(function (img) {
      html += '<li>' +
        '<span><strong>' + esc(img.label) + ':</strong> ' + esc(img.url) + '</span>' +
        '<span class="actions">' +
          '<button class="btn btn-outline btn-sm" onclick="AdminApp.editFeatured(\'' + img.id + '\')">Edit</button>' +
          '<button class="btn btn-danger btn-sm" onclick="AdminApp.deleteFeatured(\'' + img.id + '\')">Delete</button>' +
        '</span>' +
      '</li>';
    });
    list.innerHTML = html;
  }

  function initFeaturedForm() {
    var form      = document.getElementById('featuredImageForm');
    var editIdEl  = document.getElementById('featuredEditId');
    var submitBtn = document.getElementById('featuredSubmitBtn');
    var cancelBtn = document.getElementById('featuredCancelBtn');

    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var label  = document.getElementById('featuredLabel').value.trim();
      var url    = document.getElementById('featuredUrl').value.trim();
      var editId = editIdEl.value;

      if (!label || !url) {
        toast('Please provide both a label and URL.');
        return;
      }

      if (editId) {
        var idx = featuredImages.findIndex(function (f) { return f.id === editId; });
        if (idx !== -1) {
          featuredImages[idx].label = label;
          featuredImages[idx].url   = url;
          toast('Featured image updated.');
        }
        resetFeaturedForm();
      } else {
        featuredImages.push({
          id: uid(),
          label: label,
          url: url
        });
        toast('Featured image added.');
        form.reset();
      }

      saveImages();
      renderFeatured();
    });

    cancelBtn.addEventListener('click', function () {
      resetFeaturedForm();
    });
  }

  function resetFeaturedForm() {
    var form      = document.getElementById('featuredImageForm');
    var editIdEl  = document.getElementById('featuredEditId');
    var submitBtn = document.getElementById('featuredSubmitBtn');
    var cancelBtn = document.getElementById('featuredCancelBtn');
    form.reset();
    editIdEl.value = '';
    submitBtn.textContent = 'Add Image';
    cancelBtn.style.display = 'none';
  }

  function editFeatured(id) {
    var img = featuredImages.find(function (f) { return f.id === id; });
    if (!img) return;

    document.getElementById('featuredLabel').value  = img.label;
    document.getElementById('featuredUrl').value     = img.url;
    document.getElementById('featuredEditId').value  = img.id;
    document.getElementById('featuredSubmitBtn').textContent = 'Update Image';
    document.getElementById('featuredCancelBtn').style.display = '';

    document.getElementById('featuredImageForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function deleteFeatured(id) {
    if (!confirm('Remove this featured image?')) return;
    featuredImages = featuredImages.filter(function (f) { return f.id !== id; });
    saveImages();
    renderFeatured();
    toast('Featured image removed.');
  }

  /* --------------------------------------------------
     Initialization
     -------------------------------------------------- */

  function init() {
    initGate();
    initTabs();

    // Load data
    loadMenu();
    loadHours();
    loadImages();

    // Render
    renderMenu();
    renderHours();
    renderFeatured();

    // Init forms
    initMenuForm();
    initHoursForm();
    initHeroImageForm();
    initFeaturedForm();
  }

  /* --------------------------------------------------
     Public API — exposed for inline onclick handlers
     -------------------------------------------------- */
  window.AdminApp = {
    editMenuItem:   editMenuItem,
    deleteMenuItem: deleteMenuItem,
    editHours:      editHours,
    deleteHours:    deleteHours,
    editFeatured:   editFeatured,
    deleteFeatured: deleteFeatured
  };

  /* --------------------------------------------------
     Boot
     -------------------------------------------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

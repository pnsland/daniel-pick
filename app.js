/* 대니얼픽 · Daniel's Pick — renders products.json into the hub page */
(function () {
  "use strict";

  var TINTS = {
    "겨울·생활가전": "#e7e2f0",
    "생활필수품": "#e4ebe0",
    "뷰티·건강": "#f7e7e3"
  };
  var ALL = "전체";

  var state = { products: [], category: ALL, query: "" };

  var el = {
    tabs: document.getElementById("tabs"),
    list: document.getElementById("list"),
    count: document.getElementById("count"),
    empty: document.getElementById("empty"),
    q: document.getElementById("q"),
    qClear: document.getElementById("qClear"),
    toolbar: document.getElementById("toolbar")
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function won(n) {
    return Number(n).toLocaleString("ko-KR");
  }

  function dateLabel(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    return Number(m[2]) + "/" + Number(m[3]);
  }

  function normalize(p) {
    var text = [p.name, p.subtitle, p.point, p.category].join(" ").toLowerCase();
    return {
      raw: p,
      text: text,
      category: p.category || "기타",
      date: p.date || "",
      isNew: false
    };
  }

  function searchTerms(query) {
    return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  }

  function matches(item) {
    if (state.category !== ALL && item.category !== state.category) return false;
    var terms = searchTerms(state.query);
    for (var i = 0; i < terms.length; i += 1) {
      if (item.text.indexOf(terms[i]) === -1) return false;
    }
    return true;
  }

  function visible() {
    return state.products.filter(matches);
  }

  function priceHtml(price) {
    if (!price || !price.sale) return "";
    var html = '<div class="price">';
    if (price.list && price.list > price.sale) {
      html += '<span class="price__list">' + won(price.list) + "원</span>";
    }
    html += '<span class="price__sale">' + won(price.sale) + "<small>원</small></span>";
    if (price.discount) {
      html += '<span class="price__rate">' + price.discount + "%</span>";
    }
    if (price.wow) {
      html +=
        '<span class="price__wow">쿠팡 와우 <b>' +
        won(price.wow) +
        "원</b>" +
        (price.wowDiscount ? " (" + price.wowDiscount + "% 할인)" : "") +
        "</span>";
    }
    html += "</div>";
    return html;
  }

  function ratingHtml(product) {
    if (!product.rating && !product.reviews) return "";
    var html = '<p class="rating">';
    if (product.rating) {
      html += '<span class="rating__star">★</span><b>' + product.rating.toFixed(1) + "</b>";
    }
    if (product.reviews) {
      html += "<span>" + (product.rating ? "· " : "") + "상품평 " + won(product.reviews) + "개</span>";
    }
    html += "</p>";
    return html;
  }

  function cardHtml(item, index) {
    var p = item.raw;
    var classes = "card" + (item.isNew ? " card--new" : "");
    var tint = TINTS[item.category] || "#efe6d8";
    var html = "";

    html += '<article class="' + classes + '" style="--tint:' + tint + '; animation-delay:' + Math.min(index * 28, 280) + 'ms">';

    html += '<div class="card__media" aria-hidden="true">' + esc(p.emoji || "🛍️") + "</div>";

    html += '<div class="card__body">';
    html += '<div class="card__meta">';
    html += '<span class="chip">' + esc(item.category) + "</span>";
    html += '<span class="card__date">' + esc(dateLabel(item.date)) + "</span>";
    if (item.isNew) html += '<span class="badge-new">NEW</span>';
    html += "</div>";

    html += '<h2 class="card__name">' + esc(p.name) + "</h2>";
    if (p.subtitle) html += '<p class="card__sub">' + esc(p.subtitle) + "</p>";
    if (p.point) html += '<p class="card__point">' + esc(p.point) + "</p>";
    html += priceHtml(p.price);
    html += ratingHtml(p);
    html += "</div>";

    html += '<div class="card__actions">';
    if (p.coupang) {
      html +=
        '<a class="btn-buy" href="' + esc(p.coupang) + '" target="_blank" rel="noopener sponsored">' +
        "쿠팡에서 보기" +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13"/><path d="m12 6 6 6-6 6"/></svg>' +
        "</a>";
    }
    html += '<div class="card__links">';
    if (p.shorts) {
      html += '<a href="' + esc(p.shorts) + '" target="_blank" rel="noopener">쇼츠 보기</a>';
    }
    if (p.video) {
      html += '<a href="' + esc(p.video) + '" target="_blank" rel="noopener">영상 보기</a>';
    }
    html += "</div>";
    html += "</div>";

    html += "</article>";
    return html;
  }

  function renderTabs() {
    var counts = {};
    counts[ALL] = state.products.length;
    state.products.forEach(function (item) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    Object.keys(TINTS).forEach(function (name) {
      if (!counts[name]) delete counts[name];
    });

    var order = [ALL].concat(Object.keys(TINTS).filter(function (c) { return counts[c]; }));
    state.products.forEach(function (item) {
      if (order.indexOf(item.category) === -1 && item.category !== ALL) order.push(item.category);
    });

    el.tabs.innerHTML = order
      .map(function (name) {
        var pressed = name === state.category;
        return (
          '<button class="tab" type="button" data-cat="' + esc(name) + '" aria-pressed="' + pressed + '">' +
          esc(name) +
          '<span class="tab__n">' + (counts[name] || 0) + "</span></button>"
        );
      })
      .join("");
  }

  function render() {
    var items = visible();
    el.list.innerHTML = items.map(cardHtml).join("");
    el.empty.hidden = items.length > 0;
    var label = state.category === ALL ? "전체" : state.category;
    el.count.innerHTML =
      "<strong>" + items.length + "</strong>개 상품 · " + esc(label) +
      (state.query.trim() ? " · ‘" + esc(state.query.trim()) + "’" : "");

    Array.prototype.forEach.call(el.tabs.children, function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.cat === state.category));
    });
  }

  function bind() {
    el.tabs.addEventListener("click", function (event) {
      var button = event.target.closest(".tab");
      if (!button) return;
      state.category = button.dataset.cat || ALL;
      render();
    });

    el.q.addEventListener("input", function () {
      state.query = el.q.value;
      el.qClear.hidden = !el.q.value;
      render();
    });

    el.qClear.addEventListener("click", function () {
      el.q.value = "";
      state.query = "";
      el.qClear.hidden = true;
      render();
      el.q.focus();
    });

    var onScroll = function () {
      el.toolbar.classList.toggle("is-stuck", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function fail(message) {
    el.count.textContent = "상품을 불러오지 못했습니다.";
    el.empty.hidden = false;
    el.empty.textContent = message;
  }

  fetch("products.json", { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(function (data) {
      var raw = (data && data.products) || [];
      state.products = raw.map(normalize);

      var newest = state.products.reduce(function (acc, item) {
        return item.date > acc ? item.date : acc;
      }, "");
      state.products.forEach(function (item) {
        item.isNew = Boolean(item.raw["new"]) || (newest && item.date === newest);
      });

      state.products.sort(function (a, b) {
        if (a.date === b.date) return 0;
        return a.date < b.date ? 1 : -1;
      });

      renderTabs();
      render();
      bind();
    })
    .catch(function (error) {
      fail("상품 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요. (" + error.message + ")");
    });
})();

/* Paloma Lending: payment calculator and home value estimator (runs in the browser; nothing is sent to us). */
(function () {
  "use strict";
  var D = window.PALOMA_DATA; if (!D) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n, cents) { return "$" + (Math.round(n * (cents ? 100 : 1)) / (cents ? 100 : 1)).toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }); };
  var num = function (el) { if (!el) return NaN; var v = String(el.value).replace(/[$,%\s]/g, ""); return v === "" ? NaN : parseFloat(v); };

  /* ---------- Census Geocoder (free, keyless). Uses JSONP because the JSON endpoint sends no CORS header. ---------- */
  var cbn = 0;
  function censusLookup(address, done) {
    var name = "palomaGeo" + (++cbn) + "_" + Date.now(), s = document.createElement("script"), finished = false;
    var t = setTimeout(function () { finish(null, "timeout"); }, 12000);
    function finish(data, err) { if (finished) return; finished = true; clearTimeout(t); try { delete window[name]; } catch (e) { window[name] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); done(data, err); }
    window[name] = function (data) { finish(data, null); };
    s.onerror = function () { finish(null, "network"); };
    s.src = "https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress?address=" + encodeURIComponent(address)
      + "&benchmark=Public_AR_Current&vintage=Current_Current&layers=" + encodeURIComponent("Counties,Incorporated Places,Unified School Districts")
      + "&format=jsonp&callback=" + name;
    document.head.appendChild(s);
  }
  function parseMatch(data) {
    var m = data && data.result && data.result.addressMatches && data.result.addressMatches[0]; if (!m) return null;
    var g = m.geographies || {}, first = function (k) { return g[k] && g[k][0] ? g[k][0] : null; };
    var c = first("Counties"), p = first("Incorporated Places"), u = first("Unified School Districts");
    var zip = (m.addressComponents && m.addressComponents.zip) || ((m.matchedAddress || "").match(/(\d{5})\s*$/) || [])[1] || "";
    return { matched: m.matchedAddress, county: c && c.NAME, state: c && c.STATE, place: p && p.NAME, isd: u && u.NAME, zip: zip };
  }
  function placeCode(name) {
    if (!name) return "";
    if (D.tax.places[name]) return D.tax.places[name];
    var w = name.split(" ")[0].toLowerCase();
    return { amarillo: "F", canyon: "G", happy: "X", palisades: "V", timbercreek: "Z", bishop: "Q" }[w] || "other";
  }

  /* ================= Payment calculator ================= */
  var calc = $("#calc");
  if (calc) {
    var f = function (id) { return $("#" + id, calc); };
    var downMode = "pct", taxMode = "usd", lastEst = NaN;
    function toggle(attr, getMode, setMode, field, unitEl, labels) {
      $$("[" + attr + "]", calc).forEach(function (b) {
        b.addEventListener("click", function () {
          var next = b.getAttribute(attr); if (next === getMode()) return;
          var price = num(f("price")), cur = num(f(field));
          if (!isNaN(cur) && !isNaN(price) && price > 0) f(field).value = next === "usd" ? Math.round(price * cur / 100) : +(cur / price * 100).toFixed(3);
          setMode(next);
          $$("[" + attr + "]", calc).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          f(unitEl).textContent = next === "usd" ? "$" : "%";
          f(unitEl).parentNode.classList.toggle("unit-after", next !== "usd");
          f(field).setAttribute("aria-label", labels[next]);
          run();
        });
      });
    }
    toggle("data-down", function () { return downMode; }, function (m) { downMode = m; }, "down", "down-unit", { usd: "Down payment in dollars", pct: "Down payment in percent" });
    toggle("data-tax", function () { return taxMode; }, function (m) { taxMode = m; }, "tax", "tax-unit", { usd: "Annual property taxes in dollars per year", pct: "Property tax rate as a percent of the home price" });

    function setStatus(msg, kind) { var s = f("geo-status"); s.textContent = msg; s.className = "geo-status" + (kind ? " " + kind : ""); }
    function applyGeo(r) {
      if (r.county && D.tax.counties[r.county]) f("county").value = D.tax.counties[r.county];
      var pc = placeCode(r.place); f("city").value = r.place ? (pc === "other" ? "none" : pc) : "none";
      var ic = r.isd && D.tax.isds[r.isd]; if (ic) f("isd").value = ic;
      f("ac").checked = f("city").value === "F";
      syncWater();
    }
    f("lookup").addEventListener("click", function () {
      var a = f("addr").value.trim();
      if (a.length < 6) { setStatus("Enter a street address, city, and ZIP, or choose the county, city, and school district below.", "warn"); f("addr").focus(); return; }
      setStatus("Looking up taxing districts with the U.S. Census Bureau…", "busy");
      f("lookup").disabled = true;
      censusLookup(a, function (data, err) {
        f("lookup").disabled = false;
        var r = parseMatch(data);
        if (err || !r) { setStatus(err ? "We couldn't reach the Census lookup. Choose the county, city, and school district below." : "We couldn't match that address. Check the spelling, or choose the county, city, and school district below.", "warn"); calc.setAttribute("data-geo", "fail"); helper(); return; }
        if (!r.county || !D.tax.counties[r.county]) { setStatus("Matched " + r.matched + (r.county ? " (" + r.county + ")" : "") + ". The estimate only covers Potter and Randall counties, so please enter your taxes above.", "warn"); calc.setAttribute("data-geo", "outside"); helper(); return; }
        applyGeo(r);
        setStatus("Matched " + r.matched + ": " + r.county + ", " + (r.place || "outside city limits") + ", " + (r.isd || "school district not found") + ". Please check these below.", "ok");
        calc.setAttribute("data-geo", "ok");
        helper();
      });
    });
    f("addr").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); f("lookup").click(); } });

    function syncWater() {
      var c = f("county").value;
      f("hpw-label").textContent = c === "P" ? D.tax.units.H.name : D.tax.units.S.name;
      f("pgcd-row").hidden = c !== "P";
      f("srh-row").hidden = c !== "R";
      if (c !== "P") f("pgcd").checked = false;
      if (c !== "R") f("srh").checked = false;
    }
    f("county").addEventListener("change", syncWater);
    f("city").addEventListener("change", function () { f("ac").checked = f("city").value === "F"; });

    function taxLines(value, homestead) {
      var codes = [f("county").value];
      var city = f("city").value; if (city && city !== "none") codes.push(city);
      if (f("ac").checked) codes.push("C");
      codes.push(f("isd").value);
      if (f("hpw").checked) codes.push(f("county").value === "P" ? "H" : "S");
      if (f("pgcd").checked) codes.push("J");
      if (f("srh").checked) codes.push("M");
      return codes.map(function (k) {
        var u = D.tax.units[k], ex = homestead ? u.hs : 0, taxable = Math.max(0, value - ex);
        return { code: k, name: u.name, rate: u.rate, ex: ex, taxable: taxable, tax: taxable * u.rate / 100 };
      });
    }
    /* Address helper: builds the breakdown; only fills the tax field when the visitor clicks "Use this estimate". */
    function helper() {
      var price = num(f("price")), box = f("tax-est");
      if (isNaN(price) || price <= 0) { box.setAttribute("data-ready", "0"); lastEst = NaN; return; }
      var lines = taxLines(price, f("hs").checked), yr = lines.reduce(function (a, l) { return a + l.tax; }, 0), rs = lines.reduce(function (a, l) { return a + l.rate; }, 0);
      var tb = f("tax-rows"); tb.innerHTML = "";
      lines.forEach(function (l) {
        var tr = document.createElement("tr");
        tr.innerHTML = "<th scope=\"row\">" + l.name + "</th><td data-l=\"Rate per $100\">" + l.rate.toFixed(6) + "</td><td data-l=\"Exemption\">" + (l.ex ? "−" + money(l.ex) : "–") + "</td><td data-l=\"Taxable value\">" + money(l.taxable) + "</td><td data-l=\"Yearly tax\">" + money(l.tax) + "</td>";
        tb.appendChild(tr);
      });
      f("tax-total-rate").textContent = rs.toFixed(6); f("tax-total").textContent = money(yr); f("tax-assumed").textContent = money(price);
      box.setAttribute("data-ready", "1"); lastEst = yr;
    }
    f("use-est").addEventListener("click", function () {
      if (isNaN(lastEst)) return;
      if (taxMode !== "usd") $("[data-tax=usd]", calc).click();
      f("tax").value = Math.round(lastEst);
      f("tax-src").textContent = "Filled from the address estimate (tax year 2026). You can change it.";
      run(); f("tax").focus();
    });

    function run() {
      var price = num(f("price")), dv = num(f("down")), rate = num(f("rate")), term = +(($("input[name=term]:checked", calc) || {}).value || 30);
      var tv = num(f("tax")), ins = num(f("ins")), hoa = num(f("hoa")), mi = num(f("mi"));
      var out = $("#calc-out"), ready = !isNaN(price) && price > 0;
      out.setAttribute("data-ready", ready ? "1" : "0");
      helper();
      if (!ready) { $("#res-total").textContent = "–"; $("#res-total-note").textContent = "Enter a home price to start."; return; }
      var down = isNaN(dv) ? 0 : (downMode === "usd" ? dv : price * dv / 100);
      down = Math.min(Math.max(down, 0), price);
      var loan = price - down, pi = NaN;
      if (!isNaN(rate) && rate >= 0 && rate < 30) { var r = rate / 100 / 12, n = term * 12; pi = r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n)); }
      var taxYr = isNaN(tv) ? NaN : (taxMode === "usd" ? tv : price * tv / 100);
      var set = function (id, v, missing) { var el = $("#res-" + id); el.textContent = isNaN(v) ? missing : money(v, 1); el.classList.toggle("muted", isNaN(v)); };
      set("pi", pi, "Enter a rate"); set("tax", taxYr / 12, "Not entered");
      set("ins", isNaN(ins) ? NaN : ins / 12, "Not entered"); set("hoa", hoa, "Not entered"); set("mi", mi, "Not entered");
      var z = function (v) { return isNaN(v) ? 0 : v; };
      var total = z(pi) + z(taxYr / 12) + z(ins / 12) + z(hoa) + z(mi);
      $("#res-total").textContent = total > 0 ? money(total, 1) : "–";
      var miss = [];
      if (isNaN(pi)) miss.push("principal and interest (enter a rate)");
      if (isNaN(taxYr)) miss.push("property taxes"); if (isNaN(ins)) miss.push("insurance");
      $("#res-total-note").textContent = miss.length ? "Doesn't include " + miss.join(", ") + " yet." : "Estimated monthly total for illustration only.";
      $("#res-loan").textContent = money(loan) + " loan, " + money(down) + " down (" + (down / price * 100).toFixed(1) + "%), " + term + "-year term.";
    }
    f("tax").addEventListener("input", function () { f("tax-src").textContent = ""; });
    $$("input,select", calc).forEach(function (el) { el.addEventListener(el.type === "checkbox" || el.type === "radio" || el.tagName === "SELECT" ? "change" : "input", run); });
    f("down-unit").parentNode.classList.add("unit-after");
    syncWater(); run();
  }

  /* ================= Home value estimator ================= */
  var hv = $("#hv");
  if (hv) {
    var g = function (id) { return $("#" + id, hv); };
    var geo = null;
    function hvStatus(msg, kind) { var s = g("hv-status"); s.textContent = msg; s.className = "geo-status" + (kind ? " " + kind : ""); }
    g("hv-lookup").addEventListener("click", function () {
      var a = g("hv-addr").value.trim(); if (a.length < 6) { hvStatus("Address is optional. You can also just enter a ZIP code below.", "warn"); return; }
      hvStatus("Finding your ZIP code and county with the U.S. Census Bureau…", "busy");
      censusLookup(a, function (data, err) {
        var r = parseMatch(data);
        if (err || !r) { hvStatus("We couldn't match that address. Enter your ZIP code below instead.", "warn"); return; }
        geo = r; if (r.zip) g("hv-zip").value = r.zip;
        hvStatus("Matched " + r.matched + (r.county ? " (" + r.county + ")" : "") + ".", "ok"); est();
      });
    });
    g("hv-addr").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); g("hv-lookup").click(); } });

    var COND = { work: [0.80, "Needs significant work"], fair: [0.92, "Some updates needed"], avg: [1.0, "Average, well kept"], updated: [1.07, "Updated"], new: [1.12, "Like new"] };
    function est() {
      var zip = (g("hv-zip").value || "").trim(), sq = num(g("hv-sqft")), yb = num(g("hv-year")), cond = g("hv-cond").value;
      var out = $("#hv-out");
      if (isNaN(sq) || sq < 300 || sq > 15000) { out.setAttribute("data-ready", "0"); return; }
      var V = D.value, basis, spread = 0.20, z = V.zip[zip];
      if (z && z.ok) basis = { ppsf: z.ppsf, label: "ZIP " + zip, n: z.active };
      else if (geo && geo.county && V.county[geo.county]) { basis = { ppsf: V.county[geo.county].ppsf, label: geo.county, n: V.county[geo.county].active }; spread = 0.25; }
      else { basis = { ppsf: V.metro.ppsf, label: V.metro.name, n: V.metro.active }; spread = 0.25; }
      var m = COND[cond] ? COND[cond][0] : 1, age = 1;
      var nowY = 2026;
      if (!isNaN(yb) && yb > 1850 && yb <= nowY + 1) { var a = nowY - yb; age = a <= 5 ? 1.05 : a >= 60 ? 0.95 : 1; }
      var mid = sq * basis.ppsf * m * age;
      var round = function (n) { return Math.round(n / 5000) * 5000; };
      var lo = round(mid * (1 - spread)), hi = round(mid * (1 + spread));
      out.setAttribute("data-ready", "1");
      $("#hv-range").textContent = money(lo) + " – " + money(hi);
      $("#hv-basis").textContent = basis.label + ": median asking price of $" + basis.ppsf + " per sq ft across " + basis.n + " active listings, " + V.month + ".";
      $("#hv-math").textContent = sq.toLocaleString("en-US") + " sq ft × $" + basis.ppsf + " × " + m.toFixed(2) + " condition" + (age !== 1 ? " × " + age.toFixed(2) + " age" : "") + " = about " + money(round(mid)) + ", shown as a ±" + Math.round(spread * 100) + "% range.";
      $("#hv-note-zip").hidden = !(zip && (!z || !z.ok));
    }
    $$("input,select", hv).forEach(function (el) { el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () { if (el.id === "hv-zip") geo = geo && geo.zip === el.value ? geo : null; est(); }); });
    est();
  }
})();

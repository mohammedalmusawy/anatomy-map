// 🌿 الهوية الهادئة (معاينة 29/10/2026): تكبير/تصغير الخط (يتذكّر)، «↩️ كمّل من وين وقفت»، التقدّم من الاختبارات،
// تبويبات المادة [نظري | عملي] وتبويبات المحاضرة [اقرأ | اسمع | اختبر نفسك | المصطلحات | الملف]، وشريط تقدّم القراءة.
// كلشي بجهاز الطالب بس (localStorage بأسماء t:…)، وما ينرسل شي.
(function () {
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("t:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("t:" + k, JSON.stringify(v)); } catch (e) {} },
  };
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ── 🌙 الوضع الليلي: اختياري بزر، ويتذكّر (الافتراضي فاتح) ──
  // 30/10: لون شريط المتصفح (theme-color) يتبع الوضع الفعلي للصفحة (فاتح افتراضياً، داكن بـ 🌙) — مو وضع الجهاز
  const themeColor = (t) => {
    const ms = [...document.querySelectorAll('meta[name="theme-color"]')];
    const m = ms[0] || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "theme-color" }));
    ms.slice(1).forEach((x) => x.remove()); m.removeAttribute("media");
    m.setAttribute("content", t === "dark" ? "#151419" : "#FBF8F1");
  };
  const setTheme = (t) => { if (t === "dark") document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; themeColor(t); };
  setTheme(LS.get("theme", "light"));
  document.addEventListener("click", (ev) => {
    if (!ev.target.closest("[data-theme-toggle]")) return;
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; LS.set("theme", t); setTheme(t);
  });

  // ── 🎓 أقسام الطلاب (بالمعاينة: زر «زائر / طالب» للعرض؛ بالموقع الحقيقي الدور من الجلسة) ──
  // 🌿 v3 حي (29/10): برا /preview/ الدور من جلسة الطالب الحقيقية (t:acct-session) أو «👁️ شوف كطالب»، والبوابة من settings.gate
  // (staffdoor.js هو اللي يقفل فعلاً لما تنفتح). البوابة مطفية ← ولا قفل ولا نافذة كود.
  const LIVE = !/\/preview\//.test(location.pathname);
  if (LIVE) document.documentElement.dataset.live = "1";
  const alive = (x) => !!(x && x.user && (x.refresh_token || (x.expires_at && x.expires_at * 1000 > Date.now())));
  const sess = (() => { try { const x = JSON.parse(localStorage.getItem("t:acct-session") || "null"); return alive(x) && ((x.user.app_metadata || {}).role === "student") ? x : null; } catch (e) { return null; } })();
  // (69) معاينة الطاقم: student/visitor ("1" = طالب) — تنحسب بس إذا جلسة طاقم صالحة (نفس فحص staffSession بـ staffdoor.js)،
  // وبرا لوحة الإدارة؛ وإلا قيمة قديمة باقية ما تغيّر شي (الموقع مثل main بالضبط للزائر والطالب).
  const staffOk = () => {
    let ref = "spjkntrwxfyydniklfxh"; try { ref = new URL((window.STUDY_CLOUD || {}).url).hostname.split(".")[0]; } catch (e) { /* */ }
    const k = `sb-${ref}-auth-token`, rd = (st) => { try { return JSON.parse(st.getItem(k) || "null"); } catch (e) { return null; } };
    let x = rd(localStorage); if (!alive(x)) x = rd(sessionStorage);
    return alive(x) && ((x.user.app_metadata || {}).role || "") !== "student";
  };
  const pv = (() => {
    if (/\/admin\/(?:index\.html)?$/.test(location.pathname)) return null;
    let v = null; try { v = localStorage.getItem("t:staff-view"); } catch (e) { return null; }
    return v && staffOk() ? (v === "visitor" ? "visitor" : "student") : null;
  })();
  const liveRole = () => { if (pv === "visitor") return "visitor"; if (sess || pv === "student") return "student"; return "visitor"; };
  const role = LIVE ? liveRole() : LS.get("pv-role", "visitor"); document.body.dataset.role = role;
  $$("[data-name-only]").forEach((el) => { el.hidden = role !== "student"; });
  $$("[data-visitor-only]").forEach((el) => { el.hidden = role === "student"; });
  if (LIVE && sess) {   // «أهلاً، <الاسم>» — 70: من اسم الطالب الحقيقي (account.js يحفظ الاسم الأول بـ t:acct-name)، والجلسة احتياط
    const md = sess.user.user_metadata || {};
    let nm = ""; try { nm = String(localStorage.getItem("t:acct-name") || ""); } catch (e) { /* */ }
    nm = String(nm || md.full_name || md.name || "").replace(/[<>]/g, "").trim().split(/\s+/)[0].slice(0, 40);
    if (nm) $$("[data-hello]").forEach((el) => { el.textContent = `أهلاً، ${nm} 👋`; });
  }
  // 🔗 رابط الدخول المباشر من لوحة الطلاب (…/?code=RAD-…) ← شاشة الدخول بنفس الكود
  try {
    const qc = new URLSearchParams(location.search).get("code"), man0 = document.querySelector('link[rel="manifest"]');
    if (LIVE && qc && man0 && !/\/login\/(index\.html)?$/.test(location.pathname) && !/\/admin\//.test(location.pathname)) {
      location.replace(new URL("login/?code=" + encodeURIComponent(qc), new URL(".", man0.href)).href); return;
    }
  } catch (e) {}
  let gateOn = LIVE && (document.documentElement.dataset.gate === "on" || pv === "visitor");
  const applyGate = () => {
    $$("[data-gate-href]").forEach((a) => {   // «📚 ادخل لمحاضراتك»: البوابة مطفية ← المحاضرات مباشرة؛ مفتوحة والزائر بلا كود ← الدخول بالكود
      if (!a.dataset.offHref) a.dataset.offHref = a.getAttribute("href");
      a.setAttribute("href", gateOn && role !== "student" ? a.dataset.gateHref : a.dataset.offHref);
    });
  };
  applyGate();
  if (LIVE && window.Net && window.Net.on && window.Net.settings) Promise.resolve(window.Net.settings()).then((S) => {
    gateOn = !!(S && S.gate && S.gate.on) || pv === "visitor";
    if (gateOn) document.documentElement.dataset.gate = "on"; else delete document.documentElement.dataset.gate;
    applyGate();
  }).catch(() => {});
  if (!LIVE) document.addEventListener("click", (ev) => {
    const r = ev.target.closest("[data-role-set]"); if (r) { LS.set("pv-role", r.dataset.roleSet); location.reload(); return; }
    const l = ev.target.closest("[data-locked]");
    if (!l || document.body.dataset.role === "student") return;
    ev.preventDefault();
    const dlg = $("#gatedlg"); if (!dlg) return;
    $("#gatego", dlg).href = $("#gatego", dlg).dataset.base + "?next=" + encodeURIComponent(new URL(l.getAttribute("href") || "", location.href).pathname);
    dlg.hidden = false; $("#gatego", dlg).focus();
  });
  // صفحة لطلابنا انفتحت مباشرة بدون كود ← نفس النافذة، و«تمام» يرجّعه للرئيسية (المعاينة بس؛ بالحي staffdoor.js)
  if (!LIVE && document.body.dataset.gated && role !== "student" && $("#gatedlg")) {
    const dlg = $("#gatedlg"), go = $("#gatego", dlg);
    go.href = go.dataset.base + "?next=" + encodeURIComponent(location.pathname);
    const cl = $("[data-close]", dlg); cl.textContent = "‹ رجوع للرئيسية";
    cl.addEventListener("click", () => { location.href = go.dataset.base.replace(/login\/$/, "home/"); });
    dlg.hidden = false;
  }
  document.addEventListener("click", (ev) => { const d = ev.target.closest("#gatedlg"); if (d && (ev.target === d || ev.target.closest("[data-close]"))) d.hidden = true; });
  // 📱 كيبورد: Esc = نفس «تمام»، Tab يدور داخل النافذة بس، والتركيز يرجع للزر اللي فتحها
  let gateFrom = null;
  document.addEventListener("focusin", (ev) => { const d = $("#gatedlg"); if (d && d.hidden && !d.contains(ev.target)) gateFrom = ev.target; });
  document.addEventListener("keydown", (ev) => {
    const tr = $(".gatedlg.tour");   // جولة «مساحتي»: Esc يسدها حتى لو التركيز طلع منها بالماوس
    if (ev.key === "Escape" && tr && !tr.contains(ev.target)) { const k = $("[data-skip]", tr); if (k) k.click(); return; }
    const d = $("#gatedlg"); if (!d || d.hidden) return;
    if (ev.key === "Escape") { ev.preventDefault(); const c = $("[data-close]", d); if (document.body.dataset.gated && document.body.dataset.role !== "student") c.click(); else { d.hidden = true; if (gateFrom && gateFrom.focus) gateFrom.focus(); } return; }
    if (ev.key === "Tab") {
      const f = $$("a[href],button", d); if (!f.length) return;
      const i = f.indexOf(document.activeElement); ev.preventDefault();
      f[i < 0 ? 0 : (i + (ev.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  new MutationObserver(() => { const d = $("#gatedlg"); if (d && !d.hidden && !d.contains(document.activeElement)) $("#gatego", d).focus(); })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  if ($("#gatedlg") && !$("#gatedlg").hidden) $("#gatego").focus();

  // ── حجم الخط: 4 درجات، يتذكّر اختيار الطالب ──
  const SIZES = [0.92, 1, 1.1, 1.22];
  let fs = LS.get("fs", 1);
  const applyFs = () => document.documentElement.style.setProperty("--fs", SIZES[fs] || 1);
  applyFs();
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-fs]"); if (!b) return;
    fs = Math.max(0, Math.min(SIZES.length - 1, fs + +b.dataset.fs)); LS.set("fs", fs); applyFs();
  });

  // ── التقدّم: نسبة محاضرات المادة اللي اختبرها (من t:progress اللي يكتبها tools.js) ──
  const prog = LS.get("progress", {});
  $$("[data-quiz]").forEach((el) => { if (prog[el.dataset.quiz]) el.classList.add("is-done"); });
  $$("[data-quizzes]").forEach((el) => {
    const qs = JSON.parse(el.dataset.quizzes), done = qs.filter((q) => prog[q]).length;
    const pct = qs.length ? Math.round((done / qs.length) * 100) : 0;
    const bar = $(".pbar i", el), lab = $(".pct", el);
    if (bar) bar.style.width = pct + "%";
    if (lab) lab.textContent = done ? `${pct}% · اختبرت ${done} من ${qs.length}` : `${qs.length} محاضرة`;
  });
  $$(".lcard[data-quiz]").forEach((el) => {
    const p = prog[el.dataset.quiz], d = $(".done", el);
    if (p && d) { d.hidden = false; d.textContent = `✓ اختبرتها · ${p.best}%`; }
  });

  // ── ↩️ كمّل من وين وقفت (v3b: نفس البطاقة بالرئيسية وصفحة المحاضرات + شريط تقدّم «القسم n من N») ──
  const page = document.body.dataset.lecture && JSON.parse(document.body.dataset.lecture);
  const secmap = LS.get("pv-secs", {});
  if (page) {
    const prevSec = (secmap[page.url] || 0);
    LS.set("last", Object.assign(page, { t: Date.now(), tab: (location.hash || "#read").slice(1), sec: prevSec }));
    LS.set("lastlec", LS.get("last", null));   // نسخة ثابتة: tools.js يكتب t:last بصفحات الاختبار (بلا عنوان المادة)
  }
  const man = document.querySelector('link[rel="manifest"]'), base = man ? new URL(".", man.href).href : document.baseURI;
  const resumeHTML = (x, sample) => {
    const pct = x.secs ? Math.max(4, Math.round(((x.sec || 0) / x.secs) * 100)) : 0;
    const tab = { read: "اقرأ", listen: "اسمع", quiz: "اختبر نفسك", terms: "المصطلحات", file: "الملف" }[x.tab] || "";
    return `<span class="rt"><small>كمّل من وين وقفت${sample ? ' <span class="pvtag">مثال</span>' : ""}</small><b>${esc(x.title)}</b><small>${esc(x.sub)}${tab ? " · " + tab : ""}</small>` +
      (x.secs ? `<span class="pbar" role="progressbar" aria-label="تقدّمك بالمحاضرة" aria-valuemin="0" aria-valuemax="${x.secs}" aria-valuenow="${x.sec || 0}"><i style="width:${pct}%"></i></span>` +
        `<small class="pn">القسم ${x.sec || 1} من ${x.secs}</small>` : "") + `</span><span class="go">كمّل ‹</span>`;
  };
  const okLast = (v) => v && v.url && /^(preview\/)?learn\/[^/]+\/(theory|practical)\/\d+\/$/.test(v.url) && v.title && v.sub;
  let last = LS.get("last", null);
  if (LIVE) { const ll = LS.get("lastlec", null); if (!okLast(last) && okLast(ll)) last = ll; if (okLast(last)) last = Object.assign({}, last, { url: last.url.replace(/^preview\//, "") }); }
  const res = $("#resume");
  if (res && (role === "student" || LIVE)) {   // بالحي: أي أحد عنده آخر محاضرة بجهازه (بلا «مثال»)
    const ok = okLast(last);
    let x = ok ? Object.assign({}, last, { sec: secmap[last.url] || secmap["preview/" + last.url] || last.sec || 0 }) : null, sample = false;
    if (!x && res.dataset.sample && !LIVE) { try { x = JSON.parse(res.dataset.sample); sample = true; } catch (e) {} }
    if (x) { res.href = new URL(x.url + (x.tab && x.tab !== "read" ? "#" + x.tab : ""), base).href; res.innerHTML = resumeHTML(x, sample); res.hidden = false; }
  }
  // صفحة المحاضرة: أبعد قسم وصله (قراءة أو استماع) ← «القسم n من N»
  if (page && page.secs) {
    const mark = (n) => { if (n > (secmap[page.url] || 0)) { secmap[page.url] = n; LS.set("pv-secs", secmap); const l = LS.get("last", {}); if (l.url === page.url) { l.sec = n; LS.set("last", l); } } };
    const secs = $$(".read section[data-sec]");
    if ("IntersectionObserver" in window && secs.length) {
      const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) mark(secs.indexOf(en.target) + 1); }), { rootMargin: "0px 0px -60% 0px" });
      secs.forEach((x) => io.observe(x));
    }
    $$(".lsec").forEach((d, i) => d.addEventListener("toggle", () => { if (d.open) mark(i + 1); }));
  }

  // ── التبويبات ──
  function tabs(box, key, def) {
    const btns = $$("[role=tab]", box), panels = btns.map((b) => document.getElementById(b.getAttribute("aria-controls")));
    const show = (id, push) => {
      btns.forEach((b, i) => { const on = b.dataset.tab === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; panels[i].hidden = !on; });
      if (key) LS.set(key, id);
      if (push) history.replaceState(null, "", "#" + id);
      if (page) LS.set("last", Object.assign(LS.get("last", {}), { tab: id }));
    };
    box.addEventListener("click", (ev) => { const b = ev.target.closest("[role=tab]"); if (b) show(b.dataset.tab, !key); });
    box.addEventListener("keydown", (ev) => {   // الأسهم بين التبويبات (RTL: اليمين = السابق)
      const i = btns.indexOf(document.activeElement); if (i < 0) return;
      const vert = getComputedStyle(box).flexDirection === "column";   // 🖥️ عمود جانبي: الأسهم فوق/جوّه
      const d = ev.key === "ArrowLeft" || (vert && ev.key === "ArrowDown") ? 1 : ev.key === "ArrowRight" || (vert && ev.key === "ArrowUp") ? -1 : 0;
      const n = ev.key === "Home" ? btns[0] : ev.key === "End" ? btns[btns.length - 1] : d ? btns[(i + d + btns.length) % btns.length] : null;
      if (!n) return; n.focus(); n.click(); ev.preventDefault();
    });
    return show;
  }
  // المادة: [نظري | عملي] — يتذكّر آخر اختيار
  // v3: الرابط يگدر يختار التبويب (#xray، #ct …) — «‹ الأطلس» من صفحة منطقة يرجّعه لنفس الجهاز
  const st = $("#stabs");
  if (st) {
    const show = tabs(st, "stab:" + st.dataset.subject), hk = decodeURIComponent(location.hash.slice(1)), k = LS.get("stab:" + st.dataset.subject, null);
    show($(`[data-tab="${hk}"]`, st) ? hk : k && $(`[data-tab="${k}"]`, st) ? k : st.dataset.def);
    addEventListener("hashchange", () => { const x = location.hash.slice(1); if ($(`[data-tab="${x}"]`, st)) { show(x); const av = $("#aview"); if (av) av.querySelector('[data-av="body"]').click(); } });
  }
  // v3: الأطلس [🦴 حسب الجسم | 🩺 حسب العَرَض] بنفس الصفحة (بدون تنقّل)؛ #sx يفتح «حسب العَرَض»
  const av = $("#aview");
  if (av) {
    const btns = $$("[data-av]", av);
    const pick = (v, push) => {
      btns.forEach((b) => { const on = b.dataset.av === v; b.setAttribute("aria-selected", on); document.getElementById(b.getAttribute("aria-controls")).hidden = !on; });
      if (push) history.replaceState(null, "", v === "sx" ? "#sx" : location.pathname + location.search);
    };
    av.addEventListener("click", (ev) => { const b = ev.target.closest("[data-av]"); if (b) pick(b.dataset.av, true); });
    pick(location.hash === "#sx" ? "sx" : "body");
    // 30/10: «حسب العَرَض» يتذكّر الجهاز والعَرَض المفتوحين (sessionStorage) ← الرجوع من الحالة يلگاهن مثل ما چانن
    const sxp = $("#av-sx");
    if (sxp) {
      const ds = $$("details", sxp), K = "t:atlas-sx";
      try { JSON.parse(sessionStorage.getItem(K) || "[]").forEach((i) => { if (ds[i]) ds[i].open = true; }); } catch (e) {}
      sxp.addEventListener("toggle", () => { try { sessionStorage.setItem(K, JSON.stringify(ds.map((d, i) => (d.open ? i : -1)).filter((i) => i >= 0))); } catch (e) {} }, true);
    }
  }
  // المحاضرة: التبويب من الرابط (#read #listen #quiz #terms #file)، والروابط القديمة (#listen و#s3 من الـ PDF) تفتح «اسمع» على نفس القسم
  const lt = $("#ltabs");
  if (lt) {
    const show = tabs(lt, null);
    const h = decodeURIComponent(location.hash.slice(1));
    const ids = $$("[role=tab]", lt).map((b) => b.dataset.tab);
    if (ids.includes(h)) show(h);
    else if (h && document.getElementById(h) && document.getElementById(h).closest("#p-listen")) {
      show("listen"); const d = document.getElementById(h); if (d.tagName === "DETAILS") d.open = true; setTimeout(() => d.scrollIntoView({ block: "start" }), 50);
    } else show(ids.includes("read") ? "read" : ids[0]);
    window.addEventListener("hashchange", () => { const x = location.hash.slice(1); if (ids.includes(x)) show(x); });
  }
  // [النص | السلايدات] داخل «اقرأ»
  $$(".seg").forEach((seg) => seg.addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-v]"); if (!b) return;
    $$("button", seg).forEach((x) => x.setAttribute("aria-pressed", x === b));
    $$("[data-view]", seg.closest(".tpanel") || seg.parentElement).forEach((v) => { v.hidden = v.dataset.view !== b.dataset.v; });
    LS.set("readv", b.dataset.v);
  }));
  const rv = LS.get("readv", "text"); if (rv !== "text") $$(`.seg button[data-v="${rv}"]`).forEach((b) => b.click());   // ⚡ «النص» هو الافتراضي بالـ HTML

  // ── شريط تقدّم القراءة (خفيف) ──
  const bar = $(".rprog i");
  if (bar) {
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 0) + "%"; };
    addEventListener("scroll", upd, { passive: true }); requestAnimationFrame(() => setTimeout(upd, 0));   // ⚡ بلا تخطيط إجباري وقت التحميل
  }

  // ═════ 📱 الأجهزة (29/10): كيبورد ولمس ═════
  // تخطَّ للمحتوى (أول Tab) — يفيد بالمحاضرة اللي بيها مئات المصطلحات المنقّطة
  const h1 = $("h1");
  if (h1 && !$(".skip")) {
    h1.id = h1.id || "main"; h1.tabIndex = -1;
    document.body.insertAdjacentHTML("afterbegin", `<a class="skip" href="#${h1.id}">تخطَّ للمحتوى</a>`);
  }
  // المصطلح المنقّط: أول مرة بس ينوصل له بـ Tab (الباقي بالماوس/اللمس) حتى الكيبورد ما يمر على 400 كلمة
  let dq = 0;
  const dedupe = () => {   // ⚡ (v3 حي) دفعات وقت الفراغ
    dq = 0; const seen = new Set(), all = $$(".tm[data-k]"); let i = 0;
    const step = () => { const t0 = performance.now(); for (; i < all.length && performance.now() - t0 < 12; i++) { const t = all[i], k = t.dataset.k, ti = t.getAttribute("tabindex");
      if (seen.has(k)) { if (ti !== "-1") t.setAttribute("tabindex", "-1"); } else { seen.add(k); if (ti !== "0") t.setAttribute("tabindex", "0"); } }
      if (i < all.length) (window.requestIdleCallback ? requestIdleCallback(step, { timeout: 1200 }) : setTimeout(step, 30)); };
    step();
  };
  // ⚡ (v3 حي) dedupe ينادى من آخر tidyTerms (مراقب واحد مجدول وقت الفراغ بدل مراقبين بكل إضافة)
  // صور الحالات: تنفتح بالكيبورد (Enter/مسافة)، والتركيز يروح لزر الإغلاق ويرجع للصورة
  let lbFrom = null;
  $$(".case .xi").forEach((x) => {
    x.tabIndex = 0; x.setAttribute("role", "button");
    const img = $("img", x); x.setAttribute("aria-label", "كبّر الصورة" + (img && img.alt ? ": " + img.alt : ""));
    const w = img && +img.getAttribute("width"), h = img && +img.getAttribute("height");
    if (w && h) { x.style.maxWidth = `min(100%, calc(${innerWidth < 640 ? 60 : 68}vh * ${(w / h).toFixed(4)}))`; x.style.marginInline = "auto"; }   // الصورة كلها بالشاشة
  });
  document.addEventListener("keydown", (ev) => {
    const x = ev.target.closest && ev.target.closest(".case .xi");
    if (x && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); lbFrom = x; x.click(); }
  });
  document.addEventListener("click", (ev) => { const x = ev.target.closest && ev.target.closest(".case .xi"); if (x) lbFrom = x; }, true);
  new MutationObserver((ms) => ms.forEach((m) => {
    m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains("lb")) { n.setAttribute("role", "dialog"); n.setAttribute("aria-modal", "true"); const c = $(".x", n); if (c) c.focus(); } });
    m.removedNodes.forEach((n) => { if (n.classList && n.classList.contains("lb") && lbFrom) { lbFrom.focus(); } });
  })).observe(document.body, { childList: true });
  // 🤖 العائم: يتنحّى وقت النزول بالقراءة ويرجع وقت الصعود/آخر الصفحة، ويختفي وقت الكتابة (كيبورد الموبايل)
  const fab = $(".fab");
  if (fab) {
    let y0 = scrollY, idle = 0;
    // (52b، 30/10) ما يقعد فوق محتوى: لما يوقف التمرير نفحص شنو تحته (5 نقاط)؛ إذا بطاقة/زر/نص ← يتنحّى، وإذا فراغ (آخر الصفحة) ← يطلع
    const SOLID = "a,button,input,textarea,select,label,summary,img,svg,figure,video,canvas,table,p,li,h1,h2,h3,h4,h5,h6,blockquote,pre,.big,.ccard,.card,.task,.note,.timer,.mdet,.lxc,article,.case,.cbtn,.chip2,.go2,.tm,.ls";
    const covers = () => {
      const b = fab.getBoundingClientRect(); if (!b.width) return false;
      const bot = innerHeight - (parseFloat(getComputedStyle(fab).bottom) || 0);   // مكانه الطبيعي (بلا تنحّي/حركة)
      const r = { left: b.left, right: b.right, top: bot - b.height, bottom: bot };
      const pts = [[r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
      return pts.some(([x, y]) => (document.elementsFromPoint ? document.elementsFromPoint(x, y) : []).some((el) => !fab.contains(el) && el.closest && el.closest(SOLID) && !el.closest(".nnav,.nmob,.fab")));
    };
    const settle = () => { const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 8; fab.classList.toggle("tuck", !end && covers()); };
    addEventListener("scroll", () => {
      const y = scrollY, end = y + innerHeight >= document.documentElement.scrollHeight - 120;
      clearTimeout(idle); idle = setTimeout(settle, 180);
      if (Math.abs(y - y0) < 8) return;
      if (y > y0 && y > 160 && !end) fab.classList.add("tuck"); y0 = y;   // (52b) الصعود ما يطلّعه فوق محتوى — settle يقرر (بلا رمشة)
    }, { passive: true });
    addEventListener("resize", () => { clearTimeout(idle); idle = setTimeout(settle, 180); });
    addEventListener("load", () => setTimeout(settle, 300));
    document.addEventListener("load", (ev) => { if (ev.target && ev.target.tagName === "IMG") { clearTimeout(idle); idle = setTimeout(settle, 250); } }, true);   // صور الأطلس تكبّر الصفحة
    setTimeout(settle, 600);
    if ("MutationObserver" in window) { let mt = 0; new MutationObserver(() => { clearTimeout(mt); mt = setTimeout(settle, 250); }).observe(document.body, { childList: true, subtree: true }); }
    document.addEventListener("focusin", (ev) => { if (ev.target.matches("input,textarea,select,[contenteditable]")) fab.classList.add("tuck"); });
    document.addEventListener("focusout", (ev) => { if (ev.target.matches("input,textarea,select,[contenteditable]")) fab.classList.remove("tuck"); });
    fab.addEventListener("focus", () => fab.classList.remove("tuck"));
  }

  // ═════ v3b (مراجعتين مستقلتين 29/10) ═════
  // 🗑️ 70 (مسودة): زر «اطلب كودك» وزر البوت انشالوا (بداله «نسيت الكود؟ راسل المشرف» بالقوالب).

  // 🔗 روابط تكتبها سكربتات الموقع (البحث، المساعد، أدوات الطالب) للصفحات الحية ← نسخة المعاينة (preview/map.json)
  const PRE = LIVE ? base : new URL("preview/", base).href;
  let MAPJ = null;
  const remapHref = (a) => {
    if (!MAPJ || !a.href || a.dataset.pvmap) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !u.href.startsWith(base) || (!LIVE && u.href.startsWith(PRE))) return;
    let rel = u.pathname.slice(new URL(base).pathname.length).replace(/index\.html$/, "");
    const to = MAPJ[rel];
    if (to == null) return;
    const [p, h] = to.split("#");
    a.href = new URL(p, base).href + u.search + (u.hash || (h ? "#" + h : ""));
    a.dataset.pvmap = "1";
  };
  const remapAll = (root) => $$("a[href]", root).forEach(remapHref);
  fetch(LIVE ? new URL("assets/v3-map.json", base) : new URL("map.json", PRE)).then((r) => (r.ok ? r.json() : null)).then((j) => { MAPJ = j; remapAll(document); }).catch(() => {});
  document.addEventListener("click", (ev) => { const a = ev.target.closest && ev.target.closest("a[href]"); if (a) remapHref(a); }, true);

  // 🔎 نتائج البحث: الحالة و«أعراض الحالة» نفس الرابط ← نتيجة وحدة
  const sr = $("#sr");
  if (sr) new MutationObserver(() => {
    const seen = new Set(); let n = 0;
    $$("a.sres", sr).forEach((a) => { const k = a.getAttribute("href"); if (seen.has(k)) a.remove(); else { seen.add(k); n++; } });
    const sn = $("#sn"); if (sn && /^\d+ نتيجة/.test(sn.textContent) && sn.textContent !== `${n} نتيجة`) sn.textContent = `${n} نتيجة`;
    remapAll(sr);
  }).observe(sr, { childList: true });

  // 🔤 التنقيط: لا تنقيط داخل العناوين (اسم الحالة، عناوين الأقسام)، والمصطلح يتنقّط أول مرة بكل قسم بس
  const HEAD = "h1,h2,h3,summary,.cmpt,.gh,.h1en";
  const unmark = (t) => { const s = document.createElement("span"); s.className = "noterm"; s.textContent = t.textContent; t.replaceWith(s); };
  let tq = 0;
  const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 30));
  const tidyTerms = () => {
    tq = 0;
    // ⚡ (v3 حي) نجمع شنو ينشال أول (قراءة بس)، وبعدين نشيله دفعات صغيرة وقت الفراغ (كانت مهمتين طويلة ~150ms بالمحاضرات الطويلة على الموبايل)
    const ops = [];
    $$(HEAD.split(",").map((h) => h + " .tm[data-k]").join(",")).forEach((t) => { if (!t.classList.contains("demo") && !t.closest(".tod")) ops.push(t); });
    $$(".read section, .lsec, article.case, .step, .rich, .term, .q").forEach((box) => {
      const seen = new Set();
      $$(".tm[data-k]", box).forEach((t) => { if (seen.has(t.dataset.k)) ops.push(t); else seen.add(t.dataset.k); });
    });
    const step = () => { const t0 = performance.now(); while (ops.length && performance.now() - t0 < 12) { const t = ops.pop(); if (t.isConnected && t.classList.contains("tm")) unmark(t); } if (ops.length) idle(step); else idle(dedupe); };
    idle(step);
  };
  new MutationObserver((ms) => { if (!tq && ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1))) tq = setTimeout(() => idle(tidyTerms), 250); })
    .observe(document.body, { childList: true, subtree: true });
  document.addEventListener("listen:ready", () => setTimeout(tidyTerms, 600));

  // 🔠 الإنكليزي بالعناوين: lang="en" حتى يتقطّع صح (hyphens) بدل ما ينكسر وسط الكلمة
  $$(".en, bdi, .h1-en, .h1en, .te").forEach((x) => { if (!x.lang && !/[؀-ۿ]/.test(x.textContent)) x.lang = "en"; });

  // 📖 المصطلحات: 24 بطاقة أول، وبعدها «عرض المزيد» + تحميل تدريجي وقت التمرير (الصفحة كانت ~75 ألف بكسل)
  const tl = $("#tl");
  if (tl) {
    const STEP = 24; let shown = STEP;
    const more = document.createElement("button"); more.type = "button"; more.className = "cbtn ghost tmore"; tl.after(more);
    const apply = () => {
      const cards = $$("article.term", tl);
      cards.forEach((c, i) => { c.hidden = i >= shown; });
      const left = Math.max(0, cards.length - shown);
      more.hidden = !left; more.textContent = `عرض المزيد (${left})`;
    };
    new MutationObserver(() => { shown = STEP; apply(); }).observe(tl, { childList: true });
    more.addEventListener("click", () => { shown += STEP * 2; apply(); });
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { if (es[0].isIntersecting && !more.hidden) { shown += STEP; apply(); } }, { rootMargin: "600px 0px" }).observe(more);
    apply();
  }

  // المصطلحات: عنوان البحث يختفي وقت الشريط لاصق (يوفّر مساحة بالموبايل)
  const tst = $(".tsticky");
  if (tst) addEventListener("scroll", () => { tst.classList.toggle("stuck", tst.getBoundingClientRect().top <= 1 && scrollY > tst.offsetTop - 8); }, { passive: true });

  // 🔍 بحث ظاهر يفلتر قائمة الصفحة نفسها (الملوّنة) — Enter يروح للبحث العام
  $$("form.psearch[data-filter]").forEach((f) => {
    const inp = $("input", f), sel = f.dataset.filter, cnt = document.createElement("p");
    cnt.className = "hint"; cnt.setAttribute("aria-live", "polite"); f.after(cnt);
    const nrm = (x) => String(x).toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
    inp.addEventListener("input", () => {
      const q = nrm(inp.value.trim()); document.body.classList.toggle("filtering", !!q);
      let n = 0;
      $$(sel).forEach((it) => { const on = !q || nrm(it.textContent).includes(q); it.hidden = !on; if (on) n++; });
      $$(".conlist .list").forEach((l) => { const any = $$(".item:not([hidden])", l).length; l.hidden = !any; const h = l.previousElementSibling; if (h && h.matches("h2.gh")) h.hidden = !any; });
      cnt.textContent = q ? (n ? `${n} نتيجة بهالصفحة · Enter للبحث بكل الموقع` : "ماكو بهالصفحة — اضغط «بحث» تدوّر بكل الموقع") : "";
    });
  });

  // 📝 نتيجة الاختبار: «📕 أخطائي» ظاهرة (السؤال + الصحيح + ليش) بدل زر «أعد» بس، وكلام أوضح
  const wrongNow = [];
  document.addEventListener("quiz:answer", (ev) => { const d = ev.detail || {}; if (d.q && !d.ok && !wrongNow.includes(d.q)) wrongNow.push(d.q); if (d.q && d.ok) { const i = wrongNow.indexOf(d.q); if (i >= 0) wrongNow.splice(i, 1); } });
  document.addEventListener("quiz:start", () => { wrongNow.length = 0; });
  $$("#retry-wrong, #retry-all").forEach((b) => b.addEventListener("click", () => { wrongNow.length = 0; const o = $("#mylist"); if (o) o.remove(); }, true));
  document.addEventListener("quiz:finish", () => {
    const msg = $("#msg"); if (msg) msg.textContent = msg.textContent.replace("اقرأ الملف وعد إلينا.", "ارجع للمحاضرة (أو ملف الـ PDF)، وبعدين اختبر نفسك مرة ثانية.");
    const old = $("#mylist"); if (old) old.remove();
    const r = $("#result"); if (!r || !wrongNow.length) return;
    const L = "ABCD";
    r.querySelector(".actions").insertAdjacentHTML("beforebegin", `<details id="mylist" class="mylist" open><summary>📕 أخطائي بهالاختبار (${wrongNow.length})</summary>` +
      wrongNow.map((q) => `<div class="mq"><p class="qen" dir="ltr" lang="en">${esc(q.q_en)}</p>${q.q_ar ? `<p class="qar">${esc(q.q_ar)}</p>` : ""}` +
        (q.img && q.img.src ? `<img class="mq-img" src="${esc((window.QuizRoot || "") + q.img.src)}" alt="${esc((document.documentElement.lang === "en" ? q.img.alt_en || q.img.alt_ar : q.img.alt_ar || q.img.alt_en) || "")}" loading="lazy">` : "") +   // 🖼️ (31/10)
        `<p class="ok">✓ الصحيح: <bdi dir="ltr">${L[q.answer] || ""}. ${esc((q.options[q.answer] || {}).en)}</bdi><bdi>${esc((q.options[q.answer] || {}).ar)}</bdi></p>${q.why ? `<p class="why">ليش؟ ${esc(q.why)}</p>` : ""}</div>`).join("") +
      `</details>`);
  });

  // 🩻 «قارن بالطبيعي» جنب صورة الحالة (مو تحت الأزرار)، و«وين العلامة؟» يبيّن وين صارت
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest && ev.target.closest(".case .acts button"); if (!b) return;
    const card = b.closest(".case");
    setTimeout(() => {
      if (b.dataset.act === "cmp") {
        const box = $(".cmp", card), fig = $(":scope > figure.xr", card);
        if (box && fig && box.previousElementSibling !== fig) fig.after(box);
        card.classList.toggle("cmpon", !!(box && !box.hidden));
        if (box && !box.hidden) fig.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (b.dataset.act === "mark") {
        let n = $(".mhint", card);
        if (!n) { n = document.createElement("p"); n.className = "mhint"; n.setAttribute("role", "status"); $(":scope > figure.xr", card).after(n); }
        const on = b.classList.contains("on");
        n.hidden = !on; n.textContent = on ? "العلامة من المصدر نفسه (خط أو سهم ملوّن على الصورة). إذا ما بانت، اضغط الصورة وكبّرها." : "";
        if (on) $(":scope > figure.xr", card).scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, 0);
  });
})();

// 🧭 صف التنقل (29/10، «صفحتي» v2): يلوّن الزر الحالي إذا المولّد ما حدّده — الرئيسية بالضبط، المحاضرات لـ learn/ و quiz/، صفحتي لـ me/.
(function () {
  const ns = document.querySelectorAll(".nnav .nn"); if (!ns.length || document.querySelector('.nn[aria-current="page"]')) return;
  const man = document.querySelector('link[rel="manifest"]'); if (!man) return;
  const root = new URL(".", man.href).pathname, p = decodeURIComponent(location.pathname).replace(/index\.html$/, "");
  const rel = p.startsWith(root) ? p.slice(root.length).replace(/^preview\//, "") : "";
  const k = /^(lessons|home)\/$/.test(rel) || rel === "" ? 0 : /^(learn|quiz)\//.test(rel) ? 1 : /^me\//.test(rel) ? 2 : -1;
  if (k >= 0) ns.forEach((a) => { if (+a.dataset.nn === k) a.setAttribute("aria-current", "page"); });
})();

// 🧭 (17/11) «اقرأني» والترحيب بالاسم — كلشي بجهاز الطالب بس (t:nick، t:ob-*)، ولا شي ينرسل للسيرفر ولا يدخل الإحصاءات.
//   • بطاقة الزائر الجديد (#obw): مرة وحدة؛ تنسد بـ «مو هسه» أو لما يفتح «اقرأني».
//   • سطر الترحيب (#obhi): بس إذا الطالب كتب اسمه، وأول فتح باليوم لكل نوع صفحة (الرئيسية / المحاضرة)؛ × يخفيه.
//   • الصوت (data-voice): off افتراضياً. files = تسجيلات حقيقية بـ assets/audio/welcome/<id>.mp3، tts = صوت المتصفح؛ بضغطة بس، ولا مرة تلقائي.
//   • نموذج الاسم بـ «اقرأني» (#obname-f): حفظ / مسح.
(function () {
  const K = "t:", get = (k) => { try { return localStorage.getItem(K + k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(K + k); else localStorage.setItem(K + k, v); } catch (e) { /* */ } };
  const clean = (v) => String(v || "").replace(/[<>&"'`\\\/{}\[\]=]/g, "").replace(/[\u0000-\u001F​-‏‪-‮]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
  const d0 = new Date(), day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = day(d0), yest = day(new Date(d0.getTime() - 864e5));
  // أيام الفتح (آخر 14 يوم، تواريخ بس) ← «يومين ورا بعض»
  let days = []; try { days = JSON.parse(get("ob-days") || "[]"); if (!Array.isArray(days)) days = []; } catch (e) { days = []; }
  if (!days.includes(today)) { days.push(today); days = days.filter((x) => /^\d{4}-\d\d-\d\d$/.test(x)).slice(-14); put("ob-days", JSON.stringify(days)); }
  let streak = 0; for (let i = 0; i < 14; i++) { if (days.includes(day(new Date(d0.getTime() - i * 864e5)))) streak++; else break; }
  const mk = (tag, cls, txt, lang) => { const el = document.createElement(tag); if (cls) el.className = cls; if (lang) { el.lang = lang; el.dir = "ltr"; } el.textContent = txt; return el; };
  // النص فيه {n} مكان الاسم: الاسم بعنصر لحاله (<bdi data-noen>) حتى ما ينقلب الاتجاه ولا يتعلّم «EN soon» بوضع ENG
  const fill = (el, txt, nm) => { txt.split("{n}").forEach((part, i) => { if (i) { const b = document.createElement("bdi"); b.dataset.noen = ""; b.textContent = nm; el.append(b); } el.append(part); }); return el; };
  const bi = (box, ar, en, nm = "") => { box.replaceChildren(fill(mk("span", "ar", ""), ar, nm), fill(mk("span", "pxen", "", "en"), en, nm)); };

  // ── بطاقة الزائر الجديد ──
  const w = document.getElementById("obw");
  if (w) {
    if (!get("ob-seen")) w.hidden = false;
    w.addEventListener("click", (ev) => { const b = ev.target.closest("[data-ob-seen]"); if (!b) return; put("ob-seen", "1"); if (b.tagName === "BUTTON") w.hidden = true; });
  }
  if (document.body.classList.contains("obg")) put("ob-seen", "1");   // فتح «اقرأني» بنفسه = شاف الدليل

  // ── سطر الترحيب ──
  const hi = document.getElementById("obhi"), nick = clean(get("nick"));
  if (hi && nick) {
    const ctx = hi.dataset.ctx === "lec" ? "lec" : "home", key = "ob-hi-" + ctx;
    if (get(key) !== today) {
      put(key, today);
      const h = d0.getHours(), part = h < 12 ? 0 : h < 18 ? 1 : 2, back = days.includes(yest), n = days.length;
      const hello = [["صباح الخير", "Good morning"], ["هلا", "Hi"], ["مساء الخير", "Good evening"]][part];
      const M = ctx === "lec" ? [
        ["w-lec-1", `${hello[0]} {n}، خطوة خطوة وتخلصها.`, `${hello[1]} {n}, one step at a time.`],
        ["w-lec-2", `هلا {n}، اقرأ قسم وجرّب «اختبر نفسك».`, `Hi {n}, read a section, then test yourself.`],
        ["w-lec-3", `أهلاً {n}، تعبك اليوم يبين بالامتحان.`, `Welcome {n}, today’s effort shows in the exam.`],
      ] : streak >= 2 ? [
        ["w-streak-1", `هلا {n}، أشوفك مداوم، ${streak} أيام ورا بعض. كمّل هيچ.`, `Hi {n}, ${streak} days in a row. Keep it up.`],
        ["w-streak-2", `${hello[0]} {n}، أشوفك نشيط اليوم. كمّل دراستك.`, `${hello[1]} {n}, you’re on a roll. Keep studying.`],
      ] : n > 1 && !back ? [
        ["w-back-1", `هلا بيك من جديد {n}، نبدي بخطوة صغيرة؟`, `Welcome back {n}. Shall we start with one small step?`],
      ] : [
        ["w-day-1", `${hello[0]} {n}، ربع ساعة اليوم أحسن من ولا شي. يلا.`, `${hello[1]} {n}, fifteen minutes today beats nothing. Let’s go.`],
        ["w-day-2", `هلا {n}، أشوفك نشيط اليوم. كمّل دراستك.`, `Hi {n}, good to see you studying today. Keep going.`],
        ["w-day-3", `أهلاً {n}، محاضرة وحدة واختبارها، وخلصت شغلة اليوم.`, `Welcome {n}, one lecture and its quiz, and today’s job is done.`],
      ];
      const pick = M[(d0.getDate() + d0.getMonth()) % M.length];
      bi(hi.querySelector(".obt"), pick[1], pick[2], nick);
      hi.hidden = false;
      document.querySelectorAll("[data-hello]").forEach((el) => { el.hidden = true; });   // ما يتكرر «أهلاً» مرتين
      const v = hi.dataset.voice;
      if (v === "files" || (v === "tts" && "speechSynthesis" in window)) {
        const b = mk("button", "obv", "🔊"); b.type = "button"; b.setAttribute("aria-label", "اسمع الترحيب");
        b.addEventListener("click", () => {
          if (v === "files") {
            const man = document.querySelector('link[rel="manifest"]'); if (!man) return;
            new Audio(new URL(`assets/audio/welcome/${pick[0]}.mp3`, new URL(".", man.href)).href).play().catch(() => {});
          } else { const u = new SpeechSynthesisUtterance((document.documentElement.lang === "en" ? pick[2] : pick[1]).replace("{n}", nick)); u.lang = document.documentElement.lang === "en" ? "en-US" : "ar"; speechSynthesis.cancel(); speechSynthesis.speak(u); }
        });
        hi.querySelector(".oba").prepend(b);
      }
    }
  }
  // ENG: الـ placeholder وaria-label للعناصر الجديدة يتبعون زر اللغة
  const L10N = [["#obname-in", "placeholder", "مثلاً: علي", "e.g. Ali"], ["[data-obhi-x]", "aria-label", "إخفاء الترحيب", "Hide greeting"],
    ["[data-ob-x]", "aria-label", "إخفاء", "Dismiss"], [".obhi .obv", "aria-label", "اسمع الترحيب", "Play greeting"]];
  const l10n = () => { const en = document.documentElement.lang === "en"; L10N.forEach(([sel, at, ar, eng]) => document.querySelectorAll(sel).forEach((el) => el.setAttribute(at, en ? eng : ar))); };
  l10n(); new MutationObserver(l10n).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  document.addEventListener("click", (ev) => { const x = ev.target.closest("[data-obhi-x]"); if (x) { const b = x.closest(".obhi"); if (b) b.hidden = true; } });

  // ── نموذج الاسم بـ «اقرأني» ──
  const f = document.getElementById("obname-f");
  if (f) {
    const inp = document.getElementById("obname-in"), st = document.getElementById("obname-st");
    inp.value = nick;
    const say = (ar, en, nm) => { if (st) bi(st, ar, en, nm); };
    if (nick) say("محفوظ: {n}", "Saved: {n}", nick);
    f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const v = clean(inp.value); inp.value = v;
      if (!v) { say("اكتب اسم قصير أول.", "Type a short name first."); inp.focus(); return; }
      put("nick", v); put("ob-hi-home", null); put("ob-hi-lec", null);
      say("تمام {n}، راح نرحّب بيك باسمك. 👋", "Done {n}, we’ll greet you by name. 👋", v);
    });
    f.querySelector("[data-obname-clear]").addEventListener("click", () => {
      put("nick", null); put("ob-hi-home", null); put("ob-hi-lec", null); inp.value = "";
      say("انمسح الاسم من هذا الجهاز.", "Name removed from this device.");
    });
  }

  // 📲 (20/11/2026 قرار محمد) «ثبّت المنصة»: install.js ينزل بعد التحميل، من نفس مكان calm.js (‎.min إذا calm مصغّر)
  try {
    const me = document.querySelector('script[src*="assets/calm"]');
    if (me && !document.querySelector('script[src*="assets/install"]')) {
      const sc = document.createElement("script"); sc.defer = true; sc.src = me.src.replace(/assets\/calm(\.min)?\.js/, (m, mn) => "assets/install" + (mn || "") + ".js"); document.head.appendChild(sc);
    }
  } catch (e) {}
})();

// ── زر «تطبيقاتي» (8/12/2026، لمحمد وحده): يطلع فقط بعد الدخول من صفحة تطبيقاته (?from=home) ويتذكّره الجهاز. الطلاب ما يشوفونه أبداً.
(function () {
  try {
    let on = false;
    try {
      const u = new URL(location.href);
      if (u.searchParams.get("from") === "home") {
        on = true;
        u.searchParams.delete("from");
        history.replaceState(history.state, "", u.pathname + u.search + u.hash);
        localStorage.setItem("am_home", "1");
      }
    } catch (e) {}
    try { on = on || localStorage.getItem("am_home") === "1"; } catch (e) {}
    if (!on || document.querySelector(".am-home")) return;
    const css = document.createElement("style");
    css.textContent = ".am-home{max-width:760px;margin:0 auto;padding-top:8px;display:flex}"
      + ".am-home a{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1.5px solid var(--brand,#4B5A8A);border-radius:999px;background:var(--card,#FCFAF5);color:var(--brand,#4B5A8A);font-size:15px;font-weight:700;line-height:1.2;text-decoration:none}"
      + ".am-home a:focus-visible{outline:2px solid var(--brand,#4B5A8A);outline-offset:2px}"
      + ".am-home svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}"
      + "[dir=ltr] .am-home svg{transform:scaleX(-1)}"
      + "@media (min-width:900px){body:has(.wrap.wide2) .am-home{max-width:1040px}body:has(.wrap.hwrap) .am-home{max-width:1080px}body:has(.wrap>#ltabs) .am-home{max-width:1160px}}"
      + "@media print{.am-home{display:none}}";
    document.head.appendChild(css);
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    p.setAttribute("d", "M5 12h14M13 6l6 6-6 6"); svg.appendChild(p);
    const a = document.createElement("a"), t = document.createElement("span"), nav = document.createElement("nav");
    a.href = "https://mohammedalmusawy.com"; t.textContent = "تطبيقاتي"; a.append(svg, t);
    nav.className = "am-home"; nav.setAttribute("aria-label", "رجوع لتطبيقاتي"); nav.appendChild(a);
    document.body.prepend(nav);
  } catch (e) {}
})();

/* 💡 تعريف الطالب بالمزايا (25/12/2026): بطاقة صغيرة هادئة، وحدة بالمرة، تنغلق وتنحفظ بالجهاز. مرجع: onboarding hints (Nielsen Norman «Onboarding tutorials vs contextual help»، وMaterial Design «Education/Feature discovery»). */
(function () {
  try {
    var p = location.pathname;
    if (!/\/(lessons|learn)\//.test(p) || /\/(admin|view|assistant)\//.test(p)) return;
    var KEY = "am_tips_seen", SES = "am_tips_hide";
    var TIPS = [
      ["sound", "🔊", "تعرف إن كل محاضرة تقدر تسمعها؟", "افتح أي محاضرة واضغط زر الصوت."],
      ["quiz", "✅", "اختبر نفسك بعد كل محاضرة", "تشوف الجواب الصحيح وسببه بعد كل سؤال."],
      ["tr", "🌐", "الترجمة العربية تحت كل سلايد", "اضغط الشريط تحت السلايد وتطلع الترجمة."],
      ["terms", "⭐", "مصطلحات كل محاضرة بمكان واحد", "تقدر تحفظ المصطلح اللي تريده بنجمة."],
      ["review", "📝", "قبل الامتحان: مركز الأسئلة", "كوزات هالسنة وأسئلة الأعوام السابقة لمادتك."]
    ];
    var seen = {}; try { seen = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
    try { if (sessionStorage.getItem(SES)) return; } catch (e) {}
    var t = null; for (var i = 0; i < TIPS.length; i++) if (!seen[TIPS[i][0]]) { t = TIPS[i]; break; }
    if (!t) return;
    if (!document.getElementById("am-tip-css")) {
      var s = document.createElement("style"); s.id = "am-tip-css";
      s.textContent = ".am-tip{position:fixed;inset-inline:12px;bottom:84px;z-index:60;max-width:420px;margin-inline:auto;display:flex;gap:10px;align-items:flex-start;padding:12px 14px;background:var(--card,#FCFAF5);color:var(--ink,#2B2F38);border:1px solid var(--line,#E7E0D3);border-radius:var(--r,18px);box-shadow:0 6px 24px rgba(0,0,0,.12);font:var(--t-sm,.9rem)/1.5 var(--body-font,system-ui)}.am-tip b{display:block;font-size:var(--t-md,1rem)}.am-tip span.i{font-size:1.4rem;line-height:1}.am-tip .am-tx{flex:1}.am-tip button{min-height:44px;min-width:44px;border:0;border-radius:var(--r-sm,12px);background:var(--brand-soft,#ECEDF4);color:var(--brand,#4B5A8A);font:inherit;font-weight:600;cursor:pointer;padding:0 12px}.am-tip .x{background:none;color:var(--muted,#636874)}@media(prefers-reduced-motion:no-preference){.am-tip{animation:amtip .35s ease-out}@keyframes amtip{from{opacity:0;transform:translateY(8px)}}}@media(min-width:900px){.am-tip{bottom:24px;inset-inline-start:auto;inset-inline-end:24px;margin:0}}";
      document.head.appendChild(s);
    }
    function mk() {
      var d = document.createElement("div"); d.className = "am-tip"; d.setAttribute("role", "status");
      var ic = document.createElement("span"); ic.className = "i"; ic.setAttribute("aria-hidden", "true"); ic.textContent = t[1];
      var tx = document.createElement("div"); tx.className = "am-tx";
      var b = document.createElement("b"); b.textContent = t[2]; tx.appendChild(b); tx.appendChild(document.createTextNode(t[3]));
      var ok = document.createElement("button"); ok.type = "button"; ok.textContent = "فهمت";
      var x = document.createElement("button"); x.type = "button"; x.className = "x"; x.setAttribute("aria-label", "إغلاق"); x.textContent = "×";
      ok.onclick = function () { seen[t[0]] = 1; try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {} d.remove(); };
      x.onclick = function () { try { sessionStorage.setItem(SES, "1"); } catch (e) {} d.remove(); };
      d.append(ic, tx, ok, x); document.body.appendChild(d);
    }
    var go = function (n) { if (document.querySelector(".am-tip")) return; if (document.querySelector("[role=dialog]")) { if (n < 8) setTimeout(function () { go(n + 1); }, 2500); return; } mk(); }; setTimeout(function () { go(0); }, 2500);
  } catch (e) {}
})();

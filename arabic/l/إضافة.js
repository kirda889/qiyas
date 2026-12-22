/* تنسيق الإسلامية (2026-12-04، اعتماد يوسف: «أعتمد + خط مصحف»): الآيات بخط المصحف، طبقة عرض فقط.
   يلف كل ﴿…﴾، وكل «…» مشكولة من قائمة window.QRW (يبنيها بناء.py بنفس قاعدة lesson_check)، في <span class="qr">.
   النص ما يتغير: نفس الحروف في نفس العقدة، بس داخل عنصر. يشتغل قبل smInit حتى تمشي عليه بقية طبقات العرض. */
(function(){
  var NB = / /g;
  function wrap(root){
    var W = {}; (window.QRW || []).forEach(function(w){ W[w] = 1; });
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = tw.nextNode())) if (/[﴿«]/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(".qr"))) list.push(n);
    list.forEach(function(node){
      var t = node.nodeValue, re = /﴿[^﴾]*﴾|«([^«»﴿﴾]*)»/g, m, last = 0, frag = document.createDocumentFragment(), hit = 0;
      while ((m = re.exec(t))){
        var isAyah = m[0].charAt(0) === "﴿", w = m[1] != null ? m[1].replace(NB, " ") : "";
        if (!isAyah && !W[w]) continue;
        /* ﴿…﴾ كاملة بأقواس المصحف، و«…» الكلمة بس بخط المصحف وعلامتا التنصيص تبقى بخط الشرح مثل بقية النص */
        var a0 = isAyah ? m.index : m.index + 1, a1 = isAyah ? m.index + m[0].length : m.index + m[0].length - 1;
        if (a0 > last) frag.appendChild(document.createTextNode(t.slice(last, a0)));
        var sp = document.createElement("span"); sp.className = isAyah ? "qr" : "qr qrw" + (/^[كک]/.test(t.slice(a0, a1)) ? " qrk" : "");   /* الكاف في أوّل الكلمة: هامشها في أميري أعرض */ sp.textContent = t.slice(a0, a1);
        frag.appendChild(sp); last = a1; hit++;
      }
      if (!hit) return;
      if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }
  window.qrWrap = wrap;
  var si = window.smInit;
  window.smInit = function(){ var B = document.getElementById("B"); if (B) wrap(B); return si && si.apply(this, arguments); };
})();
/* وسم الاختبار (قرار يوسف «مكتبة الدروس مشتركة»، 2026-12-04): نسخة وحدة للدرس، والشريحة الخاصة باختبار تنخفي عن متقدم الاختبار الثاني.
   الشرائح عليها ex1 أو ex2 من البناء (DECK_EXAMTAG). اختبار الطالب من ‎?exam=1|2 في الرابط، وإلا من localStorage «isl.exam» اللي يحفظه الموقع.
   وبلا معرفة اختبار الطالب: كل الشرائح ظاهرة. */
(function(){
  var X = null;
  try { X = new URLSearchParams(location.search).get("exam"); } catch (e) {}
  if (X === "1" || X === "2") { try { localStorage.setItem("ar.exam", X); } catch (e) {} }   /* قيمة الرابط تنحفظ للدروس اللي بعده (عقد مدير قياس 2026-12-04) */
  else { X = null; try { X = localStorage.getItem("ar.exam"); } catch (e) {} }   /* أي قيمة غير 1 أو 2 كأنها ما فيه شي */
  if (X === "1" || X === "2") document.documentElement.classList.add("x" + X);
  window.ISL_EXAM = X === "1" || X === "2" ? X : null;
})();
/* تتبع اختيار الاختبار في الفهرس والعدّاد و«الدرس التالي»، وزر العودة للموقع (تنسيق الإسلامية 2026-12-16؛ عين الموقع، العيبان 3 و7؛ عقد ops/handoff/موقع-الإسلامية.md §2).
   window.ISLX = وسم اختبار كل درس من بيانات التطبيق (LESSONS[].ex)، يكتبه بناء.py قبل هذا الملف.
   مع اختيار اختبار: الفهرس دروس اختباره بس، بأرقام التطبيق نفسها (A01 = 17 في الاختبار 1)، والعدد M = الجاهزة بس (مثل lessons_ready في التطبيق: 42 و67)،
   والدروس «قريباً» تبقى آخر القائمة باهتة كما في التطبيق. و«الدرس التالي» يتخطى دروس الاختبار الآخر. بلا اختيار: كل شي مثل قبل.
   الزر «→ العودة للدروس» يرجع إلى ../#lessons (التطبيق فوق مجلد l/، نفس عقد rakhsa-islamic/build.py و«إغلاق الدرس»)،
   ويطلع بس في الصفحة المستقلة: لا داخل التطبيق (embed=1 أو إطار)، ولا مع زر «العودة للاختبار» */
(function(){
  var X = window.ISL_EXAM, EX = window.ISLX || {}, ALL = window.SMLIST || [], ME = window.SMID, Q = location.search || "", APP = "../#lessons";
  var EMB = /[?&]embed=1(?:&|$)/.test(Q); try { EMB = EMB || window.parent !== window; } catch (e) { EMB = true; }
  var L = ALL, MINE = null, M = 0, POS = 0;
  ALL.forEach(function(x){ if (x.id === ME) POS = x.n; });
  if (X){
    L = ALL.filter(function(x){ return (EX[x.id] || ["1", "2"]).indexOf(X) >= 0; }).map(function(x, k){ return Object.assign({}, x, { n: k + 1, n0: x.n }); });
    window.SMLIST = L;
    M = L.filter(function(x){ return !x.soon; }).length;
    L.forEach(function(x){ if (x.id === ME) MINE = x; });
  }
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function renum(root, a, b){   /* «الدرس 19» ← «الدرس 17» في نصوص الغلاف والخاتمة فقط، ونص الشرح ما يُلمس */
    if (!root) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, re = new RegExp("(الدرس\\s)" + a + "(?!\\d)", "g");
    while ((n = tw.nextNode())) { if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, "$1" + b); re.lastIndex = 0; }
  }
  function after(){
    if (X){
      var lab = MINE ? "الدرس " + MINE.n + " من " + M : "دروس اختبارك " + M;
      [].forEach.call(document.querySelectorAll(".qx-dkpt"), function(e){ e.textContent = lab; });
      var pill = document.getElementById("openDrawer"); if (pill) pill.textContent = pill.textContent.replace(/الدرس \d+ من \d+/, lab);
      var LN = String(window.LNUM || POS);
      if (MINE && LN !== String(MINE.n)){
        [].forEach.call(document.querySelectorAll(".sl.cover, #home"), function(r){ renum(r, LN, MINE.n); });
        [].forEach.call(document.querySelectorAll(".sl.cover .bign, #home .card .n"), function(e){ if (e.textContent.trim() === LN) e.textContent = String(MINE.n); });
      }
      /* «الدرس التالي»: أول درس جاهز بعده في قائمة اختباره */
      var E = document.getElementById("smEnd");
      if (E && E.querySelector(".nextL")){
        var k0 = MINE ? L.indexOf(MINE) : -1, nx = null;
        L.forEach(function(x, k){ if (!nx && !x.soon && x.file && (MINE ? k > k0 : x.n0 > POS)) nx = x; });
        E.textContent = "";
        E.appendChild(el("div", "k", "انتهى الدرس " + (MINE ? MINE.n : LN)));
        E.appendChild(el("div", "t", nx ? "أحسنت، الدرس التالي جاهز" : "أنهيت دروس التربية الإسلامية " + X));
        var a = el("a", "nextL", nx ? "الدرس التالي: " + nx.title + " " : "رجوع إلى الدروس ");
        a.href = nx ? nx.file + Q : APP; if (!nx) a.target = "_top";
        var ar = el("span", "", "←"); ar.setAttribute("aria-hidden", "true"); a.appendChild(ar); E.appendChild(a);
        if (nx) E.appendChild(el("small", "", "الدرس " + nx.n + " من " + M));
      }
    }
    /* التنقل من الفهرس يحفظ معاملات الرابط (embed وexam)، والدروس «قريباً» والدرس الحالي ما تنتقل (نفس sm.js) */
    if (Q){
      var dk = document.querySelector(".qx-dk");
      if (dk) dk.addEventListener("click", function(e){ var b = e.target.closest("[data-lesson]"); if (!b) return;
        var x = null; (window.SMLIST || []).forEach(function(y){ if (y.id === b.dataset.lesson) x = y; });
        e.stopPropagation(); if (x && !x.soon && x.file && x.id !== ME) location.href = x.file + Q; }, true);
    }
    if (!EMB && !document.getElementById("backq") && !document.getElementById("islApp")){
      var ba = el("a", "islApp", "→ العودة للدروس"); ba.id = "islApp"; ba.href = APP; document.body.appendChild(ba);
    }
  }
  var si = window.smInit;
  window.smInit = function(){ var r = si && si.apply(this, arguments); try { after(); } catch (e) { if (window.console) console.error(e); }
    /* islok: الكود جهز، فتظهر بطاقة النهاية وقسم يوتيوب (إضافة.css، أول رسم 2026-12-17) */
    try { if (window.AR_FIX) window.AR_FIX(); } catch (e) { if (window.console) console.error(e); }
    document.documentElement.classList.add("islok"); return r; };
})();

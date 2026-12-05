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
  if (X === "1" || X === "2") { try { localStorage.setItem("isl.exam", X); } catch (e) {} }   /* قيمة الرابط تنحفظ للدروس اللي بعده (عقد مدير قياس 2026-12-04) */
  else { X = null; try { X = localStorage.getItem("isl.exam"); } catch (e) {} }   /* أي قيمة غير 1 أو 2 كأنها ما فيه شي */
  if (X === "1" || X === "2") document.documentElement.classList.add("x" + X);
  window.ISL_EXAM = X === "1" || X === "2" ? X : null;
})();

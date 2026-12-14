/* Epatologia pratica: calcoli (funzioni pure) e interfaccia.
   Fonti: EASL-EASD-EASO 2024 (MASLD), guida EASL-EASD-EASO 2026 (terapia MASH), Baveno VIII 2026, EASL NIT 2021.
   Le funzioni pure sono esportate anche per i test in Node. */
(function (g) {
  'use strict';

  var FOOT = 'Il risultato va sempre valutato sul singolo paziente, nel suo contesto clinico.';

  // ---------- calcoli ----------
  function fib4(age, ast, alt, plt) {
    if (!(age > 0 && ast > 0 && alt > 0 && plt > 0)) return null;
    return (age * ast) / (plt * Math.sqrt(alt));
  }

  // EASL-EASD-EASO 2024, fig. 2: soglie valide fino a 65 anni;
  // oltre i 65 anni la soglia bassa è 2,0. Soglia alta 2,67.
  function fib4Read(v, age) {
    var low = age > 65 ? 2.0 : 1.3;
    var notes = [];
    if (age < 35) notes.push('Il FIB-4 è stato sviluppato e validato tra 35 e 65 anni: sotto i 35 anni l’accuratezza è ridotta.');
    if (age > 65) notes.push('Oltre i 65 anni la soglia bassa è 2,0 invece di 1,3.');
    if (v < low) return { low: low, level: 0, title: 'Basso rischio di fibrosi avanzata', next: 'Ripeti il FIB-4 ogni 1–3 anni e tratta i fattori di rischio cardiometabolico.', notes: notes };
    if (v <= 2.67) return { low: low, level: 1, title: 'Rischio indeterminato', next: 'Due strade, secondo storia clinica, contesto e risorse: elastografia (VCTE) o un test alternativo (elastografia shear wave, elastografia RM, ELF, con soglie adattate); oppure gestione intensificata delle comorbidità e nuovo FIB-4 entro 1 anno, con elastografia se resta sopra la soglia bassa.', notes: notes };
    return { low: low, level: 2, title: 'Alto rischio di fibrosi avanzata', next: 'Invio all’epatologo per l’inquadramento diagnostico e un piano di gestione del rischio epatico, con gestione intensificata delle comorbidità in un team multidisciplinare.', notes: notes };
  }

  // VCTE nel percorso MASLD: 8 kPa decide l'invio (fig. 2);
  // 8 e 12 kPa sono le soglie di esclusione e conferma di F3 (tab. 6).
  function vcteRead(lsm) {
    if (!(lsm >= 1.5 && lsm <= 75)) return null;
    var notes = [];
    if (lsm >= 8) notes.push('Conferma il valore ripetendo l’esame in un altro giorno e considera il più basso dei due: oltre 7,9 kPa circa un terzo delle misure non si riproduce al controllo.');
    if (lsm >= 10) notes.push('Da 10 kPa considera la malattia epatica cronica avanzata compensata: applica i criteri Baveno VIII.');
    // Guida EASL-EASD-EASO 2026 su resmetirom e semaglutide (fig. 1)
    if (lsm >= 10 && lsm <= 15) notes.push('Terapia della MASH: un valore 10–20 kPa confermato è compatibile con fibrosi F2–F3; senza segni clinici, laboratoristici o radiologici di cirrosi il paziente è candidabile a resmetirom o semaglutide.');
    else if (lsm > 15 && lsm <= 20) notes.push('Terapia della MASH: un valore 10–20 kPa confermato è compatibile con fibrosi F2–F3; tra 15 e 20 kPa escludi prima la cirrosi, poi valuta resmetirom o semaglutide.');
    else if (lsm > 20) notes.push('Terapia della MASH: oltre 20 kPa va confermata la cirrosi; in cirrosi resmetirom e semaglutide non vanno usati come terapia della MASH.');
    if (lsm < 8) return { level: 0, title: 'Fibrosi avanzata improbabile (< 8 kPa)', next: 'Gestione intensificata delle comorbidità e nuovo FIB-4 entro 1 anno: se torna sotto la soglia bassa, controlli ogni 1–3 anni; se resta sopra, ripeti l’elastografia.', notes: notes };
    if (lsm < 12) return { level: 1, title: 'Fibrosi avanzata non esclusa (8–12 kPa)', next: 'Invio all’epatologo per l’inquadramento diagnostico, con gestione intensificata delle comorbidità.', notes: notes };
    return { level: 2, title: 'Fibrosi avanzata probabile (≥ 12 kPa)', next: 'Invio all’epatologo per l’inquadramento diagnostico, con gestione intensificata delle comorbidità.', notes: notes };
  }

  // Baveno VIII (2026). lsm e ssm in kPa (ssm a 100 Hz, facoltativa), plt in 10^9/L.
  // etio: 'va' virale/alcolica, 'mn' MASLD con BMI < 30, 'mo' MASLD con BMI >= 30, 'alt' altra.
  function baveno(lsm, plt, etio, ssm) {
    if (!(lsm >= 1.5 && lsm <= 75 && plt > 0)) return null;
    var hasS = ssm >= 1 && ssm <= 100;
    var r = { notes: [] };

    if (lsm < 10) r.cacld = { level: 0, title: 'cACLD esclusa', text: 'LSM < 10 kPa, in assenza di altri segni clinici o di imaging: rischio a 3 anni di scompenso e di morte epato-correlata trascurabile (escluse le malattie vascolari del fegato).' };
    else if (lsm <= 15) r.cacld = { level: 1, title: 'cACLD sospetta', text: 'LSM 10–15 kPa: suggestiva di malattia epatica cronica avanzata compensata.' };
    else r.cacld = { level: 2, title: 'cACLD molto probabile', text: 'LSM > 15 kPa: altamente suggestiva di malattia epatica cronica avanzata compensata.' };

    if (lsm < 10) { r.csph = null; r.endo = null; return r; }

    var ruleOut = lsm <= 15 && plt >= 150;
    var lsmIn = lsm >= 25 && (etio === 'va' || etio === 'mn');
    var ssmIn = hasS && ssm > 55;
    if (ruleOut && ssmIn) r.csph = { level: 1, title: 'Test discordanti', text: 'LSM e piastrine escludono la CSPH, la rigidità splenica la conferma: serve una valutazione specialistica.' };
    else if (ruleOut) r.csph = { level: 0, title: 'CSPH esclusa', text: 'LSM ≤ 15 kPa con piastrine ≥ 150: ipertensione portale clinicamente significativa esclusa (valore predittivo negativo > 90%).' };
    else if (lsmIn || ssmIn) r.csph = { level: 2, title: 'CSPH presente', text: lsmIn ? 'LSM ≥ 25 kPa in epatopatia virale, alcolica o MASLD senza obesità: ipertensione portale clinicamente significativa confermata.' : 'Rigidità splenica (100 Hz) > 55 kPa: ipertensione portale clinicamente significativa confermata.' };
    else {
      var t = 'Né esclusa né confermata. Stima la probabilità con ANTICIPATE (ANTICIPATE-NASH nella MASLD con BMI ≥ 30) o NICER: una probabilità ≥ 75% conferma la CSPH. Altrimenti rivaluta a 12 mesi.';
      if (lsm >= 25 && etio === 'mo') t = 'Nella MASLD con obesità la soglia di 25 kPa non basta per confermare la CSPH. ' + t;
      if (lsm >= 25 && etio === 'alt') t = 'La soglia di 25 kPa è validata solo nelle epatopatie virali, alcoliche e nella MASLD senza obesità. ' + t;
      r.csph = { level: 1, title: 'Zona grigia', text: t };
    }

    if ((lsm < 20 && plt >= 150) || (hasS && ssm < 40)) r.endo = { level: 0, title: 'Endoscopia di screening evitabile', text: 'LSM < 20 kPa con piastrine ≥ 150, oppure rigidità splenica < 40 kPa: l’endoscopia per le varici non è necessaria.' };
    else if (r.csph.level === 2 && r.csph.title === 'CSPH presente') r.endo = { level: 2, title: 'Indicato il beta-bloccante non selettivo', text: 'Con CSPH è raccomandato un beta-bloccante non selettivo, preferibilmente il carvedilolo. Chi lo assume non ha bisogno dell’endoscopia di screening; se il paziente non può assumerlo, esegui l’endoscopia.' };
    else r.endo = { level: 2, title: 'Endoscopia di screening indicata', text: 'Il paziente non soddisfa i criteri per evitarla (LSM < 20 kPa con piastrine ≥ 150, oppure rigidità splenica < 40 kPa). Non serve se assume già un beta-bloccante non selettivo.' };

    r.notes.push('Conferma un primo valore ≥ 10 kPa ripetendo la misura o con un altro test non invasivo validato.');
    r.notes.push('Nella cACLD ripeti i test per la CSPH ogni 12 mesi.');
    return r;
  }

  var api = { fib4: fib4, fib4Read: fib4Read, vcteRead: vcteRead, baveno: baveno, FOOT: FOOT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.EP = api;
  if (typeof document === 'undefined') return;

  // ---------- interfaccia ----------
  var $ = function (s) { return document.getElementById(s); };
  var num = function (id) { var el = $(id); if (!el || el.value === '') return NaN; var x = parseFloat(String(el.value).replace(',', '.')); return isFinite(x) ? x : NaN; };
  var it = function (x, d) { return x.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var foot = '<p class="foot">' + FOOT + '</p>';

  function ruler(max, cuts, labels, zc, v, label) {
    var pts = [0].concat(cuts, [max]), z = '', t = '';
    for (var i = 0; i < pts.length - 1; i++) z += '<span class="' + zc[i] + '" style="width:' + ((pts[i + 1] - pts[i]) / max * 100) + '%"></span>';
    cuts.forEach(function (c, i) { t += '<span style="left:' + (c / max * 100) + '%">' + labels[i] + '</span>'; });
    var left = Math.max(0, Math.min(v, max)) / max * 100;
    return '<div class="ruler" role="img" aria-label="' + label + '"><div class="zones">' + z + '</div><i class="mk" style="left:' + left + '%"></i><div class="ticks">' + t + '</div></div>';
  }
  function pill(level, title) { return '<p class="lv l' + level + '">' + title + '</p>'; }
  function list(a) { return a.length ? '<ul class="notes">' + a.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' : ''; }

  function save(key, ids) { try { var o = {}; ids.forEach(function (id) { var el = $(id); if (el) o[id] = el.type === 'checkbox' ? el.checked : el.value; }); localStorage.setItem(key, JSON.stringify(o)); } catch (e) {} }
  function load(key) { try { var o = JSON.parse(localStorage.getItem(key) || 'null'); if (!o) return; Object.keys(o).forEach(function (id) { var el = $(id); if (!el) return; if (el.type === 'checkbox') el.checked = !!o[id]; else el.value = o[id]; }); } catch (e) {} }

  // controlli di plausibilità comuni
  function pltError(plt) {
    if (plt > 1500) return 'Inserisci le piastrine in ×10⁹/L: per esempio 182, non 182000.';
    if (plt < 1) return 'Controlla il valore delle piastrine.';
    return '';
  }

  function runFib4() {
    var out = $('f4-out'); if (!out) return;
    var age = num('f4-age'), ast = num('f4-ast'), alt = num('f4-alt'), plt = num('f4-plt');
    var err = '';
    if ([age, ast, alt, plt].some(isNaN)) err = 'Inserisci età, AST, ALT e piastrine.';
    else if (age < 18 || age > 110) err = 'Il FIB-4 si usa negli adulti: controlla l’età.';
    else if (ast < 1 || alt < 1 || ast > 5000 || alt > 5000) err = 'Controlla i valori di AST e ALT (U/L).';
    else err = pltError(plt);
    if (err) out.innerHTML = '<p class="warn">' + err + '</p>';
    else {
      var v = fib4(age, ast, alt, plt), r = fib4Read(v, age);
      out.innerHTML = '<div class="big"><b>' + it(v, 2) + '</b><span>FIB-4</span></div>' +
        ruler(4, [r.low, 2.67], [it(r.low, 1), '2,67'], ['z0', 'z2', 'z4'], v, 'FIB-4 ' + it(v, 2) + ' su una scala da 0 a 4') +
        '<div class="verdict">' + pill(r.level, r.title) + '<p>' + r.next + '</p></div>' + list(r.notes) + foot;
    }
    var out2 = $('f4-out2');
    if (out2) {
      var lsm = num('f4-lsm');
      if (isNaN(lsm)) out2.innerHTML = '<p class="mut">Inserisci la mediana della rigidità epatica in kPa.</p>';
      else {
        var w = vcteRead(lsm);
        out2.innerHTML = !w ? '<p class="warn">Il FibroScan misura tra 1,5 e 75 kPa: controlla il valore.</p>' :
          ruler(20, [8, 12], ['8 kPa', '12 kPa'], ['z0', 'z2', 'z4'], lsm, 'Rigidità epatica ' + it(lsm, 1) + ' kPa') +
          '<div class="verdict">' + pill(w.level, w.title) + '<p>' + w.next + '</p></div>' + list(w.notes) + foot;
      }
    }
    save('ep-fib4', ['f4-age', 'f4-ast', 'f4-alt', 'f4-plt', 'f4-lsm']);
  }

  function runBaveno() {
    var out = $('bv-out'); if (!out) return;
    var lsm = num('bv-lsm'), plt = num('bv-plt'), ssm = num('bv-ssm'), etio = $('bv-etio') ? $('bv-etio').value : 'va';
    var err = '';
    if (isNaN(lsm) || isNaN(plt)) err = 'Inserisci rigidità epatica (kPa) e piastrine.';
    else if (lsm < 1.5 || lsm > 75) err = 'Il FibroScan misura la rigidità epatica tra 1,5 e 75 kPa: controlla il valore.';
    else if (!isNaN(ssm) && (ssm < 1 || ssm > 100)) err = 'La rigidità splenica a 100 Hz va da 1 a 100 kPa: controlla il valore.';
    else err = pltError(plt);
    if (err) { out.innerHTML = '<p class="warn">' + err + '</p>'; save('ep-bav', ['bv-lsm', 'bv-plt', 'bv-etio', 'bv-ssm']); return; }
    var r = baveno(lsm, plt, etio, ssm);
    var blk = function (h, x) { return x ? '<div><h3>' + h + '</h3>' + pill(x.level, x.title) + '<p>' + x.text + '</p></div>' : ''; };
    out.innerHTML = '<div class="big"><b>' + it(lsm, 1) + '</b><span>kPa</span></div>' +
      ruler(40, [10, 15, 20, 25], ['10', '15', '20', '25'], ['z0', 'z1', 'z2', 'z3', 'z4'], lsm, 'Rigidità epatica ' + it(lsm, 1) + ' kPa su una scala da 0 a 40') +
      '<div class="res3">' + blk('Malattia epatica avanzata (cACLD)', r.cacld) + blk('Ipertensione portale (CSPH)', r.csph) + blk('Varici ed endoscopia', r.endo) + '</div>' + list(r.notes) + foot;
    save('ep-bav', ['bv-lsm', 'bv-plt', 'bv-etio', 'bv-ssm']);
  }

  function hookForms() {
    document.querySelectorAll('form.sub').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = f.querySelector('.ok') || f.appendChild(Object.assign(document.createElement('p'), { className: 'ok' }));
        ok.textContent = 'Prototipo: l’iscrizione si attiverà al lancio del sito.';
      });
    });
  }

  if ($('f4-out')) { load('ep-fib4'); ['f4-age', 'f4-ast', 'f4-alt', 'f4-plt', 'f4-lsm'].forEach(function (id) { var el = $(id); if (el) el.addEventListener('input', runFib4); }); runFib4(); }
  if ($('bv-out')) { load('ep-bav'); ['bv-lsm', 'bv-plt', 'bv-etio', 'bv-ssm'].forEach(function (id) { var el = $(id); if (el) { el.addEventListener('input', runBaveno); el.addEventListener('change', runBaveno); } }); runBaveno(); }
  hookForms();
  document.querySelectorAll('form.calc').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });
})(typeof window !== 'undefined' ? window : globalThis);

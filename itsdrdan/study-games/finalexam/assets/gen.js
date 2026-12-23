/* Final Boss: "new numbers" calculation questions (pilot, CHEM 1A, 2026-12-07).
   Each template builds a multiple-choice question from random values. The same template + seed always gives the same
   question, so a student report (its id names both) can be rebuilt exactly. The right answer is c[0], as in the banks.
   Wrong choices are real mistakes (°C instead of K, mole ratio skipped, q = m·ΔH, ...), each with its own "why wrong".
   Numbers are shown with the shared ChemParse.fmt (games/brand/chemparse.v2.js): regular numbers unless sig figs or
   size need scientific notation. Check every template with: node tools/check_gen.js
   API (window.FBGEN): list(course) → template keys; T[key] → {course, t, d, name}; make(key, seed) → question. */
(function (root) {
  'use strict';
  var CP = root.ChemParse || (typeof require === 'function' ? require('../../games/brand/chemparse.v2.js') : null);
  var fmt = function (x, s) { return CP.fmt(x, s || 3); };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* a value between lo and hi, rounded to s sig figs (what the student sees is exactly what the answer uses) */
  function val(r, lo, hi, s) { return Number((lo + r() * (hi - lo)).toPrecision(s || 3)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  var NA = 6.022e23, R = 0.08206;
  var sub = function (f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); };   /* "Fe2O3" → Fe<sub>2</sub>O<sub>3</sub> */
  var eq = function (s) { return [{ type: 'eq', text: s }]; };
  var b = function (s) { return '<b>' + s + '</b>'; };
  var K = function (c) { return c + 273.15; };
  /* kelvin as shown in worked steps: the °C reading has 1 decimal place, so the sum keeps 1 (27.0 + 273.15 = 300.2). Answers use the full value. */
  var Ks = function (c) { return ((Math.round(c * 10) + 2732) / 10).toFixed(1); };
  /* molar masses as printed in the problem: 32.00 stays "32.00", 4.003 stays "4.003" */
  var mm = function (x) { return x.toFixed(x < 10 ? 3 : 2); };

  var T = {};
  function add(course, name, t, d, build) { T[course + ':' + name] = { course: course, name: name, t: t, d: d, build: build }; }

  /* ---------- CHEM 1A ---------- */
  add('1A', 'density', 'measure', 1, function (r) {
    var L = pick(r, [['ethanol', 0.789], ['acetone', 0.784], ['glycerol', 1.26], ['olive oil', 0.918], ['honey', 1.42], ['mercury', 13.6], ['corn syrup', 1.38]]);
    var m = val(r, 20, 250), v = m / L[1];
    return { q: 'A sample of ' + L[0] + ' (density ' + L[1] + ' g/mL) has a mass of ' + fmt(m) + ' g. What is its volume?',
      a: v, u: ' mL',
      wrong: [[m * L[1], 'This multiplies mass by density. Volume = mass ÷ density.'],
        [L[1] / m, 'This is density ÷ mass, the fraction flipped. Volume = mass ÷ density.'],
        [m, 'This treats the liquid like water (1.00 g/mL). Use this liquid’s density.']],
      h: 'Density = mass ÷ volume, so volume = mass ÷ density.',
      w: 'V = m ÷ d = ' + fmt(m) + ' g ÷ ' + L[1] + ' g/mL = ' + b(fmt(v) + ' mL') + '. Grams cancel, leaving mL.' };
  });

  add('1A', 'molecules', 'composition', 2, function (r) {
    var C = pick(r, [['H2O', 18.02], ['CO2', 44.01], ['CH4', 16.04], ['NH3', 17.03], ['C6H12O6', 180.16], ['O2', 32.00], ['C2H5OH', 46.07]]);
    var m = val(r, 1, 99), n = m / C[1], N = n * NA;
    return { q: 'How many molecules are in ' + fmt(m) + ' g of ' + sub(C[0]) + ' (molar mass ' + mm(C[1]) + ' g/mol)?',
      a: N, u: ' molecules',
      wrong: [[m * NA, 'This multiplies grams by Avogadro’s number. Change grams to moles first.'],
        [C[1] / m * NA, 'This divides molar mass by mass (flipped). Moles = grams ÷ molar mass.'],
        [n / NA, 'This divides by Avogadro’s number. Moles × 6.022 × 10²³ gives molecules.']],
      h: 'Grams → moles (÷ molar mass), then moles → molecules (× 6.022 × 10²³).',
      w: fmt(m) + ' g ÷ ' + mm(C[1]) + ' g/mol = ' + fmt(n) + ' mol; ' + fmt(n) + ' mol × 6.022 × 10²³ = ' + b(fmt(N) + ' molecules') + '.' };
  });

  add('1A', 'elementmass', 'composition', 2, function (r) {
    var C = pick(r, [['Fe2O3', 'Fe', 2, 55.85, 159.70], ['Al2O3', 'Al', 2, 26.98, 101.96], ['CO2', 'O', 2, 16.00, 44.01], ['C6H12O6', 'C', 6, 12.01, 180.16],
      ['NH3', 'H', 3, 1.008, 17.03], ['K2SO4', 'K', 2, 39.10, 174.27], ['MgCl2', 'Cl', 2, 35.45, 95.21]]);
    var m = val(r, 5, 250), part = C[2] * C[3], x = m * part / C[4];
    return { q: 'What mass of ' + C[1] + ' is in ' + fmt(m) + ' g of ' + sub(C[0]) + '? (' + C[1] + ': ' + mm(C[3]) + ' g/mol; ' + sub(C[0]) + ': ' + mm(C[4]) + ' g/mol)',
      a: x, u: ' g',
      wrong: [[m * C[3] / C[4], 'This uses one ' + C[1] + ' atom. ' + sub(C[0]) + ' has ' + C[2] + ' ' + C[1] + ' atoms per formula unit.'],
        [m * C[4] / part, 'The fraction is flipped. The mass fraction of ' + C[1] + ' is (' + C[2] + ' × ' + mm(C[3]) + ') ÷ ' + mm(C[4]) + ', which is less than 1.'],
        [m * (C[4] - part) / C[4], 'This is the mass of the other elements, not ' + C[1] + '.']],
      h: 'Mass fraction of ' + C[1] + ' = (atoms of ' + C[1] + ' × its molar mass) ÷ molar mass of the compound. Multiply by the sample mass.',
      w: 'Fraction ' + C[1] + ' = (' + C[2] + ' × ' + mm(C[3]) + ') ÷ ' + mm(C[4]) + ' = ' + fmt(part / C[4], 4) + '; ' + fmt(m) + ' g × ' + fmt(part / C[4], 4) + ' = ' + b(fmt(x) + ' g') + '.' };
  });

  /* reactions: [equation, given, Mgiven, coef given, wanted, Mwanted, coef wanted] */
  var RX = [['N<sub>2</sub>(g) + 3 H<sub>2</sub>(g) → 2 NH<sub>3</sub>(g)', 'H2', 2.016, 3, 'NH3', 17.03, 2],
    ['2 H<sub>2</sub>(g) + O<sub>2</sub>(g) → 2 H<sub>2</sub>O(l)', 'O2', 32.00, 1, 'H2O', 18.02, 2],
    ['CH<sub>4</sub>(g) + 2 O<sub>2</sub>(g) → CO<sub>2</sub>(g) + 2 H<sub>2</sub>O(l)', 'CH4', 16.04, 1, 'H2O', 18.02, 2],
    ['CH<sub>4</sub>(g) + 2 O<sub>2</sub>(g) → CO<sub>2</sub>(g) + 2 H<sub>2</sub>O(l)', 'O2', 32.00, 2, 'CO2', 44.01, 1],
    ['4 Fe(s) + 3 O<sub>2</sub>(g) → 2 Fe<sub>2</sub>O<sub>3</sub>(s)', 'Fe', 55.85, 4, 'Fe2O3', 159.70, 2],
    ['2 Al(s) + 3 Cl<sub>2</sub>(g) → 2 AlCl<sub>3</sub>(s)', 'Cl2', 70.90, 3, 'AlCl3', 133.33, 2],
    ['C<sub>3</sub>H<sub>8</sub>(g) + 5 O<sub>2</sub>(g) → 3 CO<sub>2</sub>(g) + 4 H<sub>2</sub>O(l)', 'C3H8', 44.09, 1, 'CO2', 44.01, 3]];
  add('1A', 'stoich', 'reactions', 2, function (r) {
    var X = pick(r, RX), m = val(r, 2, 150), n = m / X[2], ratio = X[6] / X[3], y = n * ratio * X[5];
    return { q: 'Using the reaction below, what mass of ' + sub(X[4]) + ' forms from ' + fmt(m) + ' g of ' + sub(X[1]) + ' (with the other reactant in excess)?',
      f: eq(X[0]), a: y, u: ' g',
      wrong: [[n * X[5], 'This skips the mole ratio (uses 1 : 1). The equation gives ' + X[3] + ' ' + sub(X[1]) + ' : ' + X[6] + ' ' + sub(X[4]) + '.'],
        [n * (X[3] / X[6]) * X[5], 'The mole ratio is flipped. Moles wanted = moles given × (' + X[6] + ' ÷ ' + X[3] + ').'],
        [m * ratio, 'This applies the mole ratio to grams. Coefficients compare moles, so change grams to moles first.']],
      h: 'Grams ' + sub(X[1]) + ' → moles → mole ratio from the coefficients → moles ' + sub(X[4]) + ' → grams.',
      w: fmt(m) + ' g ÷ ' + mm(X[2]) + ' g/mol = ' + fmt(n) + ' mol ' + sub(X[1]) + '; × (' + X[6] + ' ÷ ' + X[3] + ') = ' + fmt(n * ratio) + ' mol ' + sub(X[4]) + '; × ' + mm(X[5]) + ' g/mol = ' + b(fmt(y) + ' g') + '.' };
  });

  /* limiting reactant: [equation, A, MA, a, B, MB, b, product, MP, p] */
  var LX = [['2 H<sub>2</sub>(g) + O<sub>2</sub>(g) → 2 H<sub>2</sub>O(l)', 'H2', 2.016, 2, 'O2', 32.00, 1, 'H2O', 18.02, 2],
    ['N<sub>2</sub>(g) + 3 H<sub>2</sub>(g) → 2 NH<sub>3</sub>(g)', 'N2', 28.02, 1, 'H2', 2.016, 3, 'NH3', 17.03, 2],
    ['2 Al(s) + 3 Cl<sub>2</sub>(g) → 2 AlCl<sub>3</sub>(s)', 'Al', 26.98, 2, 'Cl2', 70.90, 3, 'AlCl3', 133.33, 2],
    ['CH<sub>4</sub>(g) + 2 O<sub>2</sub>(g) → CO<sub>2</sub>(g) + 2 H<sub>2</sub>O(l)', 'CH4', 16.04, 1, 'O2', 32.00, 2, 'CO2', 44.01, 1]];
  add('1A', 'limiting', 'reactions', 3, function (r) {
    var X = pick(r, LX), mA = val(r, 2, 60), nA = mA / X[2];
    /* B is 40–70 % or 140–250 % of the amount that would react exactly with A, so either reactant can run out */
    var f = r() < 0.5 ? 0.4 + r() * 0.3 : 1.4 + r() * 1.1, mB = Number((nA * X[6] / X[3] * f * X[5]).toPrecision(3)), nB = mB / X[5];
    var pA = nA * X[9] / X[3], pB = nB * X[9] / X[6], limA = pA < pB, lim = limA ? X[1] : X[4], ex = limA ? X[4] : X[1];
    var y = Math.min(pA, pB) * X[8], yEx = Math.max(pA, pB) * X[8], nLim = limA ? nA : nB;
    return { q: fmt(mA) + ' g of ' + sub(X[1]) + ' and ' + fmt(mB) + ' g of ' + sub(X[4]) + ' react as shown below. What is the maximum mass of ' + sub(X[7]) + ' that can form?',
      f: eq(X[0]), a: y, u: ' g',
      wrong: [[yEx, 'This assumes ' + sub(ex) + ' runs out first. ' + sub(lim) + ' is the limiting reactant: it makes less product.'],
        [mA + mB, 'This adds the reactant masses, but some ' + sub(ex) + ' is left over.'],
        [nLim * X[8], 'This skips the mole ratio between ' + sub(lim) + ' and ' + sub(X[7]) + ' (uses 1 : 1).']],
      h: 'Find how much ' + sub(X[7]) + ' each reactant could make. The one that makes less is limiting.',
      w: sub(X[1]) + ': ' + fmt(nA) + ' mol → ' + fmt(pA) + ' mol ' + sub(X[7]) + '. ' + sub(X[4]) + ': ' + fmt(nB) + ' mol → ' + fmt(pB) + ' mol ' + sub(X[7]) + '. ' +
        sub(lim) + ' is limiting: ' + fmt(Math.min(pA, pB)) + ' mol × ' + mm(X[8]) + ' g/mol = ' + b(fmt(y) + ' g') + '.' };
  });

  add('1A', 'molarity', 'solutions', 1, function (r) {
    var S = pick(r, [['NaCl', 58.44], ['KCl', 74.55], ['C6H12O6', 180.16], ['NaOH', 40.00], ['CaCl2', 110.98], ['KNO3', 101.11]]);
    var m = val(r, 1, 50), V = pick(r, [100, 150, 200, 250, 300, 400, 500, 750]), n = m / S[1], M = n / (V / 1000);
    return { q: fmt(m) + ' g of ' + sub(S[0]) + ' (' + mm(S[1]) + ' g/mol) is dissolved in enough water to make ' + V + '.0 mL of solution. What is the molarity?',
      a: M, u: ' M',
      wrong: [[n / V, 'This divides by milliliters. Molarity is moles per liter: ' + V + '.0 mL = ' + fmt(V / 1000) + ' L.'],
        [m / (V / 1000), 'This is grams per liter. Change grams to moles first.'],
        [n, 'This is the moles of solute. Divide by the volume in liters.']],
      h: 'M = moles of solute ÷ liters of solution.',
      w: fmt(m) + ' g ÷ ' + mm(S[1]) + ' g/mol = ' + fmt(n) + ' mol; ' + fmt(n) + ' mol ÷ ' + fmt(V / 1000) + ' L = ' + b(fmt(M) + ' M') + '.' };
  });

  add('1A', 'dilution', 'solutions', 2, function (r) {
    var S = pick(r, [['HCl', 12.0], ['HCl', 6.00], ['NaOH', 6.00], ['NaCl', 5.00], ['H2SO4', 18.0], ['HNO3', 15.8]]);
    var V2 = pick(r, [100, 250, 500, 1000]), M2 = val(r, 0.1, Math.min(3, S[1] / 3)), V1 = M2 * V2 / S[1];
    return { q: 'How many milliliters of ' + fmt(S[1]) + ' M ' + sub(S[0]) + ' stock are needed to make ' + V2 + '. mL of ' + fmt(M2) + ' M ' + sub(S[0]) + '?',
      a: V1, u: ' mL',
      wrong: [[S[1] * V2 / M2, 'This flips the concentrations. M₁V₁ = M₂V₂, so V₁ = M₂V₂ ÷ M₁.'],
        [V2 - V1, 'This is the water you add, not the stock solution you measure out.'],
        [V1 / 1000, 'This is the volume in liters, not milliliters.']],
      h: 'Dilution: M₁V₁ = M₂V₂. The stock is M₁; solve for V₁.',
      w: 'V₁ = M₂V₂ ÷ M₁ = (' + fmt(M2) + ' M)(' + V2 + '. mL) ÷ ' + fmt(S[1]) + ' M = ' + b(fmt(V1) + ' mL') + ' of stock, then add water up to ' + V2 + '. mL.' };
  });

  add('1A', 'heat', 'thermo', 1, function (r) {
    var S = pick(r, [['water', 4.184], ['aluminum', 0.897], ['iron', 0.449], ['copper', 0.385], ['ethanol', 2.44]]);
    var m = val(r, 10, 500), T1 = Number((15 + r() * 15).toFixed(1)), T2 = Number((T1 + 12 + r() * 55).toFixed(1)), dT = Number((T2 - T1).toFixed(1));
    var q = m * S[1] * dT / 1000;
    return { q: 'How much heat (in kJ) does ' + fmt(m) + ' g of ' + S[0] + ' (c = ' + S[1] + ' J/g·°C) absorb when it warms from ' + T1.toFixed(1) + ' °C to ' + T2.toFixed(1) + ' °C?',
      a: q, u: ' kJ',
      wrong: [[m * S[1] * T2 / 1000, 'This uses the final temperature. Use the change, ΔT = ' + T2.toFixed(1) + ' − ' + T1.toFixed(1) + ' = ' + dT.toFixed(1) + ' °C.'],
        [q * 1000, 'This is the answer in joules. Divide by 1000 for kJ.'],
        [m * dT / S[1] / 1000, 'This divides by the specific heat. q = m·c·ΔT multiplies by c.']],
      h: 'q = m·c·ΔT gives joules. Divide by 1000 for kJ.',
      w: 'q = (' + fmt(m) + ' g)(' + S[1] + ' J/g·°C)(' + dT.toFixed(1) + ' °C) = ' + fmt(q * 1000) + ' J = ' + b(fmt(q) + ' kJ') + '.' };
  });

  /* phase change: q = n·ΔH, n in moles (Dr. Dan, 2026-12-01: "m is not moles") */
  add('1A', 'phase', 'thermo', 2, function (r) {
    var vap = r() < 0.5, dH = vap ? 40.7 : 6.02, other = vap ? 6.02 : 40.7, m = val(r, 5, 200), n = m / 18.02, q = n * dH;
    var what = vap ? 'boil ' + fmt(m) + ' g of water at 100 °C' : 'melt ' + fmt(m) + ' g of ice at 0 °C';
    return { q: 'How much heat is needed to ' + what + '? (H<sub>2</sub>O: 18.02 g/mol; ΔH<sub>fus</sub> = 6.02 kJ/mol; ΔH<sub>vap</sub> = 40.7 kJ/mol)',
      a: q, u: ' kJ',
      wrong: [[m * dH, 'This is q = m·ΔH, but m is not moles. ΔH is per mole, so change grams to moles first.'],
        [n * other, 'This uses ' + (vap ? 'ΔH of fusion (melting)' : 'ΔH of vaporization (boiling)') + '. ' + (vap ? 'Boiling uses ΔH<sub>vap</sub>.' : 'Melting uses ΔH<sub>fus</sub>.')],
        [m * 18.02 * dH, 'This multiplies by the molar mass. Moles = grams ÷ molar mass.']],
      h: 'q = n·ΔH with n in moles. Grams → moles first, then use ΔH for this phase change.',
      w: 'n = ' + fmt(m) + ' g ÷ 18.02 g/mol = ' + fmt(n) + ' mol; q = ' + fmt(n) + ' mol × ' + dH + ' kJ/mol = ' + b(fmt(q) + ' kJ') + '.' };
  });

  add('1A', 'idealgas', 'gases', 2, function (r) {
    var G = pick(r, [['O2', 32.00], ['N2', 28.02], ['CO2', 44.01], ['He', 4.003], ['CH4', 16.04], ['Ar', 39.95]]);
    var m = val(r, 1, 50), P = val(r, 0.5, 3), Tc = Number((10 + r() * 80).toFixed(1)), n = m / G[1], V = n * R * K(Tc) / P;
    return { q: 'What volume does ' + fmt(m) + ' g of ' + sub(G[0]) + ' (' + mm(G[1]) + ' g/mol) occupy at ' + fmt(P) + ' atm and ' + Tc.toFixed(1) + ' °C? (R = 0.08206 L·atm/mol·K)',
      a: V, u: ' L',
      wrong: [[n * R * Tc / P, 'This uses °C. Gas laws need kelvin: ' + Tc.toFixed(1) + ' + 273.15 = ' + Ks(Tc) + ' K.'],
        [m * R * K(Tc) / P, 'This uses grams as n. Change grams to moles first.'],
        [n * 8.314 * K(Tc) / P, 'This uses R = 8.314 J/mol·K. With atm and L, use R = 0.08206 L·atm/mol·K.']],
      h: 'PV = nRT, so V = nRT ÷ P. Use moles and kelvin.',
      w: 'n = ' + fmt(m) + ' g ÷ ' + mm(G[1]) + ' g/mol = ' + fmt(n) + ' mol; T = ' + Ks(Tc) + ' K; V = (' + fmt(n) + ')(0.08206)(' + Ks(Tc) + ') ÷ ' + fmt(P) + ' = ' + b(fmt(V) + ' L') + '.' };
  });

  add('1A', 'combined', 'gases', 2, function (r) {
    var V1 = val(r, 1, 25), P1 = val(r, 0.5, 3), P2 = val(r, 0.5, 3), T1 = Number((10 + r() * 30).toFixed(1)), T2 = Number((50 + r() * 100).toFixed(1));
    var V2 = V1 * (P1 / P2) * (K(T2) / K(T1));
    return { q: 'A gas occupies ' + fmt(V1) + ' L at ' + fmt(P1) + ' atm and ' + T1.toFixed(1) + ' °C. What is its volume at ' + fmt(P2) + ' atm and ' + T2.toFixed(1) + ' °C?',
      a: V2, u: ' L',
      wrong: [[V1 * (P1 / P2) * (T2 / T1), 'This uses °C. Change both temperatures to kelvin (+ 273.15).'],
        [V1 * (P2 / P1) * (K(T2) / K(T1)), 'The pressure ratio is flipped. Higher pressure means a smaller volume: V₂ = V₁ × (P₁ ÷ P₂) × (T₂ ÷ T₁).'],
        [V1 * (P1 / P2), 'This ignores the temperature change. Volume also scales with kelvin temperature.']],
      h: 'Combined gas law: P₁V₁/T₁ = P₂V₂/T₂, with T in kelvin.',
      w: 'V₂ = ' + fmt(V1) + ' L × (' + fmt(P1) + ' ÷ ' + fmt(P2) + ') × (' + Ks(T2) + ' K ÷ ' + Ks(T1) + ' K) = ' + b(fmt(V2) + ' L') + '.' };
  });

  /* ---------- build one question ---------- */
  var MIN_GAP = 0.03;   /* every pair of choices at least 3 % apart, so rounding never makes two look alike */
  function ok(vals, shown) {
    if (new Set(shown).size !== 4) return false;
    for (var i = 0; i < 4; i++) { if (!isFinite(vals[i]) || vals[i] <= 0) return false;
      for (var j = i + 1; j < 4; j++) if (Math.abs(vals[i] - vals[j]) / Math.max(vals[i], vals[j]) < MIN_GAP) return false; }
    return true;
  }
  function make(key, seed) {
    var tp = T[key]; if (!tp) return null;
    for (var tries = 0; tries < 60; tries++) {
      var g = tp.build(rng((seed >>> 0) * 61 + tries)), vals = [g.a].concat(g.wrong.map(function (w) { return w[0]; }));
      var shown = vals.map(function (v) { return fmt(v) + g.u; });
      if (!ok(vals, shown)) continue;
      return { id: tp.course + '-gen.' + tp.name + '.' + seed, gen: tp.course + '-gen.' + tp.name, seed: seed, course: tp.course, t: tp.t, d: tp.d, k: 1,
        q: g.q, f: g.f, c: shown, h: g.h, w: g.w, x: [''].concat(g.wrong.map(function (w) { return w[1]; })), vals: vals, src: 'gen' };
    }
    return null;
  }
  function list(course) { return Object.keys(T).filter(function (k) { return T[k].course === course; }); }
  var api = { version: 1, T: T, list: list, make: make, MIN_GAP: MIN_GAP };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FBGEN = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);

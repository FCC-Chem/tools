/* Class Game nickname filter, shared by the phone page (blocks the name before joining) and the classroom
   computer (hides a name that got through anyway, so a student who skips the phone page still can't put it on
   the projector). It catches common swears, slurs and sexual words, including l33t spellings (5h1t), spaced or
   dotted letters (f.u.c.k) and stretched letters (fuuuck).
   Two lists, to keep false alarms down:
   - IN: caught anywhere in the name, even inside another word ("xXfuckXx").
   - WORD: caught only as a whole word, because they hide inside normal words (class, Hancock, cucumber, Dickens, grape).
   cgBadName(name) -> true when the name should not be shown. */
(function () {
  const IN = ['fuck', 'fck', 'phuck', 'shit', 'bitch', 'biatch', 'cunt', 'nigg', 'fagg', 'whore', 'slut',
    'pussy', 'penis', 'vagina', 'porn', 'dildo', 'jizz', 'asshole', 'dumbass', 'jackass', 'bastard', 'motherf', 'hitler',
    'retard', 'molest', 'pedophil', 'nazi', 'kkk', 'horny', 'blowjob', 'handjob', 'boobs', 'titties', 'testicle',
    'ligma', 'sugma', 'deeznut', 'bofa', 'cumshot', 'orgasm', 'rapist', 'wetback',
    'tranny', 'twat', 'wank', 'bollock', 'skank', 'stfu', 'wtf', 'milf', 'sexy'];
  const WORD = ['ass', 'asses', 'arse', 'butt', 'butthole', 'dick', 'dicks', 'cock', 'cocks', 'cum', 'tit', 'tits',
    'boob', 'fag', 'fags', 'hoe', 'hoes', 'sex', 'rape', 'raped', 'pedo', 'nut', 'nuts', 'anal', 'anus', 'damn', 'hell',
    'crap', 'piss', 'weed', 'bong', 'stoner', 'drunk', 'kill', 'homo', 'lesbo',
    'bomb', 'suicide', 'kms', 'kys', 'nude', 'nudes', 'naked', 'bbc', 'bdsm', 'cuck', 'simp', 'incel', 'fuk', 'fuks', 'spic', 'spick', 'kike', 'chink', 'prick', 'thot', 'semen', 'balls', 'ballz',
    '69', '420'];
  const LEET = { '0': 'o', '1': 'i', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '+': 't', '8': 'b', '9': 'g', '€': 'e' };
  const plain = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const leet = s => s.replace(/[0-9!|@$+€]/g, c => LEET[c] || c);
  const squeeze = s => s.replace(/(.)\1+/g, '$1'); /* fuuuck -> fuck */
  function bad(name) {
    const raw = plain(name);
    if (!raw.trim()) return false;
    /* whole words: split on spaces, punctuation and camelCase (BigDick -> big dick) */
    const words = String(name || '').replace(/([a-z])([A-Z])/g, '$1 $2').normalize('NFKD').toLowerCase().split(/[^a-z0-9@$!|+€]+/).filter(Boolean);
    for (const w of words) {
      if (WORD.includes(w)) return true; /* 69, 420 as typed */
      const l = leet(w), q = squeeze(l);
      if (WORD.includes(l) || WORD.includes(q)) return true;
    }
    /* anywhere: letters only, so f.u.c.k and f u c k are caught too */
    const flat = leet(raw).replace(/[^a-z]/g, ''), flat2 = squeeze(flat);
    return IN.some(w => flat.includes(w) || flat2.includes(w));
  }
  window.cgBadName = bad;
})();

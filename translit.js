/* ===== Roman -> Indic script transliteration (word level) =====
   Supports Devanagari (Hindi/Marathi) and Gujarati.
   Usage: transliterateWord('namaste')                 -> नमस्ते
          transliterateWord('namaste', 'gujarati')     -> નમસ્તે
          transliterate('bharat hamara desh hai')       -> भारत हमारा देश है
*/
(function () {
  'use strict';

  /* ---------- Devanagari (Hindi + Marathi) ---------- */
  var DEVANAGARI = {
    halant: '\u094D',
    cons: {
      k: 'क', kh: 'ख', g: 'ग', gh: 'घ',
      ch: 'च', chh: 'छ', Ch: 'छ', j: 'ज', jh: 'झ',
      T: 'ट', Th: 'ठ', D: 'ड', Dh: 'ढ', N: 'ण',
      t: 'त', th: 'थ', d: 'द', dh: 'ध', n: 'न',
      p: 'प', ph: 'फ', f: 'फ़', b: 'ब', bh: 'भ', m: 'म',
      y: 'य', r: 'र', l: 'ल', L: 'ळ', v: 'व', w: 'व',
      sh: 'श', Sh: 'ष', S: 'ष', s: 'स', h: 'ह',
      ksh: 'क्ष', tr: 'त्र', shr: 'श्र', gy: 'ज्ञ', dny: 'ज्ञ',
      z: 'ज़', q: 'क़', x: 'क्स'
    },
    vowels: {
      a: 'अ', aa: 'आ', A: 'आ',
      i: 'इ', ii: 'ई', I: 'ई', ee: 'ई',
      u: 'उ', uu: 'ऊ', U: 'ऊ', oo: 'ऊ',
      e: 'ए', ai: 'ऐ', o: 'ओ', au: 'औ'
    },
    matra: {
      a: '', aa: 'ा', A: 'ा',
      i: 'ि', ii: 'ी', I: 'ी', ee: 'ी',
      u: 'ु', uu: 'ू', U: 'ू', oo: 'ू',
      e: 'े', ai: 'ै', o: 'ो', au: 'ौ'
    },
    signs: { M: 'ं', H: 'ः', '~': 'ँ' },
    literals: { shri: 'श्री', om: 'ॐ' },
    dict: {
      hai: 'है', hain: 'हैं', kya: 'क्या', kyon: 'क्यों', kyun: 'क्यों',
      nahi: 'नहीं', nahin: 'नहीं', main: 'मैं', mai: 'मैं', hum: 'हम',
      aap: 'आप', tum: 'तुम', tu: 'तू', aur: 'और', kaise: 'कैसे',
      thik: 'ठीक', theek: 'ठीक', bahut: 'बहुत', accha: 'अच्छा', achha: 'अच्छा',
      haan: 'हाँ', han: 'हाँ', ji: 'जी', mera: 'मेरा', meri: 'मेरी',
      apna: 'अपना', apni: 'अपनी', kuch: 'कुछ', sab: 'सब', log: 'लोग',
      aaj: 'आज', kal: 'कल', naam: 'नाम', dost: 'दोस्त', pyar: 'प्यार',
      paisa: 'पैसा', kaam: 'काम', ghar: 'घर', desh: 'देश', logon: 'लोगों',
      mujhe: 'मुझे', tujhe: 'तुझे', unhe: 'उन्हें', hume: 'हमें',
      yeh: 'यह', vo: 'वो', woh: 'वह', iska: 'इसका', uska: 'उसका',
      bhai: 'भाई', behen: 'बहन', maa: 'माँ', papa: 'पापा', shukriya: 'शुक्रिया',
      karo: 'करो', karna: 'करना', karta: 'करता', karti: 'करती', karenge: 'करेंगे',
      sakte: 'सकते', sakta: 'सकता', chahiye: 'चाहिए', matlab: 'मतलब',
      samay: 'समय', duniya: 'दुनिया', zindagi: 'ज़िंदगी', milkar: 'मिलकर',
      hamara: 'हमारा', hamare: 'हमारे', hamari: 'हमारी', humara: 'हमारा',
      humare: 'हमारे', aapka: 'आपका', aapki: 'आपकी', aapke: 'आपके',
      tumhara: 'तुम्हारा', tumhari: 'तुम्हारी', tumhare: 'तुम्हारे',
      inka: 'इनका', unka: 'उनका', inki: 'इनकी', unki: 'उनकी',
      yahan: 'यहाँ', wahan: 'वहाँ', kahan: 'कहाँ', kab: 'कब', jab: 'जब',
      tab: 'तब', phir: 'फिर', fir: 'फिर', abhi: 'अभी', lekin: 'लेकिन',
      magar: 'मगर', kyunki: 'क्योंकि', isliye: 'इसलिए', bilkul: 'बिल्कुल',
      zaroor: 'ज़रूर', shayad: 'शायद', dhyan: 'ध्यान', namaskar: 'नमस्कार',
      dhanyavad: 'धन्यवाद', dhanyawad: 'धन्यवाद', dhanyabad: 'धन्यवाद',
      bharat: 'भारत', hindustan: 'हिंदुस्तान', sanskriti: 'संस्कृति',
      gujarat: 'गुजरात', marathi: 'मराठी', hindi: 'हिंदी', maharashtra: 'महाराष्ट्र',
      sundar: 'सुंदर', khoobsurat: 'खूबसूरत', khubsurat: 'खूबसूरत',
      aadmi: 'आदमी', aurat: 'औरत', bachche: 'बच्चे', bachcha: 'बच्चा',
      paani: 'पानी', khana: 'खाना', khaana: 'खाना', chai: 'चाय',
      doodh: 'दूध', subah: 'सुबह', shaam: 'शाम', raat: 'रात',
      parso: 'परसों', hafta: 'हफ़्ता', mahina: 'महीना', saal: 'साल',
      kitab: 'किताब', kitaab: 'किताब', school: 'स्कूल', college: 'कॉलेज',
      office: 'ऑफ़िस', mobile: 'मोबाइल', computer: 'कंप्यूटर',
      priya: 'प्रिय', kriya: 'क्रिया', dharm: 'धर्म', karm: 'कर्म',
      sang: 'संग', ang: 'अंग', rang: 'रंग', dhang: 'ढंग', jang: 'जंग'
    }
  };

  /* ---------- Gujarati ---------- */
  var GUJARATI = {
    halant: '\u0ACD',
    cons: {
      k: 'ક', kh: 'ખ', g: 'ગ', gh: 'ઘ',
      ch: 'ચ', chh: 'છ', Ch: 'છ', j: 'જ', jh: 'ઝ',
      T: 'ટ', Th: 'ઠ', D: 'ડ', Dh: 'ઢ', N: 'ણ',
      t: 'ત', th: 'થ', d: 'દ', dh: 'ધ', n: 'ન',
      p: 'પ', ph: 'ફ', f: 'ફ', b: 'બ', bh: 'ભ', m: 'મ',
      y: 'ય', r: 'ર', l: 'લ', L: 'ળ', v: 'વ', w: 'વ',
      sh: 'શ', Sh: 'ષ', S: 'ષ', s: 'સ', h: 'હ',
      ksh: 'ક્ષ', tr: 'ત્ર', shr: 'શ્ર', gy: 'જ્ઞ', dny: 'જ્ઞ',
      z: 'જ઼', q: 'ક઼', x: 'ક્સ'
    },
    vowels: {
      a: 'અ', aa: 'આ', A: 'આ',
      i: 'ઇ', ii: 'ઈ', I: 'ઈ', ee: 'ઈ',
      u: 'ઉ', uu: 'ઊ', U: 'ઊ', oo: 'ઊ',
      e: 'એ', ai: 'ઐ', o: 'ઓ', au: 'ઔ'
    },
    matra: {
      a: '', aa: 'ા', A: 'ા',
      i: 'િ', ii: 'ી', I: 'ી', ee: 'ી',
      u: 'ુ', uu: 'ૂ', U: 'ૂ', oo: 'ૂ',
      e: 'ે', ai: 'ૈ', o: 'ો', au: 'ૌ'
    },
    signs: { M: 'ં', H: 'ઃ', '~': 'ઁ' },
    literals: { shri: 'શ્રી', om: 'ૐ' },
    dict: {
      hai: 'છે', chhe: 'છે', chho: 'છો', cho: 'છો', kem: 'કેમ', kemcho: 'કેમ છો',
      nathi: 'નથી', namaste: 'નમસ્તે', namaskar: 'નમસ્કાર',
      aap: 'તમે', kya: 'શું', bharat: 'ભારત', gujarat: 'ગુજરાત',
      duniya: 'દુનિયા', paani: 'પાણી', ghar: 'ઘર', kaam: 'કામ',
      desh: 'દેશ', aaj: 'આજ', kal: 'કલ', naam: 'નામ', dost: 'દોસ્ત',
      prem: 'પ્રેમ', shri: 'શ્રી', dhanyavad: 'ધન્યવાદ',
      hu: 'હું', tame: 'તમે', ame: 'અમે', su: 'સુ'
    }
  };

  var SCRIPTS = { devanagari: DEVANAGARI, gujarati: GUJARATI };

  /* ---------- Engine builder ---------- */
  function buildEngine(table) {
    var KEYS = {};
    Object.keys(table.cons).forEach(function (k) { KEYS[k] = 'c'; });
    Object.keys(table.vowels).forEach(function (k) { KEYS[k] = 'v'; });
    Object.keys(table.signs).forEach(function (k) { KEYS[k] = 's'; });
    Object.keys(table.literals).forEach(function (k) { KEYS[k] = 'l'; });

    var MAX_LEN = Object.keys(KEYS).reduce(function (m, k) { return Math.max(m, k.length); }, 1);

    function tokenize(word) {
      var tokens = [];
      var i = 0;
      while (i < word.length) {
        var matched = false;
        for (var len = Math.min(MAX_LEN, word.length - i); len >= 1; len--) {
          var piece = word.substr(i, len);
          if (KEYS[piece]) {
            var text = piece in table.cons ? table.cons[piece]
              : piece in table.vowels ? table.vowels[piece]
              : piece in table.signs ? table.signs[piece]
              : table.literals[piece];
            tokens.push({ key: piece, type: KEYS[piece], text: text });
            i += len;
            matched = true;
            break;
          }
        }
        if (!matched) {
          tokens.push({ key: word[i], type: 'raw', text: word[i] });
          i++;
        }
      }
      return tokens;
    }

    return function transliterateWord(word) {
      if (!word) return '';
      var lower = word.toLowerCase();
      if (table.dict[lower]) return table.dict[lower];

      var tokens = tokenize(word);
      var out = '';
      var pending = null; // consonant waiting for its vowel

      function flushPending(withHalant) {
        if (pending) {
          out += pending + (withHalant ? table.halant : '');
          pending = null;
        }
      }

      for (var i = 0; i < tokens.length; i++) {
        var tok = tokens[i];
        if (tok.type === 'c') {
          flushPending(true);
          pending = tok.text;
        } else if (tok.type === 'v') {
          if (pending) {
            out += pending + (table.matra[tok.key] || '');
            pending = null;
          } else {
            out += tok.text;
          }
        } else if (tok.type === 's') {
          flushPending(false);
          out += tok.text;
        } else if (tok.type === 'l') {
          flushPending(true);
          out += tok.text;
        } else {
          flushPending(true);
          out += tok.text;
        }
      }
      flushPending(false); // word-final consonant keeps its implicit vowel
      return out;
    };
  }

  var engines = {};
  function engineFor(script) {
    var name = SCRIPTS[script] ? script : 'devanagari';
    if (!engines[name]) engines[name] = buildEngine(SCRIPTS[name]);
    return engines[name];
  }

  window.transliterateWord = function (word, script) {
    return engineFor(script)(word);
  };

  window.transliterate = function (text, script) {
    var fn = engineFor(script);
    return String(text).replace(/[A-Za-z]+/g, fn);
  };

  window.TR_KEYBOARD_HELP = [
    ['a / aa', 'अ / आ'], ['i / ee', 'इ / ई'], ['u / oo', 'उ / ऊ'],
    ['e / ai', 'ए / ऐ'], ['o / au', 'ओ / औ'], ['M', 'ं (anusvara)'],
    ['ka / kaa', 'क / का'], ['ki', 'कि'], ['ku / kuu', 'कु / कू'],
    ['ke / kai', 'के / कै'], ['ko / kau', 'को / कौ'],
    ['kh / gh', 'ख / घ'], ['ch / chh', 'च / छ'], ['T / Th / D / Dh', 'ट / ठ / ड / ढ'],
    ['sh / Sh / s', 'श / ष / स'], ['ksh / tr / shri', 'क्ष / त्र / श्री'],
    ['L (Marathi)', 'ळ'], ['namaste', 'नमस्ते'], ['bharat', 'भारत']
  ];

  window.TR_SCRIPT_INFO = {
    hindi: { label: 'हिंदी', script: 'devanagari', placeholder: 'Yahan English mein likhein... jaise: namaste duniya' },
    marathi: { label: 'मराठी', script: 'devanagari', placeholder: 'Ithe English madhe liha... udaharan: namaskar' },
    gujarati: { label: 'ગુજરાતી', script: 'gujarati', placeholder: 'Ahiya English ma lakho... jem ke: namaste' }
  };
})();

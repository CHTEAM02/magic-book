// 비밀번호로 잠긴 그림·목소리·글을 풀고 나서 책을 시작한다
(() => {
  const SALT = 'Vzw3Xv1i0LAde6GXJyjq6A==', IV = 'SkYKUhmu05qYjl22', ITER = 300000, SIZES = [6291456, 6291456, 6291456, 333235], NORM = true, KEY = 'santa-book-pass';
  const $ = id => document.getElementById(id), gate = $('gate'), pw = $('gpw'), go = $('ggo'), msg = $('gmsg'), bar = $('gbar').firstElementChild;
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), total = SIZES.reduce((a, b) => a + b, 0);
  const say = (t, bad) => { msg.textContent = t; msg.className = bad ? 'bad' : ''; };
  let got = 0, busy = false;
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src.startsWith('blob:') ? src : src + '?v=5'; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const part = async i => { await script('d/p' + i + '.js'); const a = b64(window.__SB[i]); window.__SB[i] = null; got += a.length; bar.style.width = got / total * 100 + '%'; return a; };
  const data = Promise.all(SIZES.map((_, i) => part(i))).then(ps => { const all = new Uint8Array(total); let n = 0; for (const p of ps) { all.set(p, n); n += p.length; } say(pw.value ? '' : '비밀번호를 넣고 [책 열기]를 눌러 주세요'); return all; });
  data.catch(() => say('책을 가져오지 못했어요. 인터넷을 확인하고 다시 열어 주세요.', true));
  async function open(pass, quiet) {
    if (busy) return; busy = true; go.disabled = true; if (!quiet) say('여는 중이에요…');
    try {
      const ct = await data, enc = new TextEncoder();
      const km = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(SALT), iterations: ITER, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      let plain;
      try { plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(IV) }, key, ct)); }
      catch (e) { try { localStorage.removeItem(KEY); } catch (e) {} if (!quiet) { say('비밀번호가 달라요. 다시 넣어 주세요.', true); pw.value = ''; pw.focus(); } else say('비밀번호를 넣고 [책 열기]를 눌러 주세요'); return; }
      const hl = new DataView(plain.buffer).getUint32(0, true), list = JSON.parse(new TextDecoder().decode(plain.subarray(4, 4 + hl)));
      let off = 4 + hl; const IMG = {}, VO = {}, JS = {};
      for (const [name, len] of list) {
        const b = plain.subarray(off, off + len); off += len;
        if (name.startsWith('img/')) IMG[name.slice(4)] = new Blob([b], { type: 'image/jpeg' });
        else if (name.startsWith('voice/')) VO[name.slice(6)] = b.slice().buffer;
        else if (name.startsWith('js/')) JS[name.slice(3)] = URL.createObjectURL(new Blob([b], { type: 'text/javascript' }));
        else if (name === 'voice.json') window.VOICE = JSON.parse(new TextDecoder().decode(b));
      }
      window.BOOK_IMG = IMG; window.BOOK_VOICE = VO;
      try { localStorage.setItem(KEY, pass); } catch (e) {}
      for (const s of ['scenes.js', 'sound.js', 'end.js', 'book.js']) await script(JS[s] || s);
      gate.remove();
    } catch (e) { say('열지 못했어요. 화면을 새로 고쳐 다시 해 주세요.', true); }
    finally { busy = false; go.disabled = false; }
  }
  $('gform').addEventListener('submit', e => { e.preventDefault(); const v = NORM ? pw.value.replace(/[\s-]/g, '').toLowerCase() : pw.value.trim(); if (v) open(v); else pw.focus(); });
  const fr = $('fresh'); if (fr) fr.onclick = () => location.replace(location.pathname + '?r=' + Date.now());   // 휴대폰에 남은 예전 화면 대신 새로 받아 옴
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved) open(saved, true);
})();

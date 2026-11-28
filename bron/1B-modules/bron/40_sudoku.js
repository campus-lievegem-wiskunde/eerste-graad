function latijn(R, n, bh, bw){
  /* geldige sudoku: basispatroon, dan rijen/kolommen binnen blokken en cijfers schudden */
  const g = rij(n, r=>rij(n, c=>((r % bh) * bw + Math.floor(r / bh) + c) % n));
  const perm = R.shuffle(rij(n, i=>i + 1));
  const rijB = R.shuffle(rij(n / bh, i=>i)).flatMap(b=>R.shuffle(rij(bh, i=>b * bh + i)));
  const kolB = R.shuffle(rij(n / bw, i=>i)).flatMap(b=>R.shuffle(rij(bw, i=>b * bw + i)));
  return rijB.map(r=>kolB.map(c=>perm[g[r][c]]));
}
const sudokuOk = (g, n, bh, bw) => { for(let i = 0; i < n; i++){ if(new Set(g[i]).size !== n || new Set(g.map(r=>r[i])).size !== n) return false; } if(bh){ for(let a = 0; a < n; a += bh) for(let b = 0; b < n; b += bw){ const s = new Set(); for(let r = a; r < a + bh; r++) for(let c = b; c < b + bw; c++) s.add(g[r][c]); if(s.size !== n) return false; } } return true; };
/* aantal oplossingen (stopt bij 2) */
function oplossingen(g, n, bh, bw){ const G = g.map(r=>r.slice()); let tel = 0;
  const kan = (r, c, v)=>{ for(let i = 0; i < n; i++){ if(G[r][i] === v || G[i][c] === v) return false; } if(bh){ const a = r - r % bh, b = c - c % bw; for(let i = a; i < a + bh; i++) for(let j = b; j < b + bw; j++) if(G[i][j] === v) return false; } return true; };
  const zoek = ()=>{ for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) if(!G[r][c]){ for(let v = 1; v <= n; v++) if(kan(r, c, v)){ G[r][c] = v; zoek(); G[r][c] = 0; if(tel > 1) return; } return; } tel++; };
  zoek(); return tel; }
function sudokuVraag(R, n, bh, bw, weg){
  const opl = latijn(R, n, bh || 1, bw || n); let g; let p = 0;
  do{ g = opl.map(r=>r.slice()); R.kies(rij(n * n, i=>i), weg).forEach(i=>{ g[Math.floor(i / n)][i % n] = 0; }); p++; } while(oplossingen(g, n, bh, bw) !== 1 && p < 60);
  return { opl, g };
}
function sudokuEigen(S, n, bh, bw){
  return { soort:'eigen', blok:true, voorbeeld:S.opl.map(r=>r.slice()), toonA:'zie oplossing', eigen:{ tekst:'',
    maak(box, val, zet){
      const cur = Array.isArray(val) ? val.map(r=>r.slice()) : S.g.map(r=>r.map(x=>x || ''));
      const t = el('table', 'sudoku e-rand s' + n);
      for(let r = 0; r < n; r++){ const tr = el('tr');
        for(let c = 0; c < n; c++){ const td = el('td'); if(bh){ if(c % bw === bw - 1 && c < n - 1) td.classList.add('br'); if(r % bh === bh - 1 && r < n - 1) td.classList.add('bb'); }
          if(S.g[r][c]) td.innerHTML = `<b>${S.g[r][c]}</b>`;
          else { const i = el('input', 'sud-in'); i.inputMode = 'numeric'; i.maxLength = 1; i.value = cur[r][c] || ''; i.setAttribute('aria-label', `rij ${r + 1} kolom ${c + 1}`);
            i.addEventListener('input', ()=>{ i.value = i.value.replace(/[^1-9]/g, '').slice(0, 1); cur[r][c] = i.value ? +i.value : ''; zet(cur.map(x=>x.slice())); box.classList.remove('e-ok', 'e-bad'); }); td.append(i); }
          tr.append(td); }
        t.append(tr); }
      box.append(t);
    },
    check(val){ if(!Array.isArray(val)) return false; const g = val.map(r=>r.map(Number)); return g.every(r=>r.every(x=>x >= 1 && x <= n)) && sudokuOk(g, n, bh, bw) && S.g.every((r, i)=>r.every((x, j)=>!x || x === g[i][j])); } },
    uitleg:'Kijk na: komt elk cijfer in elke rij, elke kolom' + (bh ? ' en elk vetgedrukt vak' : '') + ' juist één keer voor?' };
}
K({ id:'pz_sud4', titel:'Sudoku 4 x 4', niv:1, maak(R){ const S = sudokuVraag(R, 4, 2, 2, 9); return { tekst:'<p>In elk <b>vetgedrukt vierkant</b>, elke <b>rij</b> en elke <b>kolom</b> staan de cijfers 1 tot en met 4 juist één keer.</p>', vragen:[sudokuEigen(S, 4, 2, 2)], sol:S.opl.map(r=>r.join(' ')).join('<br>') }; } });

/* ---------- somvierkant (gedeeld door de 1B-modules, telt niet mee) ---------- */
K({ id:'pz_som', titel:'Somvierkant', niv:2, maak(R){
  const g = rij(3, ()=>rij(3, ()=>R.int(2, 19))); const rs = g.map(r=>som(r)), ks = [0, 1, 2].map(j=>som(g.map(r=>r[j])));
  const oplosbaar = h=>{ const o = new Set(h); let ga = true; while(o.size && ga){ ga = false; for(let k = 0; k < 6; k++){ const cel = k < 3 ? [0, 1, 2].map(j=>k * 3 + j) : [0, 1, 2].map(j=>j * 3 + k - 3); const on = cel.filter(c=>o.has(c)); if(on.length === 1){ o.delete(on[0]); ga = true; } } } return !o.size; };
  let verborgen; do{ verborgen = R.kies(rij(9, i=>i), 4); } while(!oplosbaar(verborgen)); let vi = 0; const map = {};
  verborgen.sort((a, b)=>a - b).forEach(i=>{ map[i] = vi++; });
  const cel = i=>map[i] != null ? slot(map[i]) : `<b>${g[Math.floor(i / 3)][i % 3]}</b>`;
  return { tekst:'<p>Vul de ontbrekende getallen in. Achteraan elke rij en onderaan elke kolom staat de som.</p>',
    fig:`<div class="ttab"><table class="dtable somv">${[0, 1, 2].map(r=>`<tr>${[0, 1, 2].map(c=>`<td>${cel(r * 3 + c)}</td>`).join('')}<th>${rs[r]}</th></tr>`).join('')}<tr>${ks.map(k=>`<th>${k}</th>`).join('')}<td></td></tr></table></div>`,
    vragen:verborgen.map(i=>({ a:g[Math.floor(i / 3)][i % 3], label:'ontbrekend getal' })), sol:g.map(r=>r.join(' + ')).join('<br>') };
} });

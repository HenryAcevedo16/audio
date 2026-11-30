import {Palabra} from './tipos';

export type Grupo = {texto: string; inicio: number; fin: number; clave: boolean};

const cierraFrase = (t: string) => /[.!?…:;,]$/.test(t);

/** short: 1-3 palabras, >=0,3 s por grupo. largo: 4-8 palabras por linea. */
export function agrupar(palabras: Palabra[], largo: boolean, total: number): Grupo[] {
  const max = largo ? 8 : 3;
  const min = largo ? 4 : 1;
  const gs: Palabra[][] = [];
  let cur: Palabra[] = [];
  palabras.forEach((p, i) => {
    cur.push(p);
    const sig = palabras[i + 1];
    const hueco = sig ? sig.inicio - p.fin > 0.4 : true;
    const chars = cur.map((w) => w.texto).join(' ').length;
    const lleno = cur.length >= max || (!largo && chars > 16);
    const corte = cur.length >= min && (cierraFrase(p.texto) || hueco) && (largo || cur.length >= 2);
    if (lleno || corte || !sig) {
      gs.push(cur);
      cur = [];
    }
  });
  const grupos: Grupo[] = gs.map((g) => ({
    texto: g.map((w) => w.texto).join(' '),
    inicio: g[0].inicio,
    fin: g[g.length - 1].fin,
    clave: g.some((w) => w.clave),
  }));
  // minimo 0,3 s en short: el grupo se mantiene hasta 0,3 s o hasta el siguiente grupo
  for (let i = 0; i < grupos.length; i++) {
    const limite = i + 1 < grupos.length ? grupos[i + 1].inicio : total;
    if (!largo) grupos[i].fin = Math.min(limite, Math.max(grupos[i].fin, grupos[i].inicio + 0.3));
  }
  return grupos;
}

function solveIntegrating() {
  const { casSimp, casInteg, casDiff, casTeX, casEval, setOutput, setPill, stepBlock, resultBlock, errorBlock } = window.EDO;
  const M  = document.getElementById('int-M').value.trim();
  const N  = document.getElementById('int-N').value.trim();
  const x0 = document.getElementById('int-x0').value.trim();
  const y0 = document.getElementById('int-y0').value.trim();

  if (!M || !N) { setPill('bad','Faltan datos'); setOutput(errorBlock('Completa M(x,y) y N(x,y).')); return; }

  try {
    const dMdy   = casSimp(casDiff(M,'y'));
    const dNdx   = casSimp(casDiff(N,'x'));
    const diffMN = casSimp(`(${dMdy})-(${dNdx})`);
    const MTeX = casTeX(M), NTeX = casTeX(N);
    const steps = []; let latex = '';

    steps.push(stepBlock(1,'Ecuación original', `$$\\left(${MTeX}\\right)dx + \\left(${NTeX}\\right)dy = 0$$`));
    steps.push(stepBlock(2,'Verificar exactitud',
      `$$\\frac{\\partial M}{\\partial y} = ${casTeX(dMdy)}, \\quad \\frac{\\partial N}{\\partial x} = ${casTeX(dNdx)}$$`));

    if (diffMN === '0') {
      steps.push(stepBlock(null,'Nota','La ecuación ya es exacta. Usa el módulo de Ecuaciones Exactas.'));
      setPill('warn','Ya es exacta'); setOutput(steps.join('\n'), latex); return;
    }

    /* ── Simplifica e^(integral) a forma limpia ── */
    function simplifyMu(expr) {
      const e = expr.trim();
      if (e === 'log(x)')       return 'x';
      if (e === 'log(y)')       return 'y';
      if (e === '2*log(x)')     return 'x^2';
      if (e === '2*log(y)')     return 'y^2';
      if (e === '3*log(x)')     return 'x^3';
      if (e === '3*log(y)')     return 'y^3';
      if (e === '-1*log(x)' || e === '-log(x)') return '1/x';
      if (e === '-1*log(y)' || e === '-log(y)') return '1/y';
      if (e === '-2*log(x)')    return '1/x^2';
      if (e === '-2*log(y)')    return '1/y^2';
      if (e === '-3*log(x)')    return '1/x^3';
      if (e === '-3*log(y)')    return '1/y^3';
      // Patrón genérico n*log(x)
      const mxP = e.match(/^(-?[\d.]+)\*log\(x\)$/);
      if (mxP) {
        const n = parseFloat(mxP[1]);
        if (n > 0) return n === 1 ? 'x' : `x^${n}`;
        if (n < 0) return n === -1 ? '1/x' : `1/x^${Math.abs(n)}`;
      }
      const myP = e.match(/^(-?[\d.]+)\*log\(y\)$/);
      if (myP) {
        const n = parseFloat(myP[1]);
        if (n > 0) return n === 1 ? 'y' : `y^${n}`;
        if (n < 0) return n === -1 ? '1/y' : `1/y^${Math.abs(n)}`;
      }
      return `e^(${expr})`;
    }

    /* ── Evalúa expr en x=xv, y=yv numéricamente ── */
    function evalXY(expr, xv, yv) {
      try {
        return parseFloat(nerdamer(expr).sub('x', String(xv)).sub('y', String(yv)).evaluate().text('decimals',10));
      } catch { return NaN; }
    }

    /* ── Detecta si (num)/(den) depende solo de x o solo de y ── */
    function analyzeFrac(num, den) {
      const testX = [2,3,5,7];
      const testY = [2,3,5,7];

      // onlyX: para cada x fijo, todos los y dan el mismo valor?
      let onlyX = true;
      const xResults = {};
      for (const xv of testX) {
        const vals = testY.map(yv => evalXY(`(${num})/(${den})`, xv, yv));
        if (vals.some(isNaN)) { onlyX = false; break; }
        const first = vals[0];
        if (!vals.every(v => Math.abs(v - first) < 1e-5)) { onlyX = false; break; }
        xResults[xv] = first;
      }

      // onlyY: para cada y fijo, todos los x dan el mismo valor?
      let onlyY = true;
      const yResults = {};
      for (const yv of testY) {
        const vals = testX.map(xv => evalXY(`(${num})/(${den})`, xv, yv));
        if (vals.some(isNaN)) { onlyY = false; break; }
        const first = vals[0];
        if (!vals.every(v => Math.abs(v - first) < 1e-5)) { onlyY = false; break; }
        yResults[yv] = first;
      }

      return { onlyX, onlyY, xResults, yResults };
    }

    /* ── Adivina la forma simbólica de f(x) a partir de valores numéricos ── */
    function guessExprX(xResults) {
      const entries = Object.entries(xResults).map(([x,v]) => ({ x: parseFloat(x), v }));
      // Constante
      const c0 = entries[0].v;
      if (entries.every(e => Math.abs(e.v - c0) < 1e-5)) return String(Math.round(c0*1e6)/1e6);
      // k/x
      const k1 = entries[0].v * entries[0].x;
      if (entries.every(e => Math.abs(e.v - k1/e.x) < 1e-5)) {
        const kr = Math.round(k1*1e6)/1e6;
        return kr === 1 ? '1/x' : `${kr}/x`;
      }
      // k/x^2
      const k2 = entries[0].v * entries[0].x**2;
      if (entries.every(e => Math.abs(e.v - k2/e.x**2) < 1e-5)) {
        const kr = Math.round(k2*1e6)/1e6;
        return kr === 1 ? '1/x^2' : `${kr}/x^2`;
      }
      // k*x
      const km = entries[0].v / entries[0].x;
      if (entries.every(e => Math.abs(e.v - km*e.x) < 1e-5)) {
        const kr = Math.round(km*1e6)/1e6;
        return kr === 1 ? 'x' : `${kr}*x`;
      }
      // k*x^2
      const km2 = entries[0].v / entries[0].x**2;
      if (entries.every(e => Math.abs(e.v - km2*e.x**2) < 1e-5)) {
        const kr = Math.round(km2*1e6)/1e6;
        return kr === 1 ? 'x^2' : `${kr}*x^2`;
      }
      return null;
    }

    function guessExprY(yResults) {
      const entries = Object.entries(yResults).map(([y,v]) => ({ y: parseFloat(y), v }));
      const c0 = entries[0].v;
      if (entries.every(e => Math.abs(e.v - c0) < 1e-5)) return String(Math.round(c0*1e6)/1e6);
      const k1 = entries[0].v * entries[0].y;
      if (entries.every(e => Math.abs(e.v - k1/e.y) < 1e-5)) {
        const kr = Math.round(k1*1e6)/1e6;
        return kr === 1 ? '1/y' : `${kr}/y`;
      }
      const k2 = entries[0].v * entries[0].y**2;
      if (entries.every(e => Math.abs(e.v - k2/e.y**2) < 1e-5)) {
        const kr = Math.round(k2*1e6)/1e6;
        return kr === 1 ? '1/y^2' : `${kr}/y^2`;
      }
      const km = entries[0].v / entries[0].y;
      if (entries.every(e => Math.abs(e.v - km*e.y) < 1e-5)) {
        const kr = Math.round(km*1e6)/1e6;
        return kr === 1 ? 'y' : `${kr}*y`;
      }
      const km2 = entries[0].v / entries[0].y**2;
      if (entries.every(e => Math.abs(e.v - km2*e.y**2) < 1e-5)) {
        const kr = Math.round(km2*1e6)/1e6;
        return kr === 1 ? 'y^2' : `${kr}*y^2`;
      }
      return null;
    }

    let mu = null, muTeX = null, muExpr = null;

    /* ── Intentar μ(x) ── */
    const resX = analyzeFrac(diffMN, N);
    if (resX.onlyX) {
      const fxOnly = guessExprX(resX.xResults);
      if (fxOnly) {
        muExpr = nerdamer(`integrate(${fxOnly},x)`).toString();
        mu     = simplifyMu(muExpr);
        muTeX  = casTeX(mu);
        steps.push(stepBlock(3,'Factor integrante μ(x)',
          `$$\\frac{M_y - N_x}{N} = ${casTeX(fxOnly)} \\quad\\text{(solo depende de }x\\text{)}$$
           $$\\mu(x) = e^{\\int ${casTeX(fxOnly)}\\,dx} = ${muTeX}$$`));
        latex += `mu(x) = ${muTeX}\n`;
      }
    }

    /* ── Intentar μ(y) ── */
    if (!mu) {
      const resY = analyzeFrac(`(${dNdx})-(${dMdy})`, M);
      if (resY.onlyY) {
        const gyOnly = guessExprY(resY.yResults);
        if (gyOnly) {
          muExpr = nerdamer(`integrate(${gyOnly},y)`).toString();
          mu     = simplifyMu(muExpr);
          muTeX  = casTeX(mu);
          steps.push(stepBlock(3,'Factor integrante μ(y)',
            `$$\\frac{N_x - M_y}{M} = ${casTeX(gyOnly)} \\quad\\text{(solo depende de }y\\text{)}$$
             $$\\mu(y) = e^{\\int ${casTeX(gyOnly)}\\,dy} = ${muTeX}$$`));
          latex += `mu(y) = ${muTeX}\n`;
        }
      }
    }

    if (!mu) {
      steps.push(stepBlock(null,'Sin factor integrante simple',
        'No se encontró μ(x) ni μ(y). La ecuación requiere un método más avanzado.','warn-block'));
      setPill('warn','Sin μ simple'); setOutput(steps.join('\n'), latex); return;
    }

    /* ── Multiplicar por μ y resolver como exacta ── */
    const M2 = casSimp(`(${mu})*(${M})`);
    const N2 = casSimp(`(${mu})*(${N})`);

    steps.push(stepBlock(4,'Multiplicar la ecuación por μ',
      `$$\\left(${casTeX(M2)}\\right)dx + \\left(${casTeX(N2)}\\right)dy = 0$$`));

    const psi0    = casInteg(M2,'x');
    const dpsi0dy = casSimp(casDiff(psi0,'y'));
    const hprime  = casSimp(`(${N2})-(${dpsi0dy})`);
    const h       = casInteg(hprime,'y');
    const psi     = casSimp(`(${psi0})+(${h})`);
    const psiTeX  = casTeX(psi);

    steps.push(stepBlock(5,'Resolver ecuación exacta resultante',
      `$$h'(y) = ${casTeX(hprime)} \\quad\\Rightarrow\\quad h(y) = ${casTeX(h)}$$
       $$\\psi(x,y) = ${psiTeX}$$`));
    latex += `psi = ${psiTeX}\n`;

    let hasCI = false;
    if (x0!==''&&y0!=='') {
      const at = casEval(psi,{x:x0,y:y0});
      if (at.ok) {
        const Cval = casTeX(casSimp(at.val)); hasCI = true;
        steps.push(stepBlock(6,'Condición inicial',
          `$$C = \\psi(${casTeX(x0)},${casTeX(y0)}) = ${Cval}$$`));
        steps.push(resultBlock(`$$\\boxed{${psiTeX} = ${Cval}}$$`));
        latex += `C = ${Cval}\n`; setPill('good','Resuelto con CI');
      }
    }
    if (!hasCI) {
      steps.push(resultBlock(`$$\\boxed{${psiTeX} = C}$$`));
      latex += `\\boxed{${psiTeX} = C}\n`;
      if (x0===''&&y0==='') setPill('good','Resuelto');
    }

    window.EDO.setLatexSource(latex);
    setOutput(steps.join('\n'));

  } catch(err) {
    setPill('bad','Error'); setOutput(errorBlock('Revisa la sintaxis.', String(err)));
  }
}
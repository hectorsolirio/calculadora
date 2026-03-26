function solveExact() {
  const { casSimp, casInteg, casDiff, casTeX, casEval, setOutput, setPill, stepBlock, resultBlock, errorBlock } = window.EDO;
  const M  = document.getElementById('exa-M').value.trim();
  const N  = document.getElementById('exa-N').value.trim();
  const x0 = document.getElementById('exa-x0').value.trim();
  const y0 = document.getElementById('exa-y0').value.trim();

  if (!M || !N) { setPill('bad','Faltan datos'); setOutput(errorBlock('Completa M(x,y) y N(x,y).')); return; }

  try {
    const dMdy = casSimp(casDiff(M,'y'));
    const dNdx = casSimp(casDiff(N,'x'));
    const diff = casSimp(`(${dMdy})-(${dNdx})`);
    const exact = diff === '0';
    const MTeX = casTeX(M), NTeX = casTeX(N);

    const steps = [];
    let latex = '';

    steps.push(stepBlock(1,'Ecuación original', `$$\\left(${MTeX}\\right)dx + \\left(${NTeX}\\right)dy = 0$$`));
    steps.push(stepBlock(2,'Verificar exactitud', `$$\\frac{\\partial M}{\\partial y} = ${casTeX(dMdy)}, \\qquad \\frac{\\partial N}{\\partial x} = ${casTeX(dNdx)}$$`));

    if (!exact) {
      steps.push(stepBlock(null,'Conclusión', `La ecuación <strong>no es exacta</strong>. Usa el método de Factor Integrante.`, 'error'));
      setPill('bad','No es exacta');
      setOutput(steps.join('\n'), latex);
      return;
    }

    steps.push(stepBlock(null,'Conclusión', `$$\\frac{\\partial M}{\\partial y} = \\frac{\\partial N}{\\partial x} \\quad\\Rightarrow\\quad \\textbf{Es exacta}$$`));

    const psi0    = casInteg(M,'x');
    const dpsi0dy = casSimp(casDiff(psi0,'y'));
    const hprime  = casSimp(`(${N})-(${dpsi0dy})`);
    const h       = casInteg(hprime,'y');
    const psi     = casSimp(`(${psi0})+(${h})`);
    const psiTeX  = casTeX(psi);

    steps.push(stepBlock(3,'Integrar M respecto a x', `$$\\psi = \\int M\\,dx + h(y) = ${casTeX(psi0)} + h(y)$$`));
    steps.push(stepBlock(4,'Hallar h(y)', `$$h'(y) = N - \\frac{\\partial}{\\partial y}\\int M\\,dx = ${casTeX(hprime)}$$\n$$h(y) = ${casTeX(h)}$$`));
    steps.push(stepBlock(5,'Función potencial', `$$\\psi(x,y) = ${psiTeX}$$`));
    latex += `psi = ${psiTeX}\n`;

    let hasCI = false;
    if (x0 !== '' && y0 !== '') {
      const at = casEval(psi,{x:x0,y:y0});
      if (at.ok) {
        const Cval = casTeX(casSimp(at.val));
        hasCI = true;
        steps.push(stepBlock(6,'Condición inicial', `$$C = \\psi(${casTeX(x0)}, ${casTeX(y0)}) = ${Cval}$$`));
        steps.push(resultBlock(`$$\\boxed{${psiTeX} = ${Cval}}$$`));
        latex += `C = ${Cval}\n\\boxed{${psiTeX} = ${Cval}}\n`;
        setPill('good','Resuelto con CI');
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
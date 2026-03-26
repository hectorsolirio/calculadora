function solveLinear() {
  const { casSimp, casInteg, casTeX, casEval, setOutput, setPill, stepBlock, resultBlock, errorBlock } = window.EDO;
  const P  = document.getElementById('lin-P').value.trim();
  const Q  = document.getElementById('lin-Q').value.trim();
  const x0 = document.getElementById('lin-x0').value.trim();
  const y0 = document.getElementById('lin-y0').value.trim();

  if (!P || !Q) { setPill('bad','Faltan datos'); setOutput(errorBlock('Completa P(x) y Q(x).')); return; }

  try {
    const intP         = casInteg(P,'x');
    const mu           = `e^(${intP})`;
    const muQ          = casSimp(`(${mu})*(${Q})`);
    const intMuQ       = casInteg(muQ,'x');
    const yParticular  = casSimp(`(1/(${mu}))*(${intMuQ})`);
    const yHomogenea   = casSimp(`1/(${mu})`);

    const PTeX = casTeX(P), QTeX = casTeX(Q);
    const intPTeX = casTeX(intP);
    const muTeX   = `e^{${intPTeX}}`;
    const yPartTeX = casTeX(yParticular), yHomTeX = casTeX(yHomogenea);

    const steps = []; let latex = '';

    steps.push(stepBlock(1,'Ecuación original', `$$\\frac{dy}{dx} + \\left(${PTeX}\\right)y = ${QTeX}$$`));
    steps.push(stepBlock(2,'Factor integrante', `$$\\mu(x) = e^{\\int ${PTeX}\\,dx} = ${muTeX}$$`));
    steps.push(stepBlock(3,'Multiplicar y reescribir', `$$\\frac{d}{dx}\\left[${muTeX}\\cdot y\\right] = ${casTeX(muQ)}$$`));
    steps.push(stepBlock(4,'Integrar ambos lados', `$$${muTeX}\\cdot y = ${casTeX(intMuQ)} + C$$`));
    steps.push(stepBlock(5,'Solución general', `$$y = ${yPartTeX} + C\\cdot${yHomTeX}$$`));
    latex += `y = ${yPartTeX} + C*(${yHomTeX})\n`;

    let hasCI = false;
    if (x0!==''&&y0!=='') {
      const ypAt = casEval(yParticular,{x:x0}), yhAt = casEval(yHomogenea,{x:x0});
      if (ypAt.ok && yhAt.ok && yhAt.val !== '0') {
        const Cval  = casSimp(`((${y0})-(${ypAt.val}))/(${yhAt.val})`);
        const yCval = casSimp(`(${yParticular})+(${Cval})*(${yHomogenea})`);
        hasCI = true;
        steps.push(stepBlock(6,'Condición inicial', `$$y(${casTeX(x0)}) = ${casTeX(y0)} \\quad\\Rightarrow\\quad C = ${casTeX(Cval)}$$`));
        steps.push(resultBlock(`$$\\boxed{y = ${casTeX(yCval)}}$$`));
        latex += `C = ${casTeX(Cval)}\n\\boxed{y = ${casTeX(yCval)}}\n`;
        setPill('good','Resuelto con CI');
      }
    }
    if (!hasCI) {
      steps.push(resultBlock(`$$\\boxed{y = ${yPartTeX} + C\\cdot${yHomTeX}}$$`));
      latex += `\\boxed{y = ${yPartTeX} + C*(${yHomTeX})}\n`;
      if (x0===''&&y0==='') setPill('good','Resuelto');
    }
    window.EDO.setLatexSource(latex);
    setOutput(steps.join('\n'));
  } catch(err) {
    setPill('bad','Error'); setOutput(errorBlock('Revisa P(x) y Q(x).', String(err)));
  }
}
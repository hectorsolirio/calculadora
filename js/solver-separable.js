function solveSeparable() {
  const { casSimp, casInteg, casTeX, casEval, setOutput, setPill, stepBlock, resultBlock, errorBlock } = window.EDO;
  const fx = document.getElementById('sep-fx').value.trim();
  const gy = document.getElementById('sep-gy').value.trim();
  const x0 = document.getElementById('sep-x0').value.trim();
  const y0 = document.getElementById('sep-y0').value.trim();

  if (!fx || !gy) { setPill('bad','Faltan datos'); setOutput(errorBlock('Completa f(x) y g(y).')); return; }

  try {
    const invGy = casSimp(`1/(${gy})`);
    const Iy    = casInteg(invGy, 'y');
    const Ix    = casInteg(fx, 'x');
    const fxTeX = casTeX(fx), gyTeX = casTeX(gy), invGyTeX = casTeX(invGy), IyTeX = casTeX(Iy), IxTeX = casTeX(Ix);

    const steps = [];
    let latex = '';

    steps.push(stepBlock(1,'Ecuación original', `$$\\frac{dy}{dx} = \\left(${fxTeX}\\right)\\left(${gyTeX}\\right)$$`));
    steps.push(stepBlock(2,'Separar variables', `$$\\frac{1}{${gyTeX}}\\,dy = \\left(${fxTeX}\\right)dx$$`));
    steps.push(stepBlock(3,'Integrar ambos lados', `$$\\int \\left(${invGyTeX}\\right)dy = \\int \\left(${fxTeX}\\right)dx$$`));
    steps.push(stepBlock(4,'Resultado de la integración', `$$${IyTeX} = ${IxTeX} + C$$`));
    latex += `${IyTeX} = ${IxTeX} + C\n`;

    let hasCI = false;
    if (x0 !== '' && y0 !== '') {
      const leftAt = casEval(Iy,{y:y0}), rightAt = casEval(Ix,{x:x0});
      if (leftAt.ok && rightAt.ok) {
        const Cexpr = casSimp(`(${leftAt.val}) - (${rightAt.val})`);
        const CTeX  = casTeX(Cexpr);
        hasCI = true;
        steps.push(stepBlock(5,'Condición inicial', `$$y(${casTeX(x0)}) = ${casTeX(y0)} \\quad\\Rightarrow\\quad C = ${CTeX}$$`));
        steps.push(resultBlock(`$$\\boxed{${IyTeX} = ${IxTeX} + ${CTeX}}$$`));
        latex += `C = ${CTeX}\n\\boxed{${IyTeX} = ${IxTeX} + ${CTeX}}\n`;
        setPill('good','Resuelto con CI');
      }
    }
    if (!hasCI) {
      steps.push(resultBlock(`$$\\boxed{${IyTeX} - ${IxTeX} = C}$$`));
      latex += `\\boxed{${IyTeX} - ${IxTeX} = C}\n`;
      if (x0===''&&y0==='') setPill('good','Resuelto');
    }
    window.EDO.setLatexSource(latex);
    setOutput(steps.join('\n'));
  } catch(err) {
    setPill('bad','Error'); setOutput(errorBlock('Revisa la sintaxis y usa * para multiplicar.', String(err)));
  }
}
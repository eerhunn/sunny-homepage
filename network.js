(() => {
  const samples = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
  const initial = [2, -2, -2, 2, -1, -1, 3, 3, -2.5];
  const names = ['W₁₁', 'W₁₂', 'W₂₁', 'W₂₂', 'b₁', 'b₂', 'v₁', 'v₂', 'b输出'];
  const chartColors = { loss: '#1747a3', parameter: '#9d3719', grid: '#c8beae', ink: '#5c574e' };
  const sigmoid = z => 1 / (1 + Math.exp(-z));

  function forward(p, x, y) {
    const h1 = sigmoid(x * p[0] + y * p[2] + p[4]);
    const h2 = sigmoid(x * p[1] + y * p[3] + p[5]);
    const z = h1 * p[6] + h2 * p[7] + p[8];
    return { h1, h2, z, probability: sigmoid(z) };
  }

  function evaluate(p) {
    const gradient = Array(p.length).fill(0);
    let loss = 0;
    const predictions = samples.map(([x, y, target]) => {
      const { h1, h2, z, probability } = forward(p, x, y);
      loss += Math.max(z, 0) - z * target + Math.log1p(Math.exp(-Math.abs(z)));
      const d = (probability - target) / samples.length;
      const d1 = d * p[6] * h1 * (1 - h1);
      const d2 = d * p[7] * h2 * (1 - h2);
      [x * d1, x * d2, y * d1, y * d2, d1, d2, h1 * d, h2 * d, d]
        .forEach((value, i) => { gradient[i] += value; });
      return probability;
    });
    return { loss: loss / samples.length, gradient, predictions };
  }

  function train(rate = 0.03, epochs = 300) {
    const p = initial.slice();
    const m = p.map(() => 0);
    const v = p.map(() => 0);
    const history = [{ p: p.slice(), ...evaluate(p) }];
    for (let t = 1; t <= epochs; t++) {
      history[t - 1].gradient.forEach((g, i) => {
        m[i] = 0.9 * m[i] + 0.1 * g;
        v[i] = 0.999 * v[i] + 0.001 * g * g;
        const correctedM = m[i] / (1 - 0.9 ** t);
        const correctedV = v[i] / (1 - 0.999 ** t);
        p[i] -= rate * correctedM / (Math.sqrt(correctedV) + 1e-8);
      });
      history.push({ p: p.slice(), ...evaluate(p) });
    }
    return history;
  }

  window.XorLab = { train, forward, samples };})();

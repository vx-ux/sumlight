/* How often would the week 7 comparison mislead us? node tools/pilot-odds.js
 * Two classes, each with n children who start with a wrong rule. Prints how often the
 * Golu class ends at least 20 points better, when the lesson does nothing and when it works. */
let s = 5; const R = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648), N = 40000;
const pass = (n, golu, usual) => { let k = 0; for (let i = 0; i < N; i++) { let a = 0, b = 0; for (let j = 0; j < n; j++) { a += R() < golu; b += R() < usual; } k += (b - a) / n >= 0.2 - 1e-9; } return Math.round(100 * k / N) + '%'; };
for (const n of [10, 15, 25]) console.log(`${n} children in each class: lesson does nothing ${pass(n, 0.6, 0.6)}, lesson helps by 20 points ${pass(n, 0.4, 0.6)}, by 40 points ${pass(n, 0.2, 0.6)}`);

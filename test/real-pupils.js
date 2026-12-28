/* Results from real pupils, as printed in two studies. Used by the tests and the write-up. */
module.exports = {
  // Di Lonardo Burr and others, 2026, table S9: adding fractions with different bottoms, 1,055 pupils in Jinan, China.
  // Per cent of all answers at each visit: December 2021, June 2022, December 2022, June 2023.
  // https://eprints.whiterose.ac.uk/id/eprint/244198/ (CC BY 4.0)
  adding: {
    sum: { n: 1, d: 2, m: 2, e: 3 }, right: [0.1, 0.1, 0.7, 44.2], blank: [21.4, 11.5, 9, 6.7],
    ours: { 'frac-adds-across': ['3/5', [68.9, 74.1, 74.7, 31]], 'frac-bigger-bottom': ['3/3', [4.9, 6.2, 7.7, 2.3]], 'frac-tops-only': ['3/6', [1.5, 0.8, 0.7, 11.8]] },
  },
  // Di Lonardo Burr and others, 2022, appendix B: 20 pairs, 1,036 Grade 4 pupils in China. [n, d, m, e, per cent right]
  // https://eprints.whiterose.ac.uk/206211/
  comparing: [[1, 8, 7, 8, 89], [3, 4, 1, 4, 87], [3, 5, 3, 7, 30], [5, 9, 5, 6, 30], [1, 6, 5, 6, 85], [1, 9, 1, 8, 31], [3, 4, 3, 5, 31], [2, 5, 2, 3, 31], [5, 7, 4, 7, 86], [7, 9, 8, 9, 87],
    [2, 3, 1, 4, 41], [4, 5, 2, 3, 74], [1, 3, 3, 4, 79], [7, 8, 3, 5, 79], [3, 4, 5, 6, 79], [1, 4, 2, 7, 78], [3, 8, 1, 3, 79], [2, 3, 4, 7, 19], [5, 8, 2, 3, 18], [3, 4, 5, 7, 18]],
};

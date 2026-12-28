/* Answers printed in research papers, used as checks. */
module.exports = {
  // VanLehn 1985, https://apps.dtic.mil/sti/pdfs/ADA169361.pdf, bug appendix.
  // The last three: https://apps.dtic.mil/sti/pdfs/ADA137414.pdf, pages 6 and 7.
  examples: [
    ['smaller-from-larger', 253, 118, 145], ['no-payback-at-zero', 203, 178, 35], ['zero-minus-n-is-n', 140, 21, 121],
    ['skips-the-zero', 303, 78, 135], ['no-decrement', 143, 28, 125], ['zero-minus-n-is-zero', 140, 21, 120],
    ['stops-at-zero', 103, 45, 158], ['zero-becomes-ten', 603, 138, 475], ['borrow-from-leftmost', 602, 137, 375],
    ['pays-back-only-first', 313, 228, 95], ['drops-top-digits', 178, 59, 19], ['n-minus-n-is-n', 235, 134, 131],
    ['skips-the-zero', 306, 138, 78], ['skips-the-zero', 3005, 28, 1087], ['skips-the-zero', 7002, 239, 4873],
  ],
  byHand: [
    ['zero-if-too-small', 52, 38, 20], ['n-minus-zero-is-zero', 853, 204, 609], ['adds-the-ten', 52, 38, 34],
    ['forgets-the-ones', 52, 38, 12], ['lines-up-left', 346, 21, 136], ['counts-the-start', 58, 24, 45], ['adds-instead', 52, 38, 90],
  ],
  // One real pupil's answers, printed in Feldman et al., CHI 2018.
  realPupil: [[322, 157, 235], [405, 127, 322], [635, 166, 531], [700, 586, 286]].map(([a, b, x]) => ({ a, b, x })),
};

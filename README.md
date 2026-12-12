# Amer Karim · Kirchhoff's Laws and Networks

The currents at a junction, the potential changes round a loop, and a two-mesh network solved for both currents with the power balance checked. In Arabic.

**Live:** https://amerkarim8.github.io/Amer-Karim-Kirchhoffs-Laws-and-Networks/

## What it does

1. **The junction.** `Σ I(in) = Σ I(out)` with the difference printed, so a set of currents that does not balance is caught rather than assumed.
2. **The loop.** `Σ E = Σ I R` with the total emf, the total drop and what is missing.
3. **A two-mesh network.** `(R₁+R₃)I₁ - R₃I₂ = E₁` and `-R₃I₁ + (R₂+R₃)I₂ = E₂` solved by Cramer's rule, giving both mesh currents, the shared branch current and its direction, and the total power beside the power the emfs supply, which must match. With three 1 Ω resistors and a single 6 V source the currents are 4 A and 2 A, the shared branch carries 2 A, and 24 W of dissipation equals 24 W supplied.

Refused in Arabic: an empty list of currents, a negative current or potential drop, a zero resistance, a network whose equations have no unique solution, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Kirchhoff.junction([5], [3, 2]).balanced        // true
Kirchhoff.loop([6], [2, 4]).balanced            // true
Kirchhoff.twoMesh(1, 1, 1, 6, 0).i1             // 4 A
Kirchhoff.twoMesh(1, 1, 1, 6, 0).totalPower     // 24 W
```

## Tests

```bash
npm test
```

The 13 tests cover a balanced junction and an unbalanced one with its difference, the loop balancing and reporting a missing emf, the two-mesh solution, the power the emfs give equalling the power the resistors take, two emfs pushing the same way, emfs in opposition cancelling the shared current, a symmetric network splitting evenly, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without dividing by the determinant itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim

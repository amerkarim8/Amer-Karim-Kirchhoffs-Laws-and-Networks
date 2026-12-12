(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Kirchhoff = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  // the first law: what goes into a junction comes out of it
  function junction(currentsIn, currentsOut) {
    if (!Array.isArray(currentsIn) || !Array.isArray(currentsOut)) {
      throw new Error('لازم تدخل التيارات الداخلة والخارجة');
    }
    if (currentsIn.length === 0 || currentsOut.length === 0) {
      throw new Error('لازم يكون فيه تيار داخل وتيار خارج على الأقل');
    }
    var inSum = 0, outSum = 0, i;
    for (i = 0; i < currentsIn.length; i++) {
      num(currentsIn[i], 'تيار داخل رقم ' + (i + 1));
      if (currentsIn[i] < 0) throw new Error('التيار لازم يكون موجب أو صفر');
      inSum += currentsIn[i];
    }
    for (i = 0; i < currentsOut.length; i++) {
      num(currentsOut[i], 'تيار خارج رقم ' + (i + 1));
      if (currentsOut[i] < 0) throw new Error('التيار لازم يكون موجب أو صفر');
      outSum += currentsOut[i];
    }
    return {
      inSum: inSum,
      outSum: outSum,
      balanced: Math.abs(inSum - outSum) < 1e-9,
      difference: inSum - outSum,
      verdict: Math.abs(inSum - outSum) < 1e-9
        ? 'التيارات متوازنة، فقانون العقدة متحقق'
        : 'التيارات مش متوازنة، فيه تيار ناقص أو زيادة'
    };
  }

  // the second law: the emfs round a loop equal the potential drops
  function loop(emfs, drops) {
    if (!Array.isArray(emfs) || !Array.isArray(drops)) throw new Error('لازم تدخل القوى الدافعة والهبوط في الجهد');
    var e = 0, d = 0, i;
    for (i = 0; i < emfs.length; i++) { num(emfs[i], 'قوة دافعة رقم ' + (i + 1)); e += emfs[i]; }
    for (i = 0; i < drops.length; i++) {
      num(drops[i], 'هبوط جهد رقم ' + (i + 1));
      if (drops[i] < 0) throw new Error('هبوط الجهد لازم يكون موجب أو صفر');
      d += drops[i];
    }
    return {
      emfSum: e,
      dropSum: d,
      difference: e - d,
      balanced: Math.abs(e - d) < 1e-9,
      missingEmf: d - e
    };
  }

  // two meshes sharing one resistor: (R1+R3) I1 - R3 I2 = E1 and -R3 I1 + (R2+R3) I2 = E2
  function twoMesh(r1, r2, r3, e1, e2) {
    positive(r1, 'المقاومة الأولى');
    positive(r2, 'المقاومة التانية');
    positive(r3, 'المقاومة المشتركة');
    num(e1, 'القوة الدافعة الأولى');
    num(e2, 'القوة الدافعة التانية');
    var det = (r1 + r3) * (r2 + r3) - r3 * r3;
    if (Math.abs(det) < 1e-12) throw new Error('الشبكة دي مش ليها حل وحيد، راجع المقاومات');
    var i1 = (e1 * (r2 + r3) + r3 * e2) / det;
    var i2 = ((r1 + r3) * e2 + r3 * e1) / det;
    var shared = i1 - i2;
    return {
      i1: i1,
      i2: i2,
      shared: shared,
      sharedDirection: shared > 0 ? 'من اليسار لليمين' : (shared < 0 ? 'من اليمين لليسار' : 'مفيش تيار في الفرع المشترك'),
      power1: i1 * i1 * r1,
      power2: i2 * i2 * r2,
      power3: shared * shared * r3,
      totalPower: i1 * i1 * r1 + i2 * i2 * r2 + shared * shared * r3,
      emfPower: e1 * i1 + e2 * i2
    };
  }

  return { junction: junction, loop: loop, twoMesh: twoMesh };
}));

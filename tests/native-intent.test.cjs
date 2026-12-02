const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../src/app/+native-intent.tsx'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});
const scope = { exports: {}, URL };
vm.runInNewContext(outputText, scope);
const { redirectSystemPath } = scope.exports;

for (const initial of [true, false]) {
  test(`public links preserve routes and parameters (initial=${initial})`, () => {
    for (const [input, expected] of [
      ['https://api.vpndigital.io.vn/pov', '/'],
      ['/pov/', '/'],
      ['/pov?source=share#top', '/?source=share#top'],
      ['https://api.vpndigital.io.vn/pov/park?source=share#top', '/park?source=share#top'],
      ['/pov-other/park', '/pov-other/park'],
      ['https://example.com/pov/park', 'https://example.com/pov/park'],
      ['custom://park', 'custom://park'],
      ['/settings', '/settings'],
      ['http://[', '/'],
    ]) {
      assert.equal(redirectSystemPath({ path: input, initial }), expected);
    }
  });
}

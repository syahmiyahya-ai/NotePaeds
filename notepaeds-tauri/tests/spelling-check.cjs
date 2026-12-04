const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(require.resolve('../spelling.js'), 'utf8');
const context = vm.createContext({
  document: { createElement: () => ({}) },
  localStorage: { getItem: () => null },
  $: () => ({ appendChild() {} }),
  inlineEditor: { addEventListener() {} }
});
vm.runInContext(source, context);
for (const typo of ['coguh', 'couugh', 'cogh', 'caugh']) {
  assert(vm.runInContext('suggestSpelling(' + JSON.stringify(typo) + ')', context).includes('cough'));
}
assert.equal(vm.runInContext("suggestSpelling('cough').length", context), 0);
assert.equal(vm.runInContext("spellingEdit('Name: normaly')", context), null);
assert.equal(vm.runInContext("spellingEdit('vomtiing').text", context), 'vomiting');
console.log('Offline spelling checks passed');

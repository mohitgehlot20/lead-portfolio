const assert = require('node:assert/strict');
const fs = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');
const root = resolve(__dirname, '../site/lab');
const html = fs.readFileSync(resolve(root, 'index.html'), 'utf8');

// Minimal DOM for the demo's actual script, including its input and reset handlers.
function node() {
  return {
    children: [], attrs: {},
    append(child) { this.children.push(child); },
    setAttribute(k,v) { this.attrs[k] = v; },
    addEventListener(name,fn) { this[name] = fn; }
  };
}
const elements = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m => [m[1],node()]));
const document = {
  getElementById: name => elements[name],
  createElementNS: node,
  querySelectorAll: () => []
};
const {temp, prediction, reset, points, mark} = elements;
temp.value = 32;
vm.runInNewContext(fs.readFileSync(resolve(root,'app.js'),'utf8'), {document, navigator:{}}, {timeout:3000});
assert.equal(points.children.length,28);
assert.equal(prediction.textContent,'18.5 kWh');
const originalX = mark.attrs.cx;
temp.value = 40;
temp.input();
assert.equal(prediction.textContent,'25.9 kWh');
assert.ok(mark.attrs.cx > originalX);
temp.value = 25;
temp.input();
assert.equal(elements.delta.textContent,'Reference temperature');
reset.onclick();
assert.equal(prediction.textContent,'18.5 kWh');
assert.equal(mark.attrs.cx, originalX);
console.log('Energy Lab predictions, chart and reset passed.');

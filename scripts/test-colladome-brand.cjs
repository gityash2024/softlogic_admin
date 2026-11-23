const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../src/lib/branding.ts'), 'utf8');
const built = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const exportsObject = {};
vm.runInNewContext(built.outputText, {
  exports: exportsObject,
  require: () => '/colladome-mark.webp',
});
const { runtimeBrandForUser } = exportsObject;

test('Colladome branding follows only the designated authenticated superadmin', () => {
  const user = { email: 'SHUBHAM@colladome.ai', role: 'SUPER_ADMIN', primaryOrganization: null };
  assert.equal(runtimeBrandForUser(user).name, 'Colladome AI');
  assert.equal(runtimeBrandForUser(user).logoUrl, '/colladome-mark.webp');
  assert.equal(runtimeBrandForUser(user).isWhiteLabel, false);
  assert.equal(runtimeBrandForUser({ ...user, role: 'CUSTOMER_ADMIN' }).name, 'SoftLogic');
  assert.equal(runtimeBrandForUser({ ...user, email: 'another@example.com' }).name, 'SoftLogic');
  assert.equal(runtimeBrandForUser(null).name, 'SoftLogic');
});

test('existing organization white label branding still applies for other users', () => {
  const organization = {
    name: 'Existing organization',
    brandingMode: 'WHITE_LABEL',
    brandName: 'Existing brand',
    logoUrl: '/existing-logo.png',
  };
  const brand = runtimeBrandForUser({ email: 'other@example.com', role: 'CUSTOMER_ADMIN', primaryOrganization: organization });
  assert.equal(brand.name, 'Existing brand');
  assert.equal(brand.logoUrl, '/existing-logo.png');
  assert.equal(brand.isWhiteLabel, true);
});

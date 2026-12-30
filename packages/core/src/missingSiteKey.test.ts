import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FILE_PROTOCOL_WARNING, MISSING_SITE_KEY, warnFileProtocol, warnMissingSiteKey } from './missingSiteKey.ts';

// The module keeps whether the page already warned for the whole test process, so the cases run in this order.
test('a page with a site key writes nothing, and a page without one writes the warning once', () => {
  const written: string[] = [];
  const warn = (message: string) => {
    written.push(message);
  };
  warnMissingSiteKey('tpk_site', warn);
  assert.deepEqual(written, []);

  warnMissingSiteKey(undefined, warn);
  warnMissingSiteKey('', warn);
  warnMissingSiteKey('  ', warn);
  assert.deepEqual(written, [MISSING_SITE_KEY]);
});

test('the warning names the page that gives the key and the option that takes it', () => {
  assert.match(MISSING_SITE_KEY, /https:\/\/tensorpass\.app\/docs\/quickstart\/site-key/);
  assert.match(MISSING_SITE_KEY, /siteKey/);
  assert.match(MISSING_SITE_KEY, /site-key/);
});

test('a local file warns once, unlike pages served over HTTP or HTTPS', () => {
  const written: string[] = [];
  const warn = (message: string) => {
    written.push(message);
  };
  warnFileProtocol('http:', warn);
  warnFileProtocol('https:', warn);
  assert.deepEqual(written, []);
  warnFileProtocol('file:', warn);
  warnFileProtocol('file:', warn);
  assert.deepEqual(written, [FILE_PROTOCOL_WARNING]);
  assert.match(FILE_PROTOCOL_WARNING, /file:\/\//);
  assert.match(FILE_PROTOCOL_WARNING, /http:\/\/localhost/);
  assert.match(FILE_PROTOCOL_WARNING, /http:\/\/127\.0\.0\.1/);
});

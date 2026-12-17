import test from 'node:test';
import assert from 'node:assert/strict';

function makeMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

globalThis.window = {
  localStorage: makeMemoryStorage(),
  sessionStorage: makeMemoryStorage(),
};

const { getBrowserPat, setBrowserPat, isBrowserPatRemembered } = await import(
  '../public/js/backend.js'
);
const { KEYS } = await import('../public/js/storage.js');

test('setBrowserPat stores token in sessionStorage when remember is false', () => {
  window.localStorage.clear();
  window.sessionStorage.clear();

  setBrowserPat('test_session_token', { remember: false });
  assert.equal(getBrowserPat(), 'test_session_token');
  assert.equal(isBrowserPatRemembered(), false);
  assert.equal(window.sessionStorage.getItem(KEYS.pat), 'test_session_token');
  assert.equal(window.localStorage.getItem(KEYS.savedPat), null);
});

test('setBrowserPat stores token in localStorage when remember is true', () => {
  window.localStorage.clear();
  window.sessionStorage.clear();

  setBrowserPat('test_saved_token', { remember: true });
  assert.equal(getBrowserPat(), 'test_saved_token');
  assert.equal(isBrowserPatRemembered(), true);
  assert.equal(window.localStorage.getItem(KEYS.savedPat), 'test_saved_token');
  assert.equal(window.sessionStorage.getItem(KEYS.pat), null);
});

test('setBrowserPat("") clears both sessionStorage and localStorage', () => {
  setBrowserPat('test_saved_token', { remember: true });
  assert.equal(isBrowserPatRemembered(), true);

  setBrowserPat('');
  assert.equal(getBrowserPat(), '');
  assert.equal(isBrowserPatRemembered(), false);
  assert.equal(window.localStorage.getItem(KEYS.savedPat), null);
  assert.equal(window.sessionStorage.getItem(KEYS.pat), null);
});

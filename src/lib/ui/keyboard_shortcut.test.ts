import assert from 'node:assert/strict';
import test from 'node:test';
import { shouldIgnoreShortcut } from './keyboard_shortcut';

const button = { tagName: 'BUTTON', closest: () => ({}) };
const link = { tagName: 'A', closest: () => ({}) };
const body = { tagName: 'BODY', closest: () => null };
const input = { tagName: 'INPUT', closest: () => null };

test('Space/Enter on a focused button or link keep native activation', () => {
  assert.equal(shouldIgnoreShortcut({ key: ' ', code: 'Space', target: button }), true);
  assert.equal(shouldIgnoreShortcut({ key: 'Enter', target: button }), true);
  assert.equal(shouldIgnoreShortcut({ key: 'Enter', target: link }), true);
});

test('shortcuts still work from the page body', () => {
  assert.equal(shouldIgnoreShortcut({ key: ' ', code: 'Space', target: body }), false);
  assert.equal(shouldIgnoreShortcut({ key: 'Enter', target: body }), false);
  assert.equal(shouldIgnoreShortcut({ key: '1', target: button }), false);
});

test('typing in fields never triggers shortcuts', () => {
  assert.equal(shouldIgnoreShortcut({ key: '1', target: input }), true);
  assert.equal(
    shouldIgnoreShortcut({ key: 'f', target: { tagName: 'DIV', isContentEditable: true } }),
    true
  );
});

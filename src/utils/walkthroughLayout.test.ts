import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCardAndArrowLayout } from './walkthroughLayout';

test('computeCardAndArrowLayout places card below target with straight arrow stopping 6px from border', () => {
  const result = computeCardAndArrowLayout({
    stageWidth: 1200,
    stageHeight: 675,
    target: { left: 200, top: 80, width: 160, height: 22 },
    cardWidth: 236,
    cardHeight: 84,
    preferredSides: ['below', 'right'],
  });

  assert.equal(result.side, 'below');
  assert.equal(result.arrow.isStraight, true);
  assert.equal(result.arrow.tipX, 280);
  assert.equal(result.arrow.tipY, 80 + 22 + 6);
  assert.ok(result.cardLeft >= 12 && result.cardLeft + 236 <= 1188);
});

test('computeCardAndArrowLayout places card right of open menu and points left straight at Create item', () => {
  const menu = { left: 140, top: 60, width: 170, height: 260 };
  const createRow = { left: 140, top: 64, width: 170, height: 20 };

  const result = computeCardAndArrowLayout({
    stageWidth: 1200,
    stageHeight: 675,
    target: createRow,
    cardWidth: 236,
    cardHeight: 80,
    obstacles: [menu],
    anchorRightOf: menu,
    preferredSides: ['right', 'below'],
  });

  assert.equal(result.side, 'right');
  assert.ok(result.cardLeft >= menu.left + menu.width + 20);
  assert.equal(result.arrow.tipX, createRow.left + createRow.width + 6);
  assert.equal(result.arrow.tipY, createRow.top + createRow.height / 2);
});

test('computeCardAndArrowLayout keeps State dropdown clear on Company Name step and bends arrow gently', () => {
  const companyName = { left: 160, top: 96, width: 220, height: 20 };
  const state = { left: 160, top: 170, width: 220, height: 20 };
  const fyDates = { left: 400, top: 96, width: 260, height: 46 };

  const result = computeCardAndArrowLayout({
    stageWidth: 1120,
    stageHeight: 630,
    target: companyName,
    cardWidth: 236,
    cardHeight: 84,
    obstacles: [state, fyDates],
    secondaryBelowRect: { left: 404, top: 164, width: 0, height: 0 },
    preferredSides: ['below', 'right'],
    preferGentleBend: true,
  });

  assert.equal(result.side, 'below');
  assert.ok(result.cardLeft >= state.left + state.width);
  assert.equal(result.arrow.isStraight, false);
  assert.equal(result.arrow.tipY, companyName.top + companyName.height + 6);
});

test('computeCardAndArrowLayout uses 5px inset gap for bottom A: Accept target and stays inside stage', () => {
  const accept = { left: 260, top: 649, width: 108, height: 26 };

  const result = computeCardAndArrowLayout({
    stageWidth: 1200,
    stageHeight: 675,
    target: accept,
    cardWidth: 236,
    cardHeight: 80,
    preferredSides: ['above', 'right'],
    isInsetTarget: true,
  });

  assert.equal(result.side, 'above');
  assert.equal(result.arrow.isStraight, true);
  assert.equal(result.arrow.tipY, accept.top - 5);
  assert.ok(result.cardTop >= 12 && result.cardTop + 80 <= accept.top);
});

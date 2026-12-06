import { GildedRose, Item } from '@/gilded-rose';

const CONJURED_ITEM = 'Conjured Mana Cake';

function updateOnce(name: string, sellIn: number, quality: number): Item {
  const item = new Item(name, sellIn, quality);
  new GildedRose([item]).updateQuality();
  return item;
}

function expectItemState(item: Item, expectedSellIn: number, expectedQuality: number): void {
  expect({ sellIn: item.sellIn, quality: item.quality }).toEqual({
    sellIn: expectedSellIn,
    quality: expectedQuality,
  });
}

/**
 * These tests freeze the behavior of Conjured items before the feature is implemented.
 * They are deliberately kept separate from the historical golden master so that the
 * intended Conjured rule can change without rewriting the historical reference.
 */
describe('Conjured items before the feature implementation', () => {
  it('currently loses one quality per update like a normal item', () => {
    expectItemState(updateOnce(CONJURED_ITEM, 10, 20), 9, 19);
  });

  it('currently loses two quality on the first update after the sell-by date', () => {
    expectItemState(updateOnce(CONJURED_ITEM, 0, 20), -1, 18);
  });

  it('currently never reduces quality below zero', () => {
    expectItemState(updateOnce(CONJURED_ITEM, 5, 0), 4, 0);
    expectItemState(updateOnce(CONJURED_ITEM, 0, 1), -1, 0);
  });

  it('currently treats any name starting with Conjured like a normal item', () => {
    expectItemState(updateOnce('Conjured Elixir of the Mongoose', 5, 10), 4, 9);
  });
});

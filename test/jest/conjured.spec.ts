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
 * Conjured rules are tested separately from the historical golden master so that
 * this intentional behavior change does not rewrite the historical reference.
 */
describe('Conjured items', () => {
  it('loses two quality per update', () => {
    expectItemState(updateOnce(CONJURED_ITEM, 10, 20), 9, 18);
  });

  it('loses four quality on the first update after the sell-by date', () => {
    expectItemState(updateOnce(CONJURED_ITEM, 0, 20), -1, 16);
  });

  it('keeps losing four quality per day once already expired', () => {
    expectItemState(updateOnce(CONJURED_ITEM, -3, 20), -4, 16);
  });

  it('never reduces quality below zero', () => {
    expectItemState(updateOnce(CONJURED_ITEM, 5, 1), 4, 0);
    expectItemState(updateOnce(CONJURED_ITEM, 5, 0), 4, 0);
    expectItemState(updateOnce(CONJURED_ITEM, 0, 3), -1, 0);
  });

  it('treats any name starting with Conjured as a conjured item', () => {
    expectItemState(updateOnce('Conjured Elixir of the Mongoose', 5, 10), 4, 8);
  });

  it('does not treat a name that merely contains Conjured as a conjured item', () => {
    expectItemState(updateOnce('Elixir Conjured by the Mongoose', 5, 10), 4, 9);
  });

  it('degrades over several days across the sell-by date', () => {
    const item = new Item(CONJURED_ITEM, 1, 10);
    const gildedRose = new GildedRose([item]);

    gildedRose.updateQuality();
    expectItemState(item, 0, 8);

    gildedRose.updateQuality();
    expectItemState(item, -1, 4);

    gildedRose.updateQuality();
    expectItemState(item, -2, 0);
  });
});

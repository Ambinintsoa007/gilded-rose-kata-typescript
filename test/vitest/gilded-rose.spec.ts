import { describe, expect, it } from 'vitest';
import { GildedRose, Item } from '@/gilded-rose';

const NORMAL_ITEM = '+5 Dexterity Vest';
const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE_PASS = 'Backstage passes to a TAFKAL80ETC concert';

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

describe('Gilded Rose', () => {
  it('degrades a normal item once per day', () => {
    expectItemState(updateOnce(NORMAL_ITEM, 10, 20), 9, 19);
  });

  it('degrades a normal item twice as fast once expired', () => {
    expectItemState(updateOnce(NORMAL_ITEM, 0, 20), -1, 18);
  });

  it('increases Aged Brie quality once per day', () => {
    expectItemState(updateOnce(AGED_BRIE, 5, 10), 4, 11);
  });

  it('leaves Sulfuras unchanged', () => {
    expectItemState(updateOnce(SULFURAS, 0, 80), 0, 80);
  });

  it('increases Backstage pass quality by three when five days remain', () => {
    expectItemState(updateOnce(BACKSTAGE_PASS, 5, 20), 4, 23);
  });

  it('drops Backstage pass quality to zero after the concert', () => {
    expectItemState(updateOnce(BACKSTAGE_PASS, 0, 20), -1, 0);
  });

  it('supports an empty inventory', () => {
    expect(new GildedRose([]).updateQuality()).toEqual([]);
  });
});

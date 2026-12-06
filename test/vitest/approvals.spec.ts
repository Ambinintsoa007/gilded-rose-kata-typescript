import { describe, expect, it } from 'vitest';
import { GildedRose, Item } from '@/gilded-rose';

const HISTORICAL_INVENTORY = [
  { name: '+5 Dexterity Vest', sellIn: 10, quality: 20 },
  { name: 'Aged Brie', sellIn: 2, quality: 0 },
  { name: 'Elixir of the Mongoose', sellIn: 5, quality: 7 },
  { name: 'Sulfuras, Hand of Ragnaros', sellIn: 0, quality: 80 },
  { name: 'Sulfuras, Hand of Ragnaros', sellIn: -1, quality: 80 },
  { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 15, quality: 20 },
  { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 10, quality: 49 },
  { name: 'Backstage passes to a TAFKAL80ETC concert', sellIn: 5, quality: 49 },
];
const NUMBER_OF_DAYS = 30;

function simulateHistoricalInventory(): string {
  const items = HISTORICAL_INVENTORY.map(
    ({ name, sellIn, quality }) => new Item(name, sellIn, quality),
  );
  const gildedRose = new GildedRose(items);
  const output: string[] = [];

  for (let day = 0; day <= NUMBER_OF_DAYS; day++) {
    output.push(`-------- day ${day} --------`);
    output.push('name, sellIn, quality');
    for (const item of items) {
      output.push(`${item.name}, ${item.sellIn}, ${item.quality}`);
    }
    output.push('');

    if (day < NUMBER_OF_DAYS) {
      gildedRose.updateQuality();
    }
  }

  return output.join('\n');
}

describe('Gilded Rose Approval', () => {
  it('matches the historical inventory evolution over thirty days', () => {
    expect(simulateHistoricalInventory()).toMatchSnapshot();
  });
});

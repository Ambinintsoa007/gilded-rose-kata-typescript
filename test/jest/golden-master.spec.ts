import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { GildedRose, Item } from '@/gilded-rose';

const HISTORICAL_ITEM_NAMES = [
  '+5 Dexterity Vest',
  'Aged Brie',
  'Sulfuras, Hand of Ragnaros',
  'Backstage passes to a TAFKAL80ETC concert',
];
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const FIRST_SELL_IN = -2;
const LAST_SELL_IN = 15;
const MIN_QUALITY = 0;
const MAX_QUALITY = 50;
const LEGENDARY_QUALITY = 80;
const NUMBER_OF_DAYS = 3;
const FIXTURES_DIRECTORY = join(__dirname, '__fixtures__');
const REFERENCE_FILE = join(FIXTURES_DIRECTORY, 'golden-master.txt');

function simulateOne(name: string, sellIn: number, quality: number): string {
  const item = new Item(name, sellIn, quality);
  const gildedRose = new GildedRose([item]);

  let line = `${item.name}, ${item.sellIn}, ${item.quality}`;
  for (let day = 0; day < NUMBER_OF_DAYS; day++) {
    gildedRose.updateQuality();
    line += ` -> ${item.sellIn},${item.quality}`;
  }

  return line;
}

function simulateHistoricalItems(): string {
  const lines: string[] = [];

  for (const name of HISTORICAL_ITEM_NAMES) {
    for (let sellIn = FIRST_SELL_IN; sellIn <= LAST_SELL_IN; sellIn++) {
      for (let quality = MIN_QUALITY; quality <= MAX_QUALITY; quality++) {
        lines.push(simulateOne(name, sellIn, quality));
      }
    }
  }

  // Sulfuras is legendary: its quality is 80, outside the usual 0-50 bounds.
  for (let sellIn = FIRST_SELL_IN; sellIn <= LAST_SELL_IN; sellIn++) {
    lines.push(simulateOne(SULFURAS, sellIn, LEGENDARY_QUALITY));
  }

  return `${lines.join('\n')}\n`;
}

describe('Gilded Rose golden master', () => {
  it('matches the reference output generated from the initial behavior', () => {
    const actual = simulateHistoricalItems();

    if (process.env.UPDATE_GOLDEN_MASTER === '1') {
      mkdirSync(FIXTURES_DIRECTORY, { recursive: true });
      writeFileSync(REFERENCE_FILE, actual, 'utf8');
    }

    const expected = readFileSync(REFERENCE_FILE, 'utf8');
    expect(actual).toBe(expected);
  });
});

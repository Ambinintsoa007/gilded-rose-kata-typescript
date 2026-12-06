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
  describe('normal items', () => {
    it('loses one quality and one sell-in day per update', () => {
      expectItemState(updateOnce(NORMAL_ITEM, 10, 20), 9, 19);
    });

    it('loses two quality on the first update after the sell-by date', () => {
      expectItemState(updateOnce(NORMAL_ITEM, 0, 20), -1, 18);
    });

    it('keeps losing two quality per day once already expired', () => {
      expectItemState(updateOnce(NORMAL_ITEM, -5, 20), -6, 18);
    });

    it('never reduces quality below zero', () => {
      expectItemState(updateOnce(NORMAL_ITEM, 5, 0), 4, 0);
      expectItemState(updateOnce(NORMAL_ITEM, 0, 1), -1, 0);
      expectItemState(updateOnce(NORMAL_ITEM, -1, 0), -2, 0);
    });

    it('treats an unknown item name as a normal item', () => {
      expectItemState(updateOnce('Elixir of the Mongoose', 5, 7), 4, 6);
    });
  });

  describe('Aged Brie', () => {
    it('gains one quality per update', () => {
      expectItemState(updateOnce(AGED_BRIE, 5, 10), 4, 11);
    });

    it('gains two quality on the first update after the sell-by date', () => {
      expectItemState(updateOnce(AGED_BRIE, 0, 10), -1, 12);
    });

    it('never increases quality above fifty', () => {
      expectItemState(updateOnce(AGED_BRIE, 5, 50), 4, 50);
      expectItemState(updateOnce(AGED_BRIE, 0, 49), -1, 50);
      expectItemState(updateOnce(AGED_BRIE, -1, 50), -2, 50);
    });
  });

  describe('Sulfuras', () => {
    it('never changes sell-in or quality', () => {
      expectItemState(updateOnce(SULFURAS, 0, 80), 0, 80);
      expectItemState(updateOnce(SULFURAS, -1, 80), -1, 80);
    });
  });

  describe('Backstage passes', () => {
    it('gains one quality when more than ten days remain', () => {
      expectItemState(updateOnce(BACKSTAGE_PASS, 15, 20), 14, 21);
      expectItemState(updateOnce(BACKSTAGE_PASS, 11, 20), 10, 21);
    });

    it('gains two quality when ten days or fewer remain', () => {
      expectItemState(updateOnce(BACKSTAGE_PASS, 10, 20), 9, 22);
      expectItemState(updateOnce(BACKSTAGE_PASS, 6, 20), 5, 22);
    });

    it('gains three quality when five days or fewer remain', () => {
      expectItemState(updateOnce(BACKSTAGE_PASS, 5, 20), 4, 23);
      expectItemState(updateOnce(BACKSTAGE_PASS, 1, 20), 0, 23);
    });

    it('drops to zero quality after the concert', () => {
      expectItemState(updateOnce(BACKSTAGE_PASS, 0, 20), -1, 0);
      expectItemState(updateOnce(BACKSTAGE_PASS, -1, 20), -2, 0);
    });

    it('never increases quality above fifty', () => {
      expectItemState(updateOnce(BACKSTAGE_PASS, 15, 50), 14, 50);
      expectItemState(updateOnce(BACKSTAGE_PASS, 10, 49), 9, 50);
      expectItemState(updateOnce(BACKSTAGE_PASS, 5, 48), 4, 50);
      expectItemState(updateOnce(BACKSTAGE_PASS, 5, 50), 4, 50);
    });
  });

  describe('inventories and multiple updates', () => {
    it('updates each item independently', () => {
      const items = [
        new Item(NORMAL_ITEM, 10, 20),
        new Item(AGED_BRIE, 2, 0),
        new Item(SULFURAS, 0, 80),
      ];

      new GildedRose(items).updateQuality();

      expectItemState(items[0], 9, 19);
      expectItemState(items[1], 1, 1);
      expectItemState(items[2], 0, 80);
    });

    it('degrades a normal item over several days across the sell-by date', () => {
      const item = new Item(NORMAL_ITEM, 2, 10);
      const gildedRose = new GildedRose([item]);

      gildedRose.updateQuality();
      expectItemState(item, 1, 9);

      gildedRose.updateQuality();
      expectItemState(item, 0, 8);

      gildedRose.updateQuality();
      expectItemState(item, -1, 6);
    });

    it('supports an empty inventory', () => {
      expect(new GildedRose([]).updateQuality()).toEqual([]);
    });
  });

  describe('public contract', () => {
    it('returns the same items array after updating it in place', () => {
      const items = [new Item(NORMAL_ITEM, 10, 20)];
      const gildedRose = new GildedRose(items);

      const result = gildedRose.updateQuality();

      expect(result).toBe(items);
      expect(gildedRose.items).toBe(items);
      expectItemState(items[0], 9, 19);
    });

    it('starts with an empty inventory by default', () => {
      const gildedRose = new GildedRose();

      expect(gildedRose.items).toEqual([]);
      expect(gildedRose.updateQuality()).toEqual([]);
    });

    it('exposes the item properties given to the constructor', () => {
      const item = new Item(NORMAL_ITEM, 10, 20);

      expect(item.name).toBe(NORMAL_ITEM);
      expect(item.sellIn).toBe(10);
      expect(item.quality).toBe(20);
    });
  });

  describe('invalid input', () => {
    it('rejects a null inventory at construction', () => {
      expect(() => new GildedRose(null as unknown as Array<Item>)).toThrow(TypeError);
    });

    it('rejects a non-array inventory at construction', () => {
      expect(() => new GildedRose('not an array' as unknown as Array<Item>)).toThrow(
        'items must be an array',
      );
    });

    it('rejects a null item', () => {
      const gildedRose = new GildedRose([null as unknown as Item]);

      expect(() => gildedRose.updateQuality()).toThrow('item must not be null or undefined');
    });

    it('rejects an item without a name', () => {
      const gildedRose = new GildedRose([new Item(null as unknown as string, 5, 10)]);

      expect(() => gildedRose.updateQuality()).toThrow(
        'item name must not be null or undefined',
      );
    });

    it('rejects an item whose name is not a string', () => {
      const gildedRose = new GildedRose([new Item(42 as unknown as string, 5, 10)]);

      expect(() => gildedRose.updateQuality()).toThrow('item name must be a string');
    });
  });
});

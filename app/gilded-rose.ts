import { Item } from './item';
import { ItemUpdaterFactory } from './item-updater-factory';

export { Item } from './item';

export class GildedRose {
  readonly items: Array<Item>;

  private readonly updaterFactory = new ItemUpdaterFactory();

  constructor(items: Array<Item> = []) {
    if (!Array.isArray(items)) {
      throw new TypeError('items must be an array');
    }

    this.items = items;
  }

  updateQuality(): Array<Item> {
    for (const item of this.items) {
      this.updateItem(item);
    }

    return this.items;
  }

  private updateItem(item: Item): void {
    const updater = this.updaterFactory.updaterFor(item);
    updater.update(item);
  }
}

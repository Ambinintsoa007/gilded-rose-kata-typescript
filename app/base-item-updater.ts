import { Item } from './item';
import { ItemUpdater } from './item-updater';
import { MAX_QUALITY, MIN_QUALITY } from './item-rules';

/**
 * Template of a daily update: the quality changes, the sell-in date decreases,
 * then an expired item gets a second quality adjustment.
 * Subclasses only define how their quality evolves.
 */
export abstract class BaseItemUpdater implements ItemUpdater {
  update(item: Item): void {
    this.updateQualityForTheDay(item);
    item.sellIn = item.sellIn - 1;

    if (BaseItemUpdater.isExpired(item)) {
      this.updateQualityOnceExpired(item);
    }
  }

  protected abstract updateQualityForTheDay(item: Item): void;

  protected abstract updateQualityOnceExpired(item: Item): void;

  protected static increaseQuality(item: Item): void {
    if (item.quality < MAX_QUALITY) {
      item.quality = item.quality + 1;
    }
  }

  protected static decreaseQuality(item: Item, amount: number): void {
    if (item.quality > MIN_QUALITY) {
      item.quality = Math.max(MIN_QUALITY, item.quality - amount);
    }
  }

  protected static resetQuality(item: Item): void {
    item.quality = MIN_QUALITY;
  }

  private static isExpired(item: Item): boolean {
    return item.sellIn < 0;
  }
}

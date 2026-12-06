import { BaseItemUpdater } from './base-item-updater';
import { Item } from './item';

/**
 * Aged Brie improves as it gets older, including after its sell-by date.
 */
export class AgedBrieUpdater extends BaseItemUpdater {
  protected updateQualityForTheDay(item: Item): void {
    BaseItemUpdater.increaseQuality(item);
  }

  protected updateQualityOnceExpired(item: Item): void {
    BaseItemUpdater.increaseQuality(item);
  }
}

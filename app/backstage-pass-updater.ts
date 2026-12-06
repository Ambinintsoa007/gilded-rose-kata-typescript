import { BaseItemUpdater } from './base-item-updater';
import { Item } from './item';
import {
  BACKSTAGE_DOUBLE_INCREASE_THRESHOLD,
  BACKSTAGE_TRIPLE_INCREASE_THRESHOLD,
} from './item-rules';

/**
 * Backstage passes gain more value as the concert approaches, then become worthless.
 */
export class BackstagePassUpdater extends BaseItemUpdater {
  protected updateQualityForTheDay(item: Item): void {
    BaseItemUpdater.increaseQuality(item);

    if (item.sellIn < BACKSTAGE_DOUBLE_INCREASE_THRESHOLD) {
      BaseItemUpdater.increaseQuality(item);
    }

    if (item.sellIn < BACKSTAGE_TRIPLE_INCREASE_THRESHOLD) {
      BaseItemUpdater.increaseQuality(item);
    }
  }

  protected updateQualityOnceExpired(item: Item): void {
    BaseItemUpdater.resetQuality(item);
  }
}

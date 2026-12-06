import { BaseItemUpdater } from './base-item-updater';
import { Item } from './item';

/**
 * An item that loses quality every day, and loses it twice as fast once expired
 * (the daily loss is applied a second time after the sell-by date).
 */
export class DegradingItemUpdater extends BaseItemUpdater {
  constructor(private readonly qualityLossPerDay: number) {
    super();
  }

  protected updateQualityForTheDay(item: Item): void {
    BaseItemUpdater.decreaseQuality(item, this.qualityLossPerDay);
  }

  protected updateQualityOnceExpired(item: Item): void {
    BaseItemUpdater.decreaseQuality(item, this.qualityLossPerDay);
  }
}

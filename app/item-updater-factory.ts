import { AgedBrieUpdater } from './aged-brie-updater';
import { BackstagePassUpdater } from './backstage-pass-updater';
import { DegradingItemUpdater } from './degrading-item-updater';
import { Item } from './item';
import { ItemUpdater } from './item-updater';
import {
  AGED_BRIE,
  BACKSTAGE_PASSES,
  CONJURED_PREFIX,
  CONJURED_QUALITY_LOSS_PER_DAY,
  NORMAL_QUALITY_LOSS_PER_DAY,
  SULFURAS,
} from './item-rules';
import { SulfurasUpdater } from './sulfuras-updater';

/**
 * Chooses the {@link ItemUpdater} matching an item.
 */
export class ItemUpdaterFactory {
  private static readonly UPDATERS_BY_NAME: Readonly<Record<string, ItemUpdater>> = Object.freeze({
    [AGED_BRIE]: new AgedBrieUpdater(),
    [SULFURAS]: new SulfurasUpdater(),
    [BACKSTAGE_PASSES]: new BackstagePassUpdater(),
  });

  private static readonly DEFAULT_UPDATER: ItemUpdater = new DegradingItemUpdater(
    NORMAL_QUALITY_LOSS_PER_DAY,
  );

  private static readonly CONJURED_UPDATER: ItemUpdater = new DegradingItemUpdater(
    CONJURED_QUALITY_LOSS_PER_DAY,
  );

  updaterFor(item: Item): ItemUpdater {
    if (item === null || item === undefined) {
      throw new TypeError('item must not be null or undefined');
    }

    if (item.name === null || item.name === undefined) {
      throw new TypeError('item name must not be null or undefined');
    }

    if (typeof item.name !== 'string') {
      throw new TypeError('item name must be a string');
    }

    const updater = ItemUpdaterFactory.UPDATERS_BY_NAME[item.name];
    if (updater !== undefined) {
      return updater;
    }

    return item.name.startsWith(CONJURED_PREFIX)
      ? ItemUpdaterFactory.CONJURED_UPDATER
      : ItemUpdaterFactory.DEFAULT_UPDATER;
  }
}

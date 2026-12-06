import { Item } from './item';

/**
 * Applies the daily update rules of one kind of item.
 */
export interface ItemUpdater {
  update(item: Item): void;
}

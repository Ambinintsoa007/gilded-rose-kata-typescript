# Gilded Rose

This is the Gilded Rose kata in TypeScript, refactored with characterization tests and a deterministic
golden master.

## Getting started

Install dependencies:

```sh
npm install
```

## Design principles

- **One updater per behavior.** `ItemUpdaterFactory` chooses a strategy, `GildedRose` applies it, and each
  updater owns one rule. `GildedRose.updateQuality()` only orchestrates the daily update.
- **Explicit naming.** Names describe intent: `qualityLossPerDay`, `updateQualityOnceExpired`,
  `BACKSTAGE_DOUBLE_INCREASE_THRESHOLD`, `CONJURED_QUALITY_LOSS_PER_DAY`.
- **Controlled side effects.** The mutation of `Item.sellIn` and `Item.quality` is explicit and localized in
  the updaters. Business decisions are separated from the write operations as far as the kata allows.
- **Immutable references where appropriate.** `GildedRose.items` and the updater fields are `readonly`, but
  `Item` itself remains mutable because the kata requires in-place updates.
- **Explicit errors.** A non-array inventory, a null item, a missing item name or a non-string item name is
  rejected with a `TypeError` instead of being silently treated as a normal item.
- **Single source of truth.** Quality bounds, degradation rates, item names and the Conjured prefix live in
  `app/item-rules.ts`. No rule or magic string is duplicated.
- **No framework overhead.** There is no dependency-injection framework or production-style service layer;
  the factory and strategy classes are enough for this kata.

## Code organization

| File | Responsibility |
| --- | --- |
| `app/item.ts` | The kata's `Item` data class. |
| `app/item-rules.ts` | Quality bounds, thresholds, degradation rates and item-name constants. |
| `app/item-updater.ts` | `ItemUpdater` strategy interface. |
| `app/base-item-updater.ts` | Shared daily template: quality change, `sellIn` decrease, expired-item adjustment. |
| `app/degrading-item-updater.ts` | Degrading items, with a parameterizable daily quality loss (normal and Conjured). |
| `app/aged-brie-updater.ts` | Aged Brie's increasing-quality rule. |
| `app/backstage-pass-updater.ts` | Backstage passes' threshold and post-concert rules. |
| `app/sulfuras-updater.ts` | Sulfuras, which never changes. |
| `app/item-updater-factory.ts` | Selects the updater for an item and validates invalid inputs. |
| `app/gilded-rose.ts` | Public entry point and daily orchestration. |

`Item` and `GildedRose` are still exported from `app/gilded-rose.ts`; the `Item` implementation simply lives
in `app/item.ts` and is re-exported so existing consumers keep the same import path.

## Behavior

- Normal items lose 1 quality per day, and 2 quality per day once `sellIn` is negative.
- Aged Brie gains 1 quality per day, and 2 per day once expired, up to 50.
- Sulfuras never changes `sellIn` or `quality`.
- Backstage passes gain 1, 2 or 3 quality depending on the remaining days, and drop to 0 after the concert.
- Items whose name starts with `Conjured` lose 2 quality per day, and 4 per day once expired, never below 0.
- Quality is always kept between 0 and 50 by the rules that use the bounds; Sulfuras keeps its legendary 80.

`GildedRose.updateQuality()` mutates the items in place and returns the same `items` array, as required by the
existing TypeScript contract.

## Run the tests

Jest is the primary test framework. It contains the detailed characterization tests, the separate Conjured
tests, the historical golden master and the approval snapshot.

```sh
npm run test:jest
```

Mocha and Vitest remain available with meaningful smoke tests. No framework migration was performed.

```sh
npm run test:mocha
npm run test:vitest
```

`npm run test:vitest` uses `vitest run --coverage`, so it executes once and exits instead of entering watch mode.

Type-check the project without emitting JavaScript:

```sh
npm run compile
```

## Golden master

The reference file `test/jest/__fixtures__/golden-master.txt` was generated from the original, pre-refactoring
behavior. It covers the historical item names (`+5 Dexterity Vest`, `Aged Brie`, `Sulfuras, Hand of Ragnaros`
and `Backstage passes to a TAFKAL80ETC concert`), `sellIn` values from -2 to 15, quality values from 0 to 50,
three days of updates, plus the legendary Sulfuras quality of 80.

Conjured items are deliberately excluded from the golden master. Their intended behavior is covered by
`test/jest/conjured.spec.ts`, so the Conjured feature could be added without rewriting the historical
reference.

Only regenerate the golden master when a historical behavior change is intentional:

```sh
UPDATE_GOLDEN_MASTER=1 npx jest --runInBand test/jest/golden-master.spec.ts
```

Review the resulting diff carefully. Never regenerate the golden master to hide a regression.

## Run the TextTest fixture from the Command-Line

_You may need to install `ts-node`._

```sh
npx ts-node test/golden-master-text-test.ts
```

Or with a number of days as an argument:

```sh
npx ts-node test/golden-master-text-test.ts 10
```

Make sure the command works in a terminal before using TextTest.

## Run the TextTest approval test that comes with this project

There are instructions in the [TextTest Readme](../texttests/README.md) for setting up TextTest. You will need
to specify the Python executable and interpreter in [config.gr](../texttests/config.gr). Uncomment these lines:

    executable:${TEXTTEST_HOME}/python/texttest_fixture.py
    interpreter:python

## Intentional differences from the Java reference

- `GildedRose.updateQuality()` returns the `items` array, because that is the existing TypeScript public
  contract. The Java reference returns `void`.
- Invalid input raises a `TypeError` (the TypeScript idiom) rather than a Java `NullPointerException`. Because
  TypeScript types are erased at runtime, the item name is also checked to be a string.
- `npm run compile` runs `tsc --noEmit`: it verifies types without generating JavaScript files that could
  shadow the TypeScript sources in Jest, Mocha or Vitest. Tests run directly from TypeScript.
- `skipLibCheck` is enabled because the installed Jest, Mocha and Vite type declarations conflict with each
  other inside `node_modules`. Project sources are still fully type-checked with `strict` mode.
- `Item` lives in its own module and is re-exported from `app/gilded-rose.ts`, preserving the original import
  path while avoiding circular imports between the orchestrator and the updaters.
- Jest is the reference test suite, mirroring the Java `GildedRoseTest` and `GoldenMasterTest`. The existing
  Mocha and Vitest suites are kept as smoke tests instead of being migrated.

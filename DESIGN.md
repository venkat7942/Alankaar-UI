# Alankara Royal: design

**Brand.** Alankara sells Indian jewellery, sarees, traditional wear and pooja goods to families in the United States. It should feel like a jewel box: dark, warm, quiet, with gold only where the eye should go.

**Thesis.** One ground of royal purple, one line of gold, and the goods in the light.

## Colors

| Name      | Value     | Where it is set                 | Role                                         |
| --------- | --------- | ------------------------------- | -------------------------------------------- |
| Ground    | `#28143e` | Background 1                    | The page, under a violet glow and a fine pattern |
| Wash      | `#38204d` | Background 2                    | The dark band, the filter box                |
| Ink       | `#f7e8d2` | Text                            | All reading text                             |
| Soft      | `#e2c698` | `--royal-soft`                  | Small lines, prices                          |
| Gold      | `#cba66c` | Accent 2                        | The one main button of a section, thin lines |
| Button    | `#5b3470` | Accent 1                        | Every other button, with a gold edge         |
| Header    | `#321847` | `--royal-head`                  | Header, menus, bag                           |
| Deep      | `#1e102e` | `--royal-deep`                  | Footer                                       |
| Sale      | `#ffb3bf` | `--royal-sale`                  | A lowered price                              |

Text needs a contrast of 4.5 to 1. Fields are ivory with dark text.

## Type

Four free fonts (SIL Open Font License), the same files as on the website, loaded by `snippets/royal-fonts.liquid`.

- **Amita**, letters in the Devanagari style: the name and the headings, never below 20 px.
- **Great Vibes**, a flowing script: only the line above a heading, never below 27 px and never in capitals.
- **Tiro Telugu**: text, small headings, names of goods on cards and the large price.
- **Anek Telugu**: small lines, prices on cards and buttons. Buttons are spaced capitals.

Hero 43 to 96 px, headings 28 to 46 px, text 16 px.

## Spacing and composition

Content at most 1400 px wide, 5% at the sides. Sections 54 px above and below. Two products beside each other on a phone, four on a computer, three beside the filters. No shadows on cards. Square corners.

## Components

- **Arch:** the hero and the collections only. Product photos keep square corners, so the goods are seen whole.
- **Card:** photo 4 to 5 with a gold line, name, price, "Add to bag", heart. "Choose options" when there is a size or color.
- **Header:** lotus, name and line on the left; Search, Log in, Wishlist and Bag as words on the right; the menu between two gold lines.
- **Footer:** centered, lotus and name first.

## Do

- One gold button in a section.
- "Photography pending" when there is no photo.
- Show only parts that lead somewhere.

## Do not

- Pictures of something else in place of a product.
- Counters of visitors, false scarcity, invented reviews.
- Healing or spiritual promises for karungali and other goods.

## Motion

Only the line at the top moves by itself. It has a stop button and stands still for people who asked their device for less movement.

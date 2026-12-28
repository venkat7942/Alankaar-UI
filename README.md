# Alankara Royal: the Shopify theme

The look of the Alankara website (purple, gold lines, letters in the Indian style, photos in arches) as a theme for Shopify's own online store. It is built on your theme "Generated Data Theme". This branch holds only the theme, so Shopify can be connected to it. The app itself is on `main`.

## Put it in your store

**With GitHub, so that later changes arrive by themselves.** Shopify admin, Online Store, Themes, Add theme, Connect from GitHub, repository `Alankaar-UI`, branch `shopify-theme`. Changes made in Shopify's editor are saved back to this branch.

**With a file.** Themes, Add theme, Upload zip file.

It arrives unpublished. Look at it with Preview, and press Publish only when you like it.

## Then, once

1. **Collections.** The home page looks for collections with these addresses. Any that you do not have is left out. When you have none of them, the first eight of your store that hold products are shown.
   `temple-jewellery`, `traditional-sarees`, `men`, `boys`, `girls`, `ritual-brassware`, `karungali-mala`, `pooja-samagri`, `dhoop-fragrance`, `camphor`, `kumkum-turmeric`, `royal-watches`, `bracelets-bangles`, `festive-gifts`
2. **Menu.** Content, Menus, Main menu. Put the sub-categories inside their category: they then appear in the drop-down, as buttons on the category page, and in the way back at the top of a page.
3. **Wishlist.** Works by itself. For an address of its own: Online Store, Pages, Add page, title "Wishlist", theme template `wishlist`, then choose the page in the theme editor: Header, Wishlist page.
4. **Occasions.** The part "Celebrate Every Occasion" is hidden until you choose collections for it in the theme editor.
5. **Filters.** Shopify's free app Search & Discovery decides which filters a collection shows.

## Good to know

- A product or collection without a photo says "Photography pending". The earrings on the home page are a museum piece, free of rights, and their caption says that they are not for sale. Choose your own picture in the hero.
- The wishlist is kept in the visitor's browser, as on the website.
- Colors, name, logo and hearts: theme editor, Theme settings.
- **Fonts.** The same four files as on the website, free for shops (SIL Open Font License): Amita, Great Vibes, Tiro Telugu, Anek Telugu. They are used as long as Theme settings, Typography says "Serif". Any other font chosen there replaces them.
- **"Jewellery we love"** on the home page shows museum pieces with their photographers. They are not for sale. Remove the section in the theme editor when you do not want it.
- The look is in `assets/royal.css`, the wishlist and the moving line in `assets/royal.js`. New parts begin with `royal-`.
- `DESIGN.md` holds the rules of the look.

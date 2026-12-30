import Link from "next/link";
import type { ReactNode } from "react";
import type { Answer } from "@alankara/shared/dto/answers";
import { HOUSE_LINE } from "@alankara/shared/utilities/house";
import Effects from "./Effects";
import Header from "./Header";
import { menuOf } from "./goods";
import RoyalFooter from "./RoyalFooter";
import Ticker from "./Ticker";
import "./shop.css";
import "./royal.css";
import "./motion.css";

/** The website around a page. The admin's previews use the same one. */
export default function Frame({ shop: s, children }: { shop: Answer<"/site/shop">; children: ReactNode }) {
  const menu = menuOf(s);
  return (
    <div className={`shop ${s.practice ? "s-sample" : ""}`}>
      <a href="#content" className="s-skip">
        Skip to the content
      </a>
      {s.announcement ? (
        <p className="s-news">
          {s.announcement.link ? <Link href={s.announcement.link}>{s.announcement.text}</Link> : s.announcement.text}
        </p>
      ) : (
        <Ticker text={HOUSE_LINE} />
      )}
      <Effects />
      <Header name={s.name} links={menu} social={s.footer.social} phone={s.phone} />
      <main id="content">{children}</main>
      <RoyalFooter shop={s} menu={menu} />
      {s.practice && (
        <p className="s-practice">
          Practice shop · Sample products and prices · Photos show the style, not the exact piece · No real money,
          nothing is shipped
        </p>
      )}
    </div>
  );
}

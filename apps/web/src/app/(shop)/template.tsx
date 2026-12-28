/** Fades a new page in. It is made again for every page, and never holds the page back. */
export default function Enter({ children }: { children: React.ReactNode }) {
  return <div className="s-enter">{children}</div>;
}

import { forwardRef } from "react";
import { navigate } from "./router";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; scroll?: boolean; prefetch?: boolean };

const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, scroll, prefetch: _p, onClick, children, ...rest }, ref) {
  return (
    <a
      ref={ref}
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
        if (href.startsWith("#")) {
          e.preventDefault();
          document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
          return;
        }
        if (/^https?:/.test(href)) return;
        e.preventDefault();
        navigate(href, { scroll });
      }}
    >
      {children}
    </a>
  );
});
export default Link;

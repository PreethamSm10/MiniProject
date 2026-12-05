import * as React from "react";
import { useInView } from "framer-motion";
import { cn } from "../../lib/utils";
export function ScrollReveal({ children, delay = 0, once = true, margin = "-100px", className, style, ...props }) {
    const ref = React.useRef(null);
    const isInView = useInView(ref, { once, margin });
    return (<div ref={ref} className={cn("scroll-reveal", isInView && "is-visible", className)} style={{
            transitionDelay: `${delay}ms`,
            ...style,
        }} {...props}>
      {children}
    </div>);
}

import { useEffect } from "react";

/**
 * Marks private or unknown pages as "do not index".
 * The public page sets `index, follow` again in useSeo, so navigating back
 * to the portfolio restores normal indexing.
 */
export default function useNoIndex() {
  useEffect(() => {
    let node = document.head.querySelector('meta[name="robots"]');

    if (!node) {
      node = document.createElement("meta");
      node.setAttribute("name", "robots");
      document.head.appendChild(node);
    }

    node.setAttribute("content", "noindex, nofollow");
  }, []);
}

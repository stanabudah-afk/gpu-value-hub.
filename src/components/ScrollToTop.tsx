import { useEffect } from "react";
import { useLocation } from "wouter";

/**
 * Resets scroll position to the top whenever the route (pathname) changes.
 * wouter does not restore scroll on navigation, so without this the next
 * page inherits the previous page's scroll offset.
 */
export function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return null;
}

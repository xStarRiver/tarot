"use client";

import ReactDOM from "react-dom";

// globals.css @imports the Google Fonts stylesheet, which the browser only
// discovers after downloading globals.css. Open both font connections up front
// (Next 16 docs: generate-metadata › Resource hints).
export function FontPreconnect() {
  ReactDOM.preconnect("https://fonts.googleapis.com");
  ReactDOM.preconnect("https://fonts.gstatic.com", { crossOrigin: "anonymous" });
  return null;
}

import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";
import prefixer from "postcss-prefix-selector";
import cssnano from "cssnano";

export default {
  plugins: [
    tailwindcss(),
    autoprefixer(),
    prefixer({
      prefix: ".bm",
      transform: function (prefix, selector, prefixedSelector) {
        if (selector.startsWith(prefix) || selector.startsWith("html") || selector.startsWith("body") || selector.includes(":root")) {
          return selector;
        }
        return prefixedSelector;
      },
    }),
    ...(process.env.NODE_ENV === "production" ? [cssnano()] : []),
  ],
};

const prefixer = require("postcss-prefix-selector");

module.exports = {
  plugins: [
    require("tailwindcss"),
    require("autoprefixer"),
    prefixer({
      prefix: ".bm",
      transform: function (prefix, selector, prefixedSelector) {
        if (selector.startsWith(prefix) || selector.startsWith("html") || selector.startsWith("body") || selector.includes(":root")) {
          return selector;
        }
        return prefixedSelector;
      },
    }),
    ...(process.env.NODE_ENV === "production" ? [require("cssnano")] : []),
  ],
};

// The look and words of the Blog page in this project. The page itself is panel.js.
import { configureBlogPanel } from "./panel.js";

configureBlogPanel({
  // The admin panel's language, for dates (e.g. "hu", "de-AT").
  locale: "en",

  // false when the admin panel's own layout already shows the page title.
  showTitle: true,

  // The admin panel's existing CSS classes, for the elements it already has. An element listed here uses only these
  // classes; one that is left out uses the page's own, coloured by theme.css. All names: README.md.
  classes: {
    // button: "btn", buttonPrimary: "btn btn-primary", card: "card", input: "form-control", …
  },

  // The admin panel's words, in its language. A label left out stays English. All names: DEFAULT_LABELS in panel.js.
  labels: {
    title: "Blog készítő", // the page's name in every language, like its menu item
    // findIdeas: "Find new ideas", …
  },
});

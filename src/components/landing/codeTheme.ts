import type { PrismTheme } from "prism-react-renderer";

// Go and YAML on the landing's white panels, in the colors of the illustrations.
export const codeTheme: PrismTheme = {
  plain: { color: "#182f49" },
  styles: [
    { types: ["keyword", "builtin", "atrule", "key"], style: { color: "#1160a3" } },
    { types: ["function"], style: { color: "#8b3f80" } },
    { types: ["string", "char"], style: { color: "#b03a20" } },
    { types: ["number", "boolean"], style: { color: "#8a5300" } },
    { types: ["comment"], style: { color: "#5a7085" } },
    { types: ["punctuation", "operator"], style: { color: "#4a6078" } },
  ],
};

/** FIFA trigrammes used in the squad data. Unknown codes fall back to the code itself. */
const NAMES: Record<string, string> = {
  MAR: "Morocco",
  CGO: "Congo",
  COD: "DR Congo",
  BFA: "Burkina Faso",
  BOL: "Bolivia",
  BRA: "Brazil",
  JOR: "Jordan",
  NED: "Netherlands",
  SEN: "Senegal",
  CMR: "Cameroon",
  CIV: "Ivory Coast",
  NGA: "Nigeria",
  GAB: "Gabon",
  LBR: "Liberia",
};

export const countryName = (code?: string | null) => (code ? (NAMES[code] ?? code) : "");

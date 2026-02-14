export function statusToColor(code) {
  // TM codes: onsale, offsaled, canceled, postponed, rescheduled
  switch ((code || "").toLowerCase()) {
    case "onsale": return "green";
    case "offsale": return "red";
    case "canceled": return "black";
    case "postponed":
    case "rescheduled": return "orange";
    default: return "gray";
  }
}

// 2028 generic House ballot, national. Opened Dec 22 2026. Same row shape as the 2026 generic ballot list, and only
// pollsters the generic ballot average already listed. Add a poll by adding a row.
import type { Poll } from "@/app/_polling/lib/buildDailyModel";

export const GENERIC_2028: Poll[] = [
  { pollster: "On Point Polling", endDate: "2026-12-20", sampleSize: 1005, sampleType: "LV", results: { Democrats: 47.8, Republicans: 38.1 } },   // On Point Christmas national poll, Dec 20, likely voters; registered voters 46.9 to 35.8 among 1,754
  { pollster: "Clarity Campaign Labs", endDate: "2026-12-11", sampleSize: 1120, sampleType: "RV", results: { Democrats: 49, Republicans: 44 } },   // Dec 4 to 11, registered voters
  { pollster: "On Point Polling", endDate: "2026-12-05", sampleSize: 1006, sampleType: "LV", results: { Democrats: 49.5, Republicans: 37.8, Other: 6.3, Undecided: 6.3 } },   // On Point national poll, Dec 5, likely voters, leaned; registered voters 49.0 to 36.5
  { pollster: "Cygnal (R)", endDate: "2026-12-03", sampleSize: 1500, sampleType: "LV", results: { Democrats: 50, Republicans: 38, Undecided: 12 } },   // Dec 1 to 3, likely 2028 general election voters
  { pollster: "Prolific", endDate: "2026-12-01", sampleSize: 1318, sampleType: "RV", results: { Democrats: 52.1, Republicans: 43.2 } },   // Nov 30 to Dec 1, registered voters
];

// Single shared "now" for both Gantt charts and the recurrence-expansion engine — evaluated
// once at module load (stable for the page's lifetime), so the vehicle Gantt, driver Gantt,
// and instance-status computation all agree on the same real moment instead of each drifting
// against its own hardcoded reference date.
export const HOUR_MS = 3600000

const now = new Date()
export const NOW_MS = now.getTime()
export const TODAY_START_MS = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

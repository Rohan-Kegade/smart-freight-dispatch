import type { TripMilestone } from "@prisma/client"
import { prisma } from "./prisma.js"

export const MILESTONE_ORDER: TripMilestone[] = ["pickup", "transit", "drop", "delivered"]

/** Advances a trip to `milestone`, clawing back some of the outstanding delay (unless the
 * trip is being closed out as Delivered, where it's left as-is). Shared by the staff-side
 * trip tracking board and the driver portal's self-service milestone update. */
export function applyMilestoneUpdate(tripId: string, milestone: TripMilestone) {
  return prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUniqueOrThrow({ where: { id: tripId } })
    const etaDeltaMin = milestone === "delivered" ? trip.etaDeltaMin : Math.max(0, trip.etaDeltaMin - 10)
    return tx.trip.update({ where: { id: tripId }, data: { milestone, etaDeltaMin, lastUpdateMin: 0 } })
  })
}

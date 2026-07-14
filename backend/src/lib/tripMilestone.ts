import type { TripMilestone } from "@prisma/client"
import { prisma } from "./prisma.js"

export const MILESTONE_ORDER: TripMilestone[] = ["pickup", "transit", "drop", "delivered"]

/** Advances a trip to `milestone`, clawing back some of the outstanding delay (unless the
 * trip is being closed out as Delivered, where it's left as-is). Shared by the staff-side
 * trip tracking board and the driver portal's self-service milestone update.
 *
 * Closing a trip out as "delivered" also frees the vehicle/driver back to "idle" — without
 * this they'd stay stuck "ontrip"/"onduty" forever after delivery, silently shrinking the
 * pool of resources the matching engine (which only looks at status: "idle") has to offer. */
export function applyMilestoneUpdate(tripId: string, milestone: TripMilestone) {
  return prisma.$transaction(async (tx) => {
    const trip = await tx.trip.findUniqueOrThrow({ where: { id: tripId } })
    const etaDeltaMin = milestone === "delivered" ? trip.etaDeltaMin : Math.max(0, trip.etaDeltaMin - 10)
    const updated = await tx.trip.update({ where: { id: tripId }, data: { milestone, etaDeltaMin, lastUpdateMin: 0 } })

    if (milestone === "delivered" && trip.milestone !== "delivered") {
      await tx.vehicle.updateMany({ where: { id: trip.vehicleId, status: "ontrip" }, data: { status: "idle", driverId: null } })
      await tx.driver.updateMany({ where: { id: trip.driverId, status: "onduty" }, data: { status: "idle" } })
    }

    return updated
  })
}

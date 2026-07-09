import { z } from "zod"

export const requestStatusSchema = z.enum(["draft", "pending", "scheduled", "inprogress", "completed", "cancelled"])
export const requestPrioritySchema = z.enum(["standard", "urgent", "critical"])
export const cargoCategorySchema = z.enum(["Perishable", "Fragile", "Hazmat", "Liquid", "ODC", "StandardDry"])
export const deliveryModeSchema = z.enum(["fixed", "flexible"])
export const requestFrequencySchema = z.enum(["daily", "weekly", "custom"])

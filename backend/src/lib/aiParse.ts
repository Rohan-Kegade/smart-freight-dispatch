import { GoogleGenAI } from "@google/genai"

// Constructed lazily (not at module load) so a missing GEMINI_API_KEY only breaks
// this one endpoint, not the whole server — requests.ts imports this eagerly at boot.
let client: GoogleGenAI | undefined
function getClient(): GoogleGenAI {
  if (!client) client = new GoogleGenAI({})
  return client
}

const CARGO_CATEGORIES = ["Perishable / Refrigerated", "Fragile", "Hazmat", "Liquid", "Oversized / ODC", "Standard Dry", "Livestock"]
const VEHICLE_TYPES = ["mini", "flatbed", "reefer", "container", "van"]

export interface ParsedRequestFields {
  clientName?: string
  contactPerson?: string
  phone?: string
  cargoDesc?: string
  categories?: string[]
  weight?: number
  weightUnit?: "kg" | "tons"
  volume?: number
  volumeUnit?: "cbm" | "ft"
  specialNotes?: string
  pickup?: string
  drop?: string
  pickupDT?: string
  deliveryDT?: string
  deliveryMode?: "fixed" | "flexible"
  deliveryWindow?: string
  priority?: "standard" | "urgent" | "critical"
  prefVehicle?: string
  prefDriver?: string
  budget?: number
}

// Split across two calls rather than one ~19-property schema — empirically, gemini-3.5-flash's
// structured JSON output degenerates once a schema has "too many" optional properties (all of
// them left un-`required` so the model never invents a value it doesn't have): it emits a
// syntactically valid but wildly truncated object (observed: 3 fields out of 19, every time,
// regardless of thinking_level or max_output_tokens), silently dropping properties like drop/
// deliveryDT even when the source text states them outright. Two ~10-property schemas each
// reliably return everything the text supports, so the call is split logistics-fields vs.
// cargo/preference-fields and run concurrently to keep latency roughly the same as one call
// (at the cost of 2x the Gemini quota per parse).
const logisticsSchema = {
  type: "object",
  properties: {
    clientName: { type: "string", description: "Client / company name" },
    contactPerson: { type: "string", description: "Contact person's name" },
    phone: { type: "string", description: "Contact phone number" },
    pickup: { type: "string", description: "Pickup location / address" },
    drop: { type: "string", description: "Drop-off / delivery location / address" },
    pickupDT: {
      type: "string",
      description:
        "Pickup date & time as 'YYYY-MM-DDTHH:mm', resolving relative expressions (e.g. 'tomorrow morning') against the current date/time given in the system instruction. If only a date is implied, pick a sensible default time of day from context (morning→09:00, afternoon→14:00, evening→18:00; otherwise 09:00).",
    },
    deliveryDT: { type: "string", description: "Delivery date & time as 'YYYY-MM-DDTHH:mm', only if explicitly mentioned" },
    deliveryMode: { type: "string", enum: ["fixed", "flexible"] },
    deliveryWindow: { type: "string", description: "Delivery window description if flexible, e.g. 'within 3 days'" },
    priority: { type: "string", enum: ["standard", "urgent", "critical"], description: "Infer from urgency language; omit if no urgency is indicated" },
  },
  required: [],
}

const cargoSchema = {
  type: "object",
  properties: {
    cargoDesc: { type: "string", description: "Description of the cargo/goods being shipped" },
    categories: { type: "array", items: { type: "string", enum: CARGO_CATEGORIES }, description: "Cargo category tags that apply" },
    weight: { type: "number", description: "Cargo weight, numeric value only" },
    weightUnit: { type: "string", enum: ["kg", "tons"] },
    volume: { type: "number", description: "Cargo volume, numeric value only" },
    volumeUnit: { type: "string", enum: ["cbm", "ft"] },
    specialNotes: { type: "string", description: "Special handling notes (fragile, temperature, tail lift, etc.)" },
    prefVehicle: { type: "string", enum: VEHICLE_TYPES, description: "Preferred vehicle type, only if explicitly mentioned or clearly implied by the cargo" },
    prefDriver: { type: "string", description: "A specific driver requested or excluded by name, only if a person's name is explicitly mentioned as a driver preference" },
    budget: { type: "number", description: "Budget or rate mentioned, numeric value only" },
  },
  required: [],
}

async function extract<T>(text: string, istNow: string, schema: object): Promise<T> {
  const interaction = await getClient().interactions.create({
    model: "gemini-3.5-flash",
    system_instruction: `You are a data-extraction assistant for a freight/transport dispatch system in India. Extract structured fields from the user's free-text description of a transport request. Only include a field if the text actually states or clearly implies it — never invent or guess a value the text doesn't support.

Current date & time (IST, UTC+5:30): ${istNow}`,
    input: text,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema,
    },
    generation_config: { thinking_level: "minimal", max_output_tokens: 2048 },
  })

  if (!interaction.output_text) return {} as T
  try {
    return JSON.parse(interaction.output_text) as T
  } catch {
    return {} as T
  }
}

export async function parseTransportRequestText(text: string): Promise<ParsedRequestFields> {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 16)

  const [logistics, cargo] = await Promise.all([
    extract<ParsedRequestFields>(text, istNow, logisticsSchema),
    extract<ParsedRequestFields>(text, istNow, cargoSchema),
  ])

  return { ...logistics, ...cargo }
}

/** Transcribes a dictated transport-request audio clip via Gemini's audio understanding —
 *  same client/model as text parsing, just fed an audio content block instead of a string. */
export async function transcribeAudio(base64Audio: string, mimeType: string): Promise<string> {
  const interaction = await getClient().interactions.create({
    model: "gemini-3.5-flash",
    system_instruction:
      "Transcribe the following audio verbatim. Return only the spoken words as plain text — no formatting, no commentary, no timestamps.",
    input: [{ type: "audio", data: base64Audio, mime_type: mimeType }],
    generation_config: { thinking_level: "minimal", max_output_tokens: 2048 },
  })

  return interaction.output_text?.trim() ?? ""
}

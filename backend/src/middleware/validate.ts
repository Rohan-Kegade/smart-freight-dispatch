import type { NextFunction, Request, Response } from "express"
import type { ZodTypeAny } from "zod"

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }))
      // Surfaces the first field-level message (e.g. "Employee ID is required") instead of a
      // generic "failed validation" — this is the only message the client's toast ever shows.
      res.status(400).json({ error: "validation_error", message: issues[0]?.message ?? "Request body failed validation", issues })
      return
    }
    req.body = result.data
    next()
  }
}

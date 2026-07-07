import type { NextFunction, Request, Response } from "express"
import type { ZodTypeAny } from "zod"

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      res.status(400).json({
        error: "validation_error",
        message: "Request body failed validation",
        issues: result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      })
      return
    }
    req.body = result.data
    next()
  }
}

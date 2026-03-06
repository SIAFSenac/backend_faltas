import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

type UserRole = "INSTRUCTOR" | "COORDINATION" | "SUPER_ADMIN";

export function roleMiddleware(roles: UserRole | UserRole[]) {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];

  return (req: AuthRequest, res: Response, next: NextFunction) => {

    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    next();
  };
}

import { Request, Response, NextFunction } from "express";

export function authorizeRole(allowedRoles: string[]) {
  return (req: any, res: Response, next: NextFunction) => {

    const userRole = req.user?.role;

    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        error: "Acesso não autorizado."
      });
    }

    next();
  };
}

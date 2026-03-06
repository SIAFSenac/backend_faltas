import { Request, Response } from "express";
import { InstructorService } from "./instructor.service";

const service = new InstructorService();

export class InstructorController {

  async create(req: Request, res: Response) {
    try {
      const result = await service.create(req.body);
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async list(req: Request, res: Response) {
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    const page = hasPagination ? Number(req.query.page) || 1 : undefined;
    const limit = hasPagination ? Number(req.query.limit) || 10 : undefined;
    const role = req.query.role ? String(req.query.role) as any : undefined;
    const q = req.query.q ? String(req.query.q).trim() : undefined;
    const result = await service.list({
      page,
      limit,
      role,
      q: q || undefined,
    });
    return res.json(result);
  }

  async update(req: Request, res: Response) {
    try {
      const result = await service.update(
        Number(req.params.id),
        req.body
      );
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const result = await service.resetPassword(
        Number(req.params.id)
      );
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const result = await service.delete(
        Number(req.params.id)
      );
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

}

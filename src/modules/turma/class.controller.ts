import { Request, Response } from "express";
import { ClassService } from "./class.service";
import { AuthRequest } from "../../shared/middlewares/auth.middleware";

export class ClassController {

  private service = new ClassService();

  async create(req: Request, res: Response) {
    try {
      const result = await this.service.create(req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async list(req: AuthRequest, res: Response) {
    try {
      const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
      const page = hasPagination ? Number(req.query.page) || 1 : undefined;
      const limit = hasPagination ? Number(req.query.limit) || 10 : undefined;
      const q = req.query.q ? String(req.query.q).trim() : undefined;
      const instructorId = req.user?.role === "INSTRUCTOR" ? Number(req.user.id) : undefined;
      const result = await this.service.list(page, limit, instructorId, q);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      const instructorId = req.user?.role === "INSTRUCTOR" ? Number(req.user.id) : undefined;
      const result = await this.service.getById(id, instructorId);
      res.json(result);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const result = await this.service.update(id, req.body);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const result = await this.service.delete(id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}

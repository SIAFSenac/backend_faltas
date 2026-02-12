import { Request, Response } from "express";
import { ResponsibleService } from "./responsible.service";

const service = new ResponsibleService();

export class ResponsibleController {

  async create(req: Request, res: Response) {
    try {
      const result = await service.create(req.body);
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async list(req: Request, res: Response) {
    const result = await service.list();
    return res.json(result);
  }

  async listByStudent(req: Request, res: Response) {
    const { studentId } = req.params;
    const result = await service.listByStudent(Number(studentId));
    return res.json(result);
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await service.update(Number(id), req.body);
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await service.delete(Number(id));
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}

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
    const result = await service.list();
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

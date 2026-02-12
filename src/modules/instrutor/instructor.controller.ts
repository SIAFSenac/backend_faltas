import { Request, Response } from "express";
import { InstructorService } from "./instructor.service";

const service = new InstructorService();

export class InstructorController {

  async create(req: Request, res: Response) {
    try {
      const instructor = await service.create(req.body);
      return res.json(instructor);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async list(req: Request, res: Response) {
    const instructors = await service.list();
    return res.json(instructors);
  }
}

import { Request, Response } from "express";
import { ClassService } from "./class.service";

const service = new ClassService();

export class ClassController {

  async create(req: Request, res: Response) {
    try {
      const classItem = await service.create(req.body);
      return res.json(classItem);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async list(req: Request, res: Response) {
    const classes = await service.list();
    return res.json(classes);
  }
}

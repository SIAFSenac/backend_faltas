import { Request, Response } from "express";
import { StudentService } from "./student.service";

const service = new StudentService();

export class StudentController {

  async create(req: Request, res: Response) {
    try {
      const student = await service.create(req.body);
      return res.json(student);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async list(req: Request, res: Response) {
    const students = await service.list();
    return res.json(students);
  }
}

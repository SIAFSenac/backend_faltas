import { Request, Response } from "express";
import { AbsenceService } from "./absence.service";

const service = new AbsenceService();

export class AbsenceController {

  async create(req: Request, res: Response) {
    try {
      const result = await service.registerAbsence(req.body);
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async listByStudent(req: Request, res: Response) {
    try {
      const { studentId } = req.params;

      const result = await service.listByStudent(Number(studentId));

      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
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

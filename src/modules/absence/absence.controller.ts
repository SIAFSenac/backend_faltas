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
}

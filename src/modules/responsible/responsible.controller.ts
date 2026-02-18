import { Request, Response } from "express";
import { ResponsibleService } from "./responsible.service";

const service = new ResponsibleService();

export class ResponsibleController {

  async create(req: Request, res: Response) {
    try {
      const result = await service.create(req.body);
      return res.status(201).json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async list(req: Request, res: Response) {
    try {
      const result = await service.list();
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async listByStudent(req: Request, res: Response) {
    try {
      const { studentId } = req.params;

      const parsedId = Number(studentId);

      if (isNaN(parsedId)) {
        return res.status(400).json({ error: "Invalid studentId" });
      }

      const result = await service.listByStudent(parsedId);
      return res.json(result);

    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const parsedId = Number(id);

      if (isNaN(parsedId)) {
        return res.status(400).json({ error: "Invalid id" });
      }

      const result = await service.update(parsedId, req.body);
      return res.json(result);

    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const parsedId = Number(id);

      if (isNaN(parsedId)) {
        return res.status(400).json({ error: "Invalid id" });
      }

      const result = await service.delete(parsedId);
      return res.json(result);

    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}

import { Request, Response } from "express";
import { FollowUpService } from "./followUp.service";

const service = new FollowUpService();

export class FollowUpController {

  async list(req: Request, res: Response) {
    try {
      const result = await service.listMonitoring();
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async attempt(req: Request, res: Response) {
    try {
      const result = await service.registerAttempt(req.body);
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async advance(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await service.advanceStep(Number(id));
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async resolve(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await service.resolveCase(Number(id));
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async confirm(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await service.confirmEvasion(Number(id));
      return res.json(result);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}

import { Request, Response } from "express";
import { ContactAttemptService } from "./contactAttempt.service";
import { AuthRequest } from "../../shared/middlewares/auth.middleware";

const service = new ContactAttemptService();

export class ContactAttemptController {

  async create(req: AuthRequest, res: Response) {
    try {
      const result = await service.create({
        ...req.body,
        instructorId: Number(req.user?.id),
      });
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async listByFollowUp(req: Request, res: Response) {
    const { followUpId } = req.params;
    const result = await service.listByFollowUp(Number(followUpId));
    return res.json(result);
  }
}

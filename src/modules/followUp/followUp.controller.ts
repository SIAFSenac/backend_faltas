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
      const resolvedBy = req.body?.resolvedBy;
      const result = await service.resolveCase(Number(id), resolvedBy);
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


  async summary(req: Request, res: Response) {
    const result = await service.getSummary();
    return res.json(result);
  }

  async listByStep(req: Request, res: Response) {

    const { step, page = 1, limit = 20 } = req.query;

    if (!step) {
      return res.status(400).json({ error: "Step é obrigatório." });
    }

    const result = await service.listByStep(
      String(step),
      Number(page),
      Number(limit)
    );

    return res.json(result);
  }

  async getHistory(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const result = await service.getHistory(Number(id));

    return res.json(result);

  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
}


async regress(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const result = await service.regress(Number(id));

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

async listResolved(req: Request, res: Response) {
  try {
    const { page = 1, limit = 20, resolvedBy, studentId, q } = req.query;

    const result = await service.listResolved({
      page: Number(page),
      limit: Number(limit),
      resolvedBy: resolvedBy ? String(resolvedBy) as any : undefined,
      studentId: studentId ? Number(studentId) : undefined,
      q: q ? String(q) : undefined,
    });

    return res.json(result);
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
}



}

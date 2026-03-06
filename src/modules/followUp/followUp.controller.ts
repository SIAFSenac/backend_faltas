import { Request, Response } from "express";
import { FollowUpService } from "./followUp.service";
import { AuthRequest } from "../../shared/middlewares/auth.middleware";
import { Class, FollowUp, Student } from "../../models";

const service = new FollowUpService();

export class FollowUpController {
  private async instructorOwnsStudent(instructorId: number, studentId: number) {
    const student = await Student.findByPk(studentId);
    if (!student) return false;

    const cls = await Class.findOne({
      where: {
        id: student.classId,
        instructorId,
      },
    });

    return !!cls;
  }

  private async instructorOwnsFollowUp(instructorId: number, followUpId: number) {
    const followUp = await FollowUp.findByPk(followUpId);
    if (!followUp) return false;
    return this.instructorOwnsStudent(instructorId, followUp.studentId);
  }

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

  async resolve(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userRole = String(req.user?.role || "");
      const userId = Number(req.user?.id);

      if (userRole === "INSTRUCTOR") {
        const canManage = await this.instructorOwnsFollowUp(userId, Number(id));
        if (!canManage) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }

      const resolvedBy = userRole === "INSTRUCTOR" ? "INSTRUCTOR" : "COORDINATION";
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

async listByStudent(req: AuthRequest, res: Response) {
  try {
    const { studentId } = req.params;
    const userRole = String(req.user?.role || "");
    const userId = Number(req.user?.id);

    if (userRole === "INSTRUCTOR") {
      const canManage = await this.instructorOwnsStudent(userId, Number(studentId));
      if (!canManage) {
        return res.status(403).json({ error: "Forbidden" });
      }
    }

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

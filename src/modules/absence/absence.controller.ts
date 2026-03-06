import { Response } from "express";
import { AbsenceService } from "./absence.service";
import { AuthRequest } from "../../shared/middlewares/auth.middleware";
import { Absence, Class, Student } from "../../models";

const service = new AbsenceService();

export class AbsenceController {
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

  private async instructorOwnsAbsence(instructorId: number, absenceId: number) {
    const absence = await Absence.findByPk(absenceId);
    if (!absence) return false;
    return this.instructorOwnsStudent(instructorId, absence.studentId);
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const userId = Number(req.user?.id);
      const role = String(req.user?.role || "");
      const studentId = Number(req.body.studentId);

      if (role === "INSTRUCTOR") {
        const canManage = await this.instructorOwnsStudent(userId, studentId);
        if (!canManage) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }

      const result = await service.registerAbsence({
        ...req.body,
        instructorId: userId,
      });
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async listByStudent(req: AuthRequest, res: Response) {
    try {
      const { studentId } = req.params;
      const role = String(req.user?.role || "");
      const userId = Number(req.user?.id);

      if (role === "INSTRUCTOR") {
        const canManage = await this.instructorOwnsStudent(userId, Number(studentId));
        if (!canManage) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }

      const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
      const page = hasPagination ? Number(req.query.page) || 1 : undefined;
      const limit = hasPagination ? Number(req.query.limit) || 9 : undefined;

      const result = await service.listByStudent(Number(studentId), page, limit);

      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const role = String(req.user?.role || "");
      const userId = Number(req.user?.id);

      if (role === "INSTRUCTOR") {
        const canManage = await this.instructorOwnsAbsence(userId, Number(id));
        if (!canManage) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }

      const result = await service.update(Number(id), req.body);

      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const role = String(req.user?.role || "");
      const userId = Number(req.user?.id);

      if (role === "INSTRUCTOR") {
        const canManage = await this.instructorOwnsAbsence(userId, Number(id));
        if (!canManage) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }

      const result = await service.delete(Number(id));

      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}

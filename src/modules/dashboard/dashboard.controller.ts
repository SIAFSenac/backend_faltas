import { Request, Response } from "express";
import { DashboardService } from "./dashboard.service";

const service = new DashboardService();

export class DashboardController {
  async analytics(req: Request, res: Response) {
    try {
      const data = await service.analytics();
      return res.json(data);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  async evadedStudents(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, classId, q } = req.query;

      const data = await service.listEvadedStudents({
        page: Number(page),
        limit: Number(limit),
        classId: classId ? Number(classId) : undefined,
        q: q ? String(q) : undefined,
      });

      return res.json(data);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  async attendanceReport(req: Request, res: Response) {
    try {
      const { startDate, endDate, classId } = req.query;

      const data = await service.attendanceReport({
        startDate: String(startDate),
        endDate: String(endDate),
        classId: classId ? Number(classId) : undefined,
      });

      return res.json(data);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}

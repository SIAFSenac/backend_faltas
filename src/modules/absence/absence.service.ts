import { Op } from "sequelize";
import { Absence, FollowUp, Student } from "../../models";
import { emitDataChanged } from "../../shared/websocket";

export class AbsenceService {
  private formatDateOnly(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  private getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear =
      (date.getTime() - firstDayOfYear.getTime()) / 86400000;

    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }

  async registerAbsence(data: {
    studentId: number;
    instructorId: number;
    date: string;
    reason?: string;
  }) {
    const absenceDate = data.date;

    const student = await Student.findByPk(data.studentId);

    if (!student) {
      throw new Error("Aluno não encontrado.");
    }

    if (student.status === "EVASION") {
      throw new Error("Aluno com evasão confirmada. Não é possível lançar faltas.");
    }

    const existing = await Absence.findOne({
      where: {
        studentId: data.studentId,
        date: absenceDate,
      },
    });

    if (existing) {
      throw new Error("Este aluno já possui uma falta registrada nesta data.");
    }

    await Absence.create({
      ...data,
      date: absenceDate,
    });

    const lastResolvedFollowUp = await FollowUp.findOne({
      where: {
        studentId: student.id,
        status: "RESOLVED",
      },
      order: [["closedAt", "DESC"]],
    });

    const absenceFilter: any = {
      studentId: student.id,
    };

    if (lastResolvedFollowUp?.closedAt) {
      const resolvedDateOnly = this.formatDateOnly(
        new Date(lastResolvedFollowUp.closedAt)
      );

      absenceFilter.date = {
        [Op.gt]: resolvedDateOnly,
      };
    }

    const absences = await Absence.findAll({
      where: absenceFilter,
      order: [["date", "ASC"]],
    });

    const weekMap: Record<string, number> = {};

    for (const absence of absences) {
      const dateObj = new Date(absence.date);
      const year = dateObj.getFullYear();
      const week = this.getWeekNumber(dateObj);
      const key = `${year}-${week}`;

      weekMap[key] = (weekMap[key] || 0) + 1;
    }

    const hasRisk = Object.values(weekMap).some((count) => count >= 2);

    if (hasRisk) {
      if (student.status !== "MONITORING" || !student.riskFlag) {
        await student.update({
          riskFlag: true,
          status: "MONITORING",
        });
      }

      const followUpExists = await FollowUp.findOne({
        where: {
          studentId: student.id,
          status: "IN_PROGRESS",
        },
      });

      if (!followUpExists) {
        await FollowUp.create({
          studentId: student.id,
        });
      }
    }

    emitDataChanged("absence:create");

    return {
      message: "Falta registrada com sucesso.",
      weeks: weekMap,
    };
  }

  async listByStudent(studentId: number, page?: number, limit?: number) {
    if (!page && !limit) {
      return Absence.findAll({
        where: { studentId },
        order: [["date", "DESC"]],
      });
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Number(limit) || 9);
    const offset = (safePage - 1) * safeLimit;

    const result = await Absence.findAndCountAll({
      where: { studentId },
      limit: safeLimit,
      offset,
      order: [["date", "DESC"]],
    });

    return {
      total: result.count,
      page: safePage,
      totalPages: Math.max(1, Math.ceil(result.count / safeLimit)),
      data: result.rows,
    };
  }

  async update(id: number, data: any) {
    const absence = await Absence.findByPk(id);

    if (!absence) {
      throw new Error("Falta não encontrada.");
    }

    if (data.date) {
      const existing = await Absence.findOne({
        where: {
          studentId: absence.studentId,
          date: data.date,
        },
      });

      if (existing && existing.id !== absence.id) {
        throw new Error("Já existe uma falta registrada nesta data.");
      }
    }

    await absence.update(data);
    emitDataChanged("absence:update");

    return absence;
  }

  async delete(id: number) {
    const absence = await Absence.findByPk(id);

    if (!absence) {
      throw new Error("Falta não encontrada.");
    }

    const studentId = absence.studentId;

    await absence.destroy();

    const student = await Student.findByPk(studentId);

    if (!student) {
      emitDataChanged("absence:delete");
      return { message: "Falta removida com sucesso." };
    }

    const lastResolvedFollowUp = await FollowUp.findOne({
      where: {
        studentId: student.id,
        status: "RESOLVED",
      },
      order: [["closedAt", "DESC"]],
    });

    const absenceFilter: any = { studentId: student.id };

    if (lastResolvedFollowUp?.closedAt) {
      const resolvedDateOnly = this.formatDateOnly(
        new Date(lastResolvedFollowUp.closedAt)
      );

      absenceFilter.date = {
        [Op.gt]: resolvedDateOnly,
      };
    }

    const absences = await Absence.findAll({
      where: absenceFilter,
      order: [["date", "ASC"]],
    });

    const weekMap: Record<string, number> = {};

    for (const item of absences) {
      const dateObj = new Date(item.date);
      const year = dateObj.getFullYear();
      const week = this.getWeekNumber(dateObj);
      const key = `${year}-${week}`;
      weekMap[key] = (weekMap[key] || 0) + 1;
    }

    const hasRisk = Object.values(weekMap).some((count) => count >= 2);

    if (hasRisk) {
      if (student.status !== "MONITORING" || !student.riskFlag) {
        await student.update({
          riskFlag: true,
          status: "MONITORING",
        });
      }

      const followUpExists = await FollowUp.findOne({
        where: {
          studentId: student.id,
          status: "IN_PROGRESS",
        },
      });

      if (!followUpExists) {
        await FollowUp.create({
          studentId: student.id,
        });
      }
    } else if (student.status !== "ACTIVE" || student.riskFlag) {
      await student.update({
        riskFlag: false,
        status: "ACTIVE",
      });
    }

    emitDataChanged("absence:delete");

    return { message: "Falta removida com sucesso." };
  }
}

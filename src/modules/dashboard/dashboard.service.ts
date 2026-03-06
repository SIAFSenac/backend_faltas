import { FollowUp, Student, Absence, Class } from "../../models";
import { Op, fn, col } from "sequelize";

export class DashboardService {

  async analytics() {

    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayOfPrevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDayOfPrevMonth = new Date(firstDayOfMonth.getTime() - 1);

    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const currentWeekStart = new Date(startOfToday);
    currentWeekStart.setDate(currentWeekStart.getDate() - 6);
    const previousWeekStart = new Date(currentWeekStart);
    previousWeekStart.setDate(previousWeekStart.getDate() - 7);
    const previousWeekEnd = new Date(currentWeekStart.getTime() - 1);

    // 🔢 KPIs
    const monitoring = await FollowUp.count({
      where: { status: "IN_PROGRESS" }
    });

    const resolvedMonth = await FollowUp.count({
      where: {
        status: "RESOLVED",
        closedAt: { [Op.gte]: firstDayOfMonth }
      }
    });

    const evasion = await FollowUp.count({
      where: { status: "EVASION_CONFIRMED" }
    });

    const activeFollowUps = monitoring;

    const totalActiveStudents = await Student.count({
      where: { status: { [Op.ne]: "EVASION" } }
    });

    const atRiskStudents = await Student.count({
      where: { riskFlag: true, status: { [Op.ne]: "EVASION" } }
    });

    const riskRate = totalActiveStudents > 0
      ? Number(((atRiskStudents / totalActiveStudents) * 100).toFixed(2))
      : 0;

    const newRiskWeekCurrent = await FollowUp.count({
      where: { createdAt: { [Op.gte]: currentWeekStart } }
    });

    const newRiskWeekPrevious = await FollowUp.count({
      where: { createdAt: { [Op.between]: [previousWeekStart, previousWeekEnd] } }
    });

    const newRiskMonthCurrent = await FollowUp.count({
      where: { createdAt: { [Op.gte]: firstDayOfMonth } }
    });

    const newRiskMonthPrevious = await FollowUp.count({
      where: { createdAt: { [Op.between]: [firstDayOfPrevMonth, lastDayOfPrevMonth] } }
    });

    const riskRateWeekCurrent = totalActiveStudents > 0
      ? Number(((newRiskWeekCurrent / totalActiveStudents) * 100).toFixed(2))
      : 0;

    const riskRateWeekPrevious = totalActiveStudents > 0
      ? Number(((newRiskWeekPrevious / totalActiveStudents) * 100).toFixed(2))
      : 0;

    const riskRateMonthCurrent = totalActiveStudents > 0
      ? Number(((newRiskMonthCurrent / totalActiveStudents) * 100).toFixed(2))
      : 0;

    const riskRateMonthPrevious = totalActiveStudents > 0
      ? Number(((newRiskMonthPrevious / totalActiveStudents) * 100).toFixed(2))
      : 0;

    const evasionWeekCurrent = await FollowUp.count({
      where: {
        status: "EVASION_CONFIRMED",
        closedAt: { [Op.gte]: currentWeekStart }
      }
    });

    const evasionWeekPrevious = await FollowUp.count({
      where: {
        status: "EVASION_CONFIRMED",
        closedAt: { [Op.between]: [previousWeekStart, previousWeekEnd] }
      }
    });

    const evasionMonthCurrent = await FollowUp.count({
      where: {
        status: "EVASION_CONFIRMED",
        closedAt: { [Op.gte]: firstDayOfMonth }
      }
    });

    const evasionMonthPrevious = await FollowUp.count({
      where: {
        status: "EVASION_CONFIRMED",
        closedAt: { [Op.between]: [firstDayOfPrevMonth, lastDayOfPrevMonth] }
      }
    });

    const evasionByClassRaw = await Student.findAll({
      attributes: [
        [col("class.id"), "classId"],
        [col("class.name"), "className"],
        [fn("COUNT", col("student.id")), "total"]
      ],
      include: [
        {
          association: "class",
          attributes: []
        }
      ],
      where: { status: "EVASION" },
      group: ["class.id", "class.name"],
      order: [[fn("COUNT", col("student.id")), "DESC"]],
      raw: true
    });

    // 📊 Distribuição por etapa
    const stepsRaw = await FollowUp.findAll({
      attributes: [
        "currentStep",
        [fn("COUNT", col("id")), "total"]
      ],
      where: { status: "IN_PROGRESS" },
      group: ["currentStep"]
    });

    const steps: any = {};
    stepsRaw.forEach((item: any) => {
      steps[item.currentStep] = Number(item.dataValues.total);
    });

    return {
      kpis: {
        monitoring,
        resolvedMonth,
        evasion,
        activeFollowUps
      },
      steps,
      risk: {
        totalActiveStudents,
        atRiskStudents,
        rate: riskRate,
        week: {
          currentCount: newRiskWeekCurrent,
          previousCount: newRiskWeekPrevious,
          currentRate: riskRateWeekCurrent,
          previousRate: riskRateWeekPrevious
        },
        month: {
          currentCount: newRiskMonthCurrent,
          previousCount: newRiskMonthPrevious,
          currentRate: riskRateMonthCurrent,
          previousRate: riskRateMonthPrevious
        }
      },
      evasion: {
        totalConfirmed: evasion,
        week: {
          current: evasionWeekCurrent,
          previous: evasionWeekPrevious
        },
        month: {
          current: evasionMonthCurrent,
          previous: evasionMonthPrevious
        }
      },
      evasionByClass: evasionByClassRaw
    };
  }

  async listEvadedStudents(params: {
    page?: number;
    limit?: number;
    classId?: number;
    q?: string;
  }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const offset = (page - 1) * limit;

    const where: any = { status: "EVASION" };

    if (params.classId) {
      where.classId = params.classId;
    }

    if (params.q) {
      where[Op.or] = [
        { name: { [Op.like]: `%${params.q}%` } },
        { registrationNumber: { [Op.like]: `%${params.q}%` } },
      ];
    }

    const result = await Student.findAndCountAll({
      where,
      include: [
        {
          association: "class",
          attributes: ["id", "name"],
        },
        {
          association: "followUps",
          attributes: ["id", "closedAt", "status"],
          where: { status: "EVASION_CONFIRMED" },
          required: false,
          separate: true,
          limit: 1,
          order: [["closedAt", "DESC"]],
        },
      ],
      order: [["name", "ASC"]],
      limit,
      offset,
    });

    return {
      total: result.count,
      page,
      totalPages: Math.max(1, Math.ceil(result.count / limit)),
      data: result.rows,
    };
  }
}

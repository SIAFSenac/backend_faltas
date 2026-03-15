import { FollowUp, Student, Absence, Class } from "../../models";
import { Op, fn, col } from "sequelize";

export class DashboardService {
  private toDateRange(startDate: string, endDate: string) {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59.999`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new Error("Periodo invalido.");
    }

    if (start > end) {
      throw new Error("Data inicial nao pode ser maior que a data final.");
    }

    return { start, end };
  }

  private getMonitoringBucket(step?: string) {
    if (!step || step === "STEP_1_STUDENT_WPP") {
      return "monitoring";
    }

    return "contact";
  }

  private buildReportDraft(report: any) {
    if (report.studentsWithAbsences === 0) {
      return "Turma sem faltas registradas no periodo selecionado.";
    }

    const topBucket =
      report.absenceBuckets.threeOrMore.count > 0
        ? "concentracao de alunos com 3 ou mais faltas na semana"
        : report.absenceBuckets.twoAbsences.count > 0
          ? "casos pontuais com 2 faltas na semana"
          : "casos isolados com 1 falta na semana";

    return `Turma com ${report.studentsWithAbsences} aluno(s) com falta no periodo, com ${topBucket}.`;
  }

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

  async attendanceReport(params: {
    startDate: string;
    endDate: string;
    classId?: number;
  }) {
    this.toDateRange(params.startDate, params.endDate);

    const classWhere: any = {};
    if (params.classId) {
      classWhere.id = params.classId;
    }

    const classes = await Class.findAll({
      where: classWhere,
      order: [["name", "ASC"]],
      raw: true,
    });

    const classIds = classes.map((item: any) => Number(item.id));
    if (classIds.length === 0) {
      return {
        period: {
          startDate: params.startDate,
          endDate: params.endDate,
        },
        generatedAt: new Date(),
        classes: [],
      };
    }

    const students = await Student.findAll({
      where: {
        classId: {
          [Op.in]: classIds,
        },
      },
      order: [["name", "ASC"]],
      raw: true,
    });

    const studentIds = students.map((student: any) => Number(student.id));

    const absences = studentIds.length > 0
      ? await Absence.findAll({
          where: {
            studentId: {
              [Op.in]: studentIds,
            },
            date: {
              [Op.between]: [params.startDate, params.endDate],
            },
          },
          order: [["date", "ASC"]],
          raw: true,
        })
      : [];

    const followUps = studentIds.length > 0
      ? await FollowUp.findAll({
          where: {
            studentId: {
              [Op.in]: studentIds,
            },
          },
          order: [["createdAt", "DESC"]],
          raw: true,
        })
      : [];

    const absencesByStudent = new Map<number, any[]>();
    for (const absence of absences as any[]) {
      const studentId = Number(absence.studentId);
      const current = absencesByStudent.get(studentId) || [];
      current.push(absence);
      absencesByStudent.set(studentId, current);
    }

    const latestFollowUpByStudent = new Map<number, any>();
    for (const followUp of followUps as any[]) {
      const studentId = Number(followUp.studentId);
      if (!latestFollowUpByStudent.has(studentId)) {
        latestFollowUpByStudent.set(studentId, followUp);
      }
    }

    const reports = classes.map((classItem: any) => {
      const classStudents = students.filter(
        (student: any) => Number(student.classId) === Number(classItem.id)
      );

      const oneAbsence: any[] = [];
      const twoAbsences: any[] = [];
      const threeOrMore: any[] = [];
      const resolvedCases: any[] = [];
      const monitoringContact: any[] = [];
      const monitoringOnly: any[] = [];

      for (const student of classStudents as any[]) {
        const studentAbsences = absencesByStudent.get(Number(student.id)) || [];
        const absenceCount = studentAbsences.length;
        const latestFollowUp = latestFollowUpByStudent.get(Number(student.id));
        const baseStudent = {
          id: student.id,
          name: student.name,
          registrationNumber: student.registrationNumber,
          absenceCount,
        };

        if (absenceCount === 1) {
          oneAbsence.push(baseStudent);
        } else if (absenceCount === 2) {
          twoAbsences.push(baseStudent);
        } else if (absenceCount >= 3) {
          threeOrMore.push(baseStudent);
        }

        if (latestFollowUp?.status === "RESOLVED") {
          resolvedCases.push(baseStudent);
        }

        if (latestFollowUp?.status === "IN_PROGRESS") {
          if (this.getMonitoringBucket(latestFollowUp.currentStep) === "contact") {
            monitoringContact.push(baseStudent);
          } else {
            monitoringOnly.push(baseStudent);
          }
        }
      }

      const studentsWithAbsences =
        oneAbsence.length + twoAbsences.length + threeOrMore.length;

      const report = {
        classId: classItem.id,
        className: classItem.name,
        course: classItem.course || null,
        totalStudents: classStudents.length,
        studentsWithoutAbsences: classStudents.length - studentsWithAbsences,
        studentsWithAbsences,
        absenceBuckets: {
          threeOrMore: {
            count: threeOrMore.length,
            students: threeOrMore,
          },
          twoAbsences: {
            count: twoAbsences.length,
            students: twoAbsences,
          },
          oneAbsence: {
            count: oneAbsence.length,
            students: oneAbsence,
          },
        },
        cases: {
          resolved: {
            count: resolvedCases.length,
            students: resolvedCases,
          },
          monitoringContact: {
            count: monitoringContact.length,
            students: monitoringContact,
          },
          monitoringOnly: {
            count: monitoringOnly.length,
            students: monitoringOnly,
          },
        },
      };

      return {
        ...report,
        draftSummary: this.buildReportDraft(report),
      };
    });

    return {
      period: {
        startDate: params.startDate,
        endDate: params.endDate,
      },
      generatedAt: new Date(),
      classes: reports,
    };
  }
}

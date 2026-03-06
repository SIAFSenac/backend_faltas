import { FollowUp, Student, Class } from "../../models";
import { FollowUpHistory } from "../../models/FollowUpHistory";
import { Op } from "sequelize";
import { FollowUpResolvedBy, FollowUpStep } from "../../models/FollowUp";
import { emitDataChanged } from "../../shared/websocket";

export class FollowUpService {
  // 📄 Listar alunos em acompanhamento
  async listMonitoring() {
    return FollowUp.findAll({
      where: {
        status: "IN_PROGRESS",
      },

      include: [
        {
          model: Student,
          where: {
            status: "MONITORING",
            riskFlag: true,
          },
          required: true,
          include: [
            {
              association: "class",
              attributes: ["id", "name"],
            },

            {
              association: "absences",
              attributes: ["id", "date", "reason"],
              limit: 5,
              separate: true,
              order: [["date", "DESC"]],
            },
          ],
        },

        {
          association: "history",
          separate: true,
          order: [["createdAt", "DESC"]],
        },
      ],

      order: [["createdAt", "DESC"]],
    });
  }

  // 📞 Registrar tentativa de contato
  async registerAttempt(data: {
    followUpId: number;
    notes?: string;
    success: boolean;
  }) {
    const followUp = await FollowUp.findByPk(data.followUpId);

    if (!followUp) {
      throw new Error("Processo de acompanhamento não encontrado.");
    }

    await FollowUpHistory.create({
      followUpId: followUp.id,
      step: followUp.currentStep,
      notes: data.notes,
      success: data.success,
    });

    emitDataChanged("followup:attempt");

    return { message: "Tentativa registrada com sucesso." };
  }

  // ⏭ Avançar etapa
  async advanceStep(followUpId: number) {
    const followUp = await FollowUp.findByPk(followUpId);

    if (!followUp) {
      throw new Error("Processo não encontrado.");
    }

    if (followUp.status !== "IN_PROGRESS") {
      throw new Error("Só é possível avançar etapas em casos ativos.");
    }

    const steps = [
      "STEP_1_STUDENT_WPP",
      "STEP_2_RESPONSIBLE_WPP",
      "STEP_3_SCHOOL_CONTACT",
      "STEP_4_HOME_VISIT",
    ];

    const currentIndex = steps.indexOf(followUp.currentStep);

    if (currentIndex === -1 || currentIndex === steps.length - 1) {
      throw new Error("Já está na última etapa.");
    }

    followUp.currentStep = steps[currentIndex + 1] as any;
    await followUp.save();
    emitDataChanged("followup:advance");

    return { message: "Etapa avançada com sucesso." };
  }

  // ✅ Resolver caso (aluno voltou)
  async resolveCase(
    followUpId: number,
    resolvedBy: FollowUpResolvedBy = "COORDINATION"
  ) {
    const followUp = await FollowUp.findByPk(followUpId);

    if (!followUp) {
      throw new Error("Processo não encontrado.");
    }

    await followUp.update({
      status: "RESOLVED",
      closedAt: new Date(),
      resolvedBy,
    });

    const student = await Student.findByPk(followUp.studentId);

    if (student) {
      await student.update({
        riskFlag: false,
        status: "ACTIVE",
      });
    }

    emitDataChanged("followup:resolve");

    return { message: "Caso resolvido com sucesso." };
  }

  // 🚨 Confirmar evasão
  async confirmEvasion(followUpId: number) {
    const followUp = await FollowUp.findByPk(followUpId);

    if (!followUp) {
      throw new Error("Processo não encontrado.");
    }

    await followUp.update({
      status: "EVASION_CONFIRMED",
      closedAt: new Date(),
    });

    const student = await Student.findByPk(followUp.studentId);

    if (student) {
      await student.update({
        status: "EVASION",
      });
    }

    emitDataChanged("followup:confirm");

    return { message: "Evasão confirmada." };
  }

  async listByStep(step: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    const result = await FollowUp.findAndCountAll({
      where: {
        status: "IN_PROGRESS",
        currentStep: step,
      },
      include: [
        {
          model: Student,
          as: "student",
          where: {
            status: "MONITORING",
            riskFlag: true,
          },
          required: true,
          include: [
            {
              association: "class",
              attributes: ["id", "name"],
            },

            {
              association: "absences",
              attributes: ["id", "date", "reason"],
              limit: 5,
              separate: true,
              order: [["date", "DESC"]],
            },

            {
              association: "responsibles",
              attributes: ["id", "name", "phone"],
            },
          ],
        },

        {
          association: "history",
          separate: true,
          order: [["createdAt", "DESC"]],
        },
      ],
      limit,
      offset,
      order: [["updatedAt", "DESC"]],
    });

    return {
      total: result.count,
      page,
      totalPages: Math.ceil(result.count / limit),
      data: result.rows,
    };
  }

  async getSummary() {
    const total = await FollowUp.count({
      where: { status: "IN_PROGRESS" },
      include: [
        {
          model: Student,
          as: "student",
          where: {
            status: "MONITORING",
            riskFlag: true,
          },
          required: true,
        },
      ],
    });

    const steps = [
      "STEP_1_STUDENT_WPP",
      "STEP_2_RESPONSIBLE_WPP",
      "STEP_3_SCHOOL_CONTACT",
      "STEP_4_HOME_VISIT",
    ];

    const stepCounts: any = {};

    for (const step of steps) {
      stepCounts[step] = await FollowUp.count({
        where: {
          status: "IN_PROGRESS",
          currentStep: step,
        },
        include: [
          {
            model: Student,
            as: "student",
            where: {
              status: "MONITORING",
              riskFlag: true,
            },
            required: true,
          },
        ],
      });
    }

    return {
      total,
      steps: stepCounts,
    };
  }

  async getHistory(followUpId: number) {
    const history = await FollowUpHistory.findAll({
      where: { followUpId },
      order: [["createdAt", "DESC"]],
    });

    return history;
  }

  async regress(id: number) {
    const followUp = await FollowUp.findByPk(id);

    if (!followUp) {
      throw new Error("FollowUp não encontrado.");
    }

    if (followUp.status !== "IN_PROGRESS") {
      throw new Error("Só é possível retornar etapas em casos ativos.");
    }

    const steps: FollowUpStep[] = [
      "STEP_1_STUDENT_WPP",
      "STEP_2_RESPONSIBLE_WPP",
      "STEP_3_SCHOOL_CONTACT",
      "STEP_4_HOME_VISIT",
    ];

    const currentIndex = steps.indexOf(followUp.currentStep);

    // 🔴 Já está na primeira etapa
    if (currentIndex <= 0) {
      throw new Error("Já está na primeira etapa.");
    }

    const previousStep = steps[currentIndex - 1];

    await followUp.update({
      currentStep: previousStep,
    });
    emitDataChanged("followup:regress");

    return {
      message: "Etapa retornada com sucesso.",
      newStep: previousStep,
    };
  }

  async listByStudent(studentId: number) {

  return FollowUp.findAll({
    where: { studentId },
    include: [
      {
        association: "history",
        separate: true,
        order: [["createdAt", "DESC"]]
      }
    ],
    order: [["createdAt", "DESC"]]
  });

}

  async listResolved(params: {
    page?: number;
    limit?: number;
    resolvedBy?: FollowUpResolvedBy;
    studentId?: number;
    q?: string;
  }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const offset = (page - 1) * limit;

    const where: any = {
      status: "RESOLVED",
    };

    if (params.resolvedBy) {
      where.resolvedBy = params.resolvedBy;
    }

    if (params.studentId) {
      where.studentId = params.studentId;
    }

    const studentWhere: any = {};

    if (params.q) {
      studentWhere[Op.or] = [
        { name: { [Op.like]: `%${params.q}%` } },
        { registrationNumber: { [Op.like]: `%${params.q}%` } },
      ];
    }

    const studentInclude: any = {
      model: Student,
      as: "student",
      include: [
        {
          association: "class",
          attributes: ["id", "name"],
        },
      ],
    };

    if (Object.keys(studentWhere).length > 0) {
      studentInclude.where = studentWhere;
      studentInclude.required = true;
    }

    const result = await FollowUp.findAndCountAll({
      where,
      include: [studentInclude],
      order: [["closedAt", "DESC"]],
      limit,
      offset,
    });

    return {
      total: result.count,
      page,
      totalPages: Math.ceil(result.count / limit),
      data: result.rows,
    };
  }

}

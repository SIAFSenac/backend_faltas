import { FollowUp, Student } from "../../models";
import { FollowUpHistory } from "../../models/FollowUpHistory"


export class FollowUpService {

  // 📄 Listar alunos em acompanhamento
async listMonitoring() {
  return FollowUp.findAll({
    where: { status: "IN_PROGRESS" },
    include: [
      {
        model: Student,
        include: [
          { association: "absences" },
          { association: "class" }
        ]
      },
      {
        association: "history"
      }
    ]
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
      success: data.success
    });

    return { message: "Tentativa registrada com sucesso." };
  }

  // ⏭ Avançar etapa
  async advanceStep(followUpId: number) {

    const followUp = await FollowUp.findByPk(followUpId);

    if (!followUp) {
      throw new Error("Processo não encontrado.");
    }

    const steps = [
      "STEP_1_STUDENT_WPP",
      "STEP_2_RESPONSIBLE_WPP",
      "STEP_3_SCHOOL_CONTACT",
      "STEP_4_HOME_VISIT"
    ];

    const currentIndex = steps.indexOf(followUp.currentStep);

    if (currentIndex === -1 || currentIndex === steps.length - 1) {
      throw new Error("Já está na última etapa.");
    }

    followUp.currentStep = steps[currentIndex + 1] as any;
    await followUp.save();

    return { message: "Etapa avançada com sucesso." };
  }

  // ✅ Resolver caso (aluno voltou)
  async resolveCase(followUpId: number) {

    const followUp = await FollowUp.findByPk(followUpId);

    if (!followUp) {
      throw new Error("Processo não encontrado.");
    }

    await followUp.update({
      status: "RESOLVED",
      closedAt: new Date()
    });

    const student = await Student.findByPk(followUp.studentId);

    if (student) {
      await student.update({
        riskFlag: false,
        status: "ACTIVE"
      });
    }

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
      closedAt: new Date()
    });

    const student = await Student.findByPk(followUp.studentId);

    if (student) {
      await student.update({
        status: "EVASION"
      });
    }

    return { message: "Evasão confirmada." };
  }
}

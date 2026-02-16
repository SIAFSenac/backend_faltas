import { FollowUp, Student, Absence, Class } from "../../models";
import { Op, fn, col } from "sequelize";

export class DashboardService {

  async analytics() {

    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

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
      steps
    };
  }
}

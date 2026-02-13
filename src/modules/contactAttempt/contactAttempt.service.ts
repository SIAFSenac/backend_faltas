import { ContactAttempt } from "../../models/ContactAttempt";
import { FollowUp } from "../../models/FollowUp";

export class ContactAttemptService {

  async create(data: {
    followUpId: number;
    instructorId: number;
    contactType: "PHONE" | "WHATSAPP" | "EMAIL" | "IN_PERSON";
    result: "SUCCESS" | "NO_RESPONSE" | "INVALID_NUMBER" | "REFUSED";
    notes?: string;
  }) {

    const followUp = await FollowUp.findByPk(data.followUpId);

    if (!followUp) {
      throw new Error("FollowUp not found.");
    }

    const attempt = await ContactAttempt.create(data);

    // 🔹 Atualizar último contato
    await followUp.update({
      lastActionAt: new Date()
    });

    // 🔹 Atualizar status automaticamente
    if (data.result === "SUCCESS") {
      await followUp.update({ status: "CONTACTED" });
    }

    if (data.result === "NO_RESPONSE") {
      await followUp.update({ status: "NO_RESPONSE" });
    }

    return attempt;
  }

  async listByFollowUp(followUpId: number) {
    return ContactAttempt.findAll({
      where: { followUpId }
    });
  }
}

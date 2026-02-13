import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface ContactAttemptAttributes {
  id: number;
  followUpId: number;
  instructorId: number;
  contactType: "PHONE" | "WHATSAPP" | "EMAIL" | "IN_PERSON";
  result: "SUCCESS" | "NO_RESPONSE" | "INVALID_NUMBER" | "REFUSED";
  notes?: string;
  attemptedAt: Date;
}

interface ContactAttemptCreationAttributes
  extends Optional<ContactAttemptAttributes, "id" | "attemptedAt"> {}

export class ContactAttempt
  extends Model<ContactAttemptAttributes, ContactAttemptCreationAttributes>
  implements ContactAttemptAttributes
{
  public id!: number;
  public followUpId!: number;
  public instructorId!: number;
  public contactType!: "PHONE" | "WHATSAPP" | "EMAIL" | "IN_PERSON";
  public result!: "SUCCESS" | "NO_RESPONSE" | "INVALID_NUMBER" | "REFUSED";
  public notes?: string;
  public attemptedAt!: Date;
}

ContactAttempt.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    followUpId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    instructorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    contactType: {
      type: DataTypes.ENUM("PHONE", "WHATSAPP", "EMAIL", "IN_PERSON"),
      allowNull: false,
    },
    result: {
      type: DataTypes.ENUM(
        "SUCCESS",
        "NO_RESPONSE",
        "INVALID_NUMBER",
        "REFUSED"
      ),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    attemptedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "contactAttempt",
    timestamps: true,
  }
);

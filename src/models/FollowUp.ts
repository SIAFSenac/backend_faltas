import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface FollowUpAttributes {
  id: number;
  studentId: number;
  status: "NEW" | "CONTACTED" | "NO_RESPONSE" | "FOLLOW_UP" | "DROPOUT" | "RESOLVED";
  flaggedAt: Date;
  lastActionAt?: Date;
  notes?: string;
}

interface FollowUpCreationAttributes
  extends Optional<FollowUpAttributes, "id" | "flaggedAt"> {}

export class FollowUp
  extends Model<FollowUpAttributes, FollowUpCreationAttributes>
  implements FollowUpAttributes
{
  public id!: number;
  public studentId!: number;
  public status!: "NEW" | "CONTACTED" | "NO_RESPONSE" | "FOLLOW_UP" | "DROPOUT" | "RESOLVED";
  public flaggedAt!: Date;
  public lastActionAt?: Date;
  public notes?: string;
}

FollowUp.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    status: {
      type: DataTypes.ENUM(
        "NEW",
        "CONTACTED",
        "NO_RESPONSE",
        "FOLLOW_UP",
        "DROPOUT",
        "RESOLVED"
      ),
      defaultValue: "NEW",
    },
    flaggedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    lastActionAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "followUp",
    timestamps: true,
  }
);

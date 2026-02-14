import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface FollowUpHistoryAttributes {
  id: number;
  followUpId: number;
  step: string;
  notes?: string;
  success: boolean;
  contactedAt: Date;
}

interface FollowUpHistoryCreationAttributes
  extends Optional<FollowUpHistoryAttributes, "id" | "contactedAt"> {}

export class FollowUpHistory
  extends Model<FollowUpHistoryAttributes, FollowUpHistoryCreationAttributes>
  implements FollowUpHistoryAttributes
{
  public id!: number;
  public followUpId!: number;
  public step!: string;
  public notes?: string;
  public success!: boolean;
  public contactedAt!: Date;
}

FollowUpHistory.init(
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
    step: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    success: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    contactedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "followUpHistory",
  }
);

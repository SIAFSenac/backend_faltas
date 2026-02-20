import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

export type FollowUpStep =
  | "STEP_1_STUDENT_WPP"
  | "STEP_2_RESPONSIBLE_WPP"
  | "STEP_3_SCHOOL_CONTACT"
  | "STEP_4_HOME_VISIT";

export type FollowUpStatus =
  | "IN_PROGRESS"
  | "RESOLVED"
  | "EVASION_CONFIRMED";

export type FollowUpResolvedBy = "INSTRUCTOR" | "COORDINATION";

interface FollowUpAttributes {
  id: number;
  studentId: number;
  currentStep: FollowUpStep;
  status: FollowUpStatus;
  closedAt?: Date;
  resolvedBy?: FollowUpResolvedBy;
}

interface FollowUpCreationAttributes
  extends Optional<
    FollowUpAttributes,
    "id" | "currentStep" | "status" | "closedAt" | "resolvedBy"
  > {}

export class FollowUp
  extends Model<FollowUpAttributes, FollowUpCreationAttributes>
  implements FollowUpAttributes
{
  public id!: number;
  public studentId!: number;
  public currentStep!: FollowUpStep;
  public status!: FollowUpStatus;
  public closedAt?: Date;
  public resolvedBy?: FollowUpResolvedBy;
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
    },
    currentStep: {
      type: DataTypes.ENUM(
        "STEP_1_STUDENT_WPP",
        "STEP_2_RESPONSIBLE_WPP",
        "STEP_3_SCHOOL_CONTACT",
        "STEP_4_HOME_VISIT"
      ),
      defaultValue: "STEP_1_STUDENT_WPP",
    },
    status: {
      type: DataTypes.ENUM(
        "IN_PROGRESS",
        "RESOLVED",
        "EVASION_CONFIRMED"
      ),
      defaultValue: "IN_PROGRESS",
    },
    closedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    resolvedBy: {
      type: DataTypes.ENUM("INSTRUCTOR", "COORDINATION"),
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "followUp",
  }
);

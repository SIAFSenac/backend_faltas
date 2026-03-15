import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface InstructorAccessAttributes {
  id: number;
  instructorId: number;
  loggedAt: Date;
}

interface InstructorAccessCreationAttributes
  extends Optional<InstructorAccessAttributes, "id" | "loggedAt"> {}

export class InstructorAccess
  extends Model<InstructorAccessAttributes, InstructorAccessCreationAttributes>
  implements InstructorAccessAttributes
{
  public id!: number;
  public instructorId!: number;
  public loggedAt!: Date;
}

InstructorAccess.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    instructorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    loggedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "instructor_access",
    timestamps: true,
    indexes: [
      { fields: ["instructorId"] },
      { fields: ["loggedAt"] },
    ],
  }
);

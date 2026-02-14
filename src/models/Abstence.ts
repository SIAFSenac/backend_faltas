import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface AbsenceAttributes {
  id: number;
  date: string;
  reason?: string;
  studentId: number;
  instructorId: number;
}

interface AbsenceCreationAttributes
  extends Optional<AbsenceAttributes, "id"> {}

export class Absence
  extends Model<AbsenceAttributes, AbsenceCreationAttributes>
  implements AbsenceAttributes
{
  public id!: number;
  public date!: string;
  public reason?: string;
  public studentId!: number;
  public instructorId!: number;
}

Absence.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    instructorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "absence",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["studentId", "date"]
      },
    ],
  }
);

import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../config/database";

interface ResponsibleAttributes {
  id: number;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  address?: string;
  primaryContact: boolean;
  studentId: number;
}

interface ResponsibleCreationAttributes
  extends Optional<ResponsibleAttributes, "id" | "primaryContact"> {}

export class Responsible
  extends Model<ResponsibleAttributes, ResponsibleCreationAttributes>
  implements ResponsibleAttributes
{
  public id!: number;
  public name!: string;
  public relationship!: string;
  public phone!: string;
  public email?: string;
  public address?: string;
  public primaryContact!: boolean;
  public studentId!: number;
}

Responsible.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    relationship: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    primaryContact: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "responsible",
    timestamps: true,
  }
);

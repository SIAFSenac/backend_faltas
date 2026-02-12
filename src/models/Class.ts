import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export class Class extends Model {}

Class.init(
  {
    name: DataTypes.STRING,
    course: DataTypes.STRING,
  },
  { sequelize, modelName: "class" }
);

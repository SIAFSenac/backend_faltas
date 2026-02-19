import { RequestHandler } from "express";

type Rule = (value: any) => string | null;

type FieldSchema = {
  required?: boolean;
  rules?: Rule[];
};

type Schema = Record<string, FieldSchema>;

type ValidateOptions = {
  atLeastOne?: boolean;
};

const isPresent = (value: any) => {
  if (value === undefined || value === null) return false;
  if (typeof value === "string" && value.trim() === "") return false;
  return true;
};

const validateFields = (data: any, schema: Schema, options?: ValidateOptions) => {
  const errors: string[] = [];

  if (!data || typeof data !== "object") {
    return ["Corpo da requisição inválido."];
  }

  if (options?.atLeastOne) {
    const hasAny = Object.keys(schema).some((key) => isPresent(data[key]));
    if (!hasAny) {
      errors.push("Informe ao menos um campo para atualização.");
    }
  }

  for (const [field, config] of Object.entries(schema)) {
    const value = data[field];
    const present = isPresent(value);

    if (!present) {
      if (config.required) {
        errors.push(`${field} é obrigatório.`);
      }
      continue;
    }

    for (const rule of config.rules || []) {
      const result = rule(value);
      if (result) {
        errors.push(`${field}: ${result}`);
      }
    }
  }

  return errors;
};

export const rules = {
  nonEmptyString: (message = "deve ser um texto válido") => (value: any) => {
    if (typeof value !== "string" || value.trim().length === 0) {
      return message;
    }
    return null;
  },
  email: (message = "deve ser um email válido") => (value: any) => {
    if (typeof value !== "string") return message;
    const trimmed = value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    return isValid ? null : message;
  },
  boolean: (message = "deve ser booleano") => (value: any) => {
    if (typeof value !== "boolean") return message;
    return null;
  },
  positiveInt: (message = "deve ser um número inteiro positivo") => (value: any) => {
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isInteger(num) || num <= 0) return message;
    return null;
  },
  enumValues: (values: string[], message = "valor inválido") => (value: any) => {
    if (typeof value !== "string") return message;
    return values.includes(value) ? null : message;
  },
  dateOnly: (message = "deve estar no formato YYYY-MM-DD") => (value: any) => {
    if (typeof value !== "string") return message;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return message;
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return "data inválida";
    const [y, m, d] = value.split("-").map(Number);
    if (
      date.getUTCFullYear() !== y ||
      date.getUTCMonth() + 1 !== m ||
      date.getUTCDate() !== d
    ) {
      return "data inválida";
    }
    return null;
  },
  minLength: (min: number, message?: string) => (value: any) => {
    if (typeof value !== "string") return message || `mínimo de ${min} caracteres`;
    if (value.trim().length < min) return message || `mínimo de ${min} caracteres`;
    return null;
  },
  maxLength: (max: number, message?: string) => (value: any) => {
    if (typeof value !== "string") return message || `máximo de ${max} caracteres`;
    if (value.trim().length > max) return message || `máximo de ${max} caracteres`;
    return null;
  },
};

const handleValidation = (errors: string[], res: any) => {
  if (errors.length > 0) {
    return res.status(400).json({
      error: "Dados inválidos.",
      details: errors,
    });
  }
  return null;
};

export const validateBody = (schema: Schema, options?: ValidateOptions): RequestHandler => {
  return (req, res, next) => {
    const errors = validateFields(req.body, schema, options);
    if (handleValidation(errors, res)) return;
    return next();
  };
};

export const validateParams = (schema: Schema, options?: ValidateOptions): RequestHandler => {
  return (req, res, next) => {
    const errors = validateFields(req.params, schema, options);
    if (handleValidation(errors, res)) return;
    return next();
  };
};

export const validateQuery = (schema: Schema, options?: ValidateOptions): RequestHandler => {
  return (req, res, next) => {
    const errors = validateFields(req.query, schema, options);
    if (handleValidation(errors, res)) return;
    return next();
  };
};

import swaggerJsdoc from "swagger-jsdoc";
import { getEnv } from "./app-config";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "CropNutrient AI API",
      version: "1.0.0",
      description: "Orchestration API for crop nutrient deficiency detection",
    },
    servers: [{ url: `http://localhost:${getEnv().PORT}${getEnv().API_PREFIX}` }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/api/routes/**/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);

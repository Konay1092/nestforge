import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export function setupOpenApi(app: INestApplication) {
  if (process.env.SWAGGER_ENABLED !== "true") return;
  const config = new DocumentBuilder()
    .setTitle("NestForge API")
    .setDescription(
      "Log in at POST /api/auth/login, then enter data.accessToken in Authorize. If two-factor authentication is enabled, verify the email code first. Protected routes also check assigned permissions where applicable.",
    )
    .setVersion("0.1.0-rc.1")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  // Controllers use ResponseUtil, whose generic interface is erased by TypeScript.
  const schemas = document.components?.schemas;
  if (schemas) {
    schemas.ApiResponse = {
      type: "object",
      required: ["success", "statusCode", "message", "timestamp"],
      properties: {
        success: { type: "boolean" },
        statusCode: { type: "integer" },
        message: { type: "string" },
        timestamp: { type: "string", format: "date-time" },
        data: {},
        meta: { type: "object" },
        error: { type: "string" },
        details: {},
      },
    };
    for (const [path, operations] of Object.entries(document.paths)) {
      if (!path.startsWith("/api/")) continue;
      for (const method of ["get", "post", "put", "patch", "delete"] as const) {
        const operation = operations[method];
        if (!operation) continue;
        if (operation.requestBody || operation.parameters?.length) {
          operation.responses["400"] ??= {
            description: "Request validation failed",
          };
        }
        for (const response of Object.values(operation.responses)) {
          if (!response || "$ref" in response) continue;
          response.description ||= "Request completed";
          response.content ??= {
            "application/json": {
              schema: { $ref: "#/components/schemas/ApiResponse" },
            },
          };
        }
      }
    }
  }
  SwaggerModule.setup("docs", app, document, {
    jsonDocumentUrl: "docs-json",
    raw: ["json"],
    customSiteTitle: "NestForge API",
    swaggerOptions: { persistAuthorization: false, validatorUrl: null },
  });
}

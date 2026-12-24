import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Response } from "express";
import { QueryFailedError } from "typeorm";
import { ResponseUtil } from "../utils/response.util";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let details: unknown = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse() as
        | string
        | { message?: string | string[]; details?: unknown };
      if (typeof body === "string") {
        message = body;
      } else if (Array.isArray(body.message)) {
        message = "Validation failed";
        details = body.message;
      } else {
        message = body.message || exception.message;
        details = body.details ?? null;
      }
    } else {
      const cause: unknown =
        exception instanceof QueryFailedError
          ? exception.driverError
          : exception;
      if (
        cause &&
        typeof cause === "object" &&
        "code" in cause &&
        cause.code === "23505"
      ) {
        status = HttpStatus.CONFLICT;
        message = "Duplicate value violates unique constraint";
      } else {
        this.logger.error(
          "Unhandled request error",
          exception instanceof Error ? exception.name : "Unknown error",
        );
      }
    }

    const errorResponse = ResponseUtil.error(
      message,
      status,
      this.getErrorName(status),
      details,
    );

    response.status(status).json(errorResponse);
  }

  private getErrorName(status: HttpStatus): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return "Bad Request";
      case HttpStatus.UNAUTHORIZED:
        return "Unauthorized";
      case HttpStatus.FORBIDDEN:
        return "Forbidden";
      case HttpStatus.CONFLICT:
        return "Conflict";
      case HttpStatus.NOT_FOUND:
        return "Not Found";
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return "Validation Error";
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return "Internal Server Error";
      default:
        return "Error";
    }
  }
}

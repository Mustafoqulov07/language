import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface PrismaLikeError {
  code: string;
  meta?: { cause?: string; target?: string[] | string };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
        error = exception.name;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as Record<string, unknown>;
        message =
          (body.message as string | string[] | undefined) ?? exception.message;
        error = (body.error as string | undefined) ?? exception.name;
      }
    } else if (this.isPrismaError(exception)) {
      const mapped = this.mapPrismaError(exception);
      status = mapped.status;
      message = mapped.message;
      error = mapped.error;
    } else if (exception instanceof Error) {
      error = exception.name;
    }

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.originalUrl || request.url} -> ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
      message = 'Internal server error';
      error = 'Internal Server Error';
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      error,
      message,
      timestamp: new Date().toISOString(),
      path: request.originalUrl || request.url,
    });
  }

  private isPrismaError(err: unknown): err is PrismaLikeError {
    if (typeof err !== 'object' || err === null || !('code' in err)) {
      return false;
    }
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' && /^P\d{4}$/.test(code);
  }

  private mapPrismaError(err: PrismaLikeError): {
    status: number;
    message: string;
    error: string;
  } {
    switch (err.code) {
      case 'P2002':
        return {
          status: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'A record with this unique value already exists',
        };
      case 'P2025':
        return {
          status: HttpStatus.NOT_FOUND,
          error: 'Not Found',
          message: err.meta?.cause ?? 'Requested record not found',
        };
      case 'P2003':
        return {
          status: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Invalid foreign key reference',
        };
      default:
        return {
          status: HttpStatus.BAD_REQUEST,
          error: 'Database Error',
          message: `Database operation failed (${err.code})`,
        };
    }
  }
}

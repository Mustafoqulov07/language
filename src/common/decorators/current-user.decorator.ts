import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthUserPayload {
  userId: number;
  username: string;
  roles: string[];
}

interface AuthenticatedRequest {
  user?: AuthUserPayload;
}

export const CurrentUser = createParamDecorator(
  <K extends keyof AuthUserPayload>(
    data: K | undefined,
    ctx: ExecutionContext,
  ): AuthUserPayload | AuthUserPayload[K] | undefined => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user) {
      return undefined;
    }

    return data ? user[data] : user;
  },
);

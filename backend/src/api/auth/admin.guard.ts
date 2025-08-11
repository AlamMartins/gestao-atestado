// src/api/auth/admin.guard.ts
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user; // vem do JwtStrategy
    if (user?.role !== 'admin') {
      throw new ForbiddenException('Apenas administradores');
    }
    return true;
  }
}

import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<{ user?: { role?: string } }>();
        const role = request.user?.role;

        if (role === 'ADMIN' || role === 'SUB_ADMIN') {
            return true;
        }

        throw new ForbiddenException('Admin access required');
    }
}

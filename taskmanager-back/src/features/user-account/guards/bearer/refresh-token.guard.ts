import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedDomainException } from '../../../../exeptions/domain-exceptions';
import {JwtTokenService} from "../../../../utils/jwt-token.service";

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  constructor(private readonly jwtTokenService: JwtTokenService) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const refreshToken = request.cookies?.refreshToken;
    if (!refreshToken) {
      throw new UnauthorizedDomainException('No refresh token provided');
    }

    try {
      const payload = this.jwtTokenService.verifyRefreshToken(refreshToken);
      request.user = { userId: payload.id, deviceId: payload.deviceId };
      return true;
    } catch (error) {
      throw new UnauthorizedDomainException('Invalid refresh token');
    }
  }
}

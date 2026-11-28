import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable()
export class JwtTokenService {
  constructor(private readonly jwtService: JwtService) {}

  createAccessToken(id: number, username: string, roleName: string): string {
    const payload = { id, username, roleName };
    const secret = process.env.ACCESS_TOKEN_SECRET;
    const expiresIn = process.env.ACCESS_TOKEN_TIME;

    return this.jwtService.sign(payload, { secret, expiresIn });
  }

  createRefreshToken(id: number, username: string, deviceId: number): string {
    const payload = { id, username, deviceId };
    const secret = process.env.REFRESH_TOKEN_SECRET;
    const expiresIn = process.env.REFRESH_TOKEN_TIME;

    return this.jwtService.sign(payload, { secret, expiresIn });
  }

  verifyRefreshToken(token: string) {
    return this.jwtService.verify(token, {secret: process.env.REFRESH_TOKEN_SECRET});
  }

  decodeToken(token: string): any {
    return this.jwtService.decode(token);
  }
}

import { Body, Controller, Ip, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { MailerService } from './mailer.service';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { AuthTokenDto, OkDto, RegisterResponseDto } from './dto/auth.responses';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly mailer: MailerService,
  ) {}

  @ApiOperation({ summary: 'Registrar conta (auto-registro, role=user)' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({ description: 'Conta criada', type: RegisterResponseDto })
  @ApiBadRequestResponse({ description: 'E-mail já cadastrado / validação' })
  @Post('register')
  register(@Body() dto: RegisterDto, @Ip() _ip: string) {
    return this.auth.register(dto.email, dto.password);
  }

  @ApiOperation({ summary: 'Login (retorna JWT válido por 4h)' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ description: 'Autenticado', type: AuthTokenDto })
  @ApiBadRequestResponse({ description: 'Credenciais inválidas / validação' })
  @Post('login')
  login(@Body() dto: LoginDto, @Ip() _ip: string) {
    return this.auth.login(dto.email, dto.password);
  }

  @ApiOperation({
    summary: 'Solicitar redefinição de senha (sempre 200)',
    description:
      'Envia e-mail com link de redefinição (válido por 5 minutos). Por segurança, a resposta é sempre { ok: true }, mesmo se o e-mail não existir.',
  })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiOkResponse({ type: OkDto })
  @Post('forgot-password')
  async forgot(@Body() dto: ForgotPasswordDto, @Ip() _ip: string) {
    const res = await this.auth.createResetToken(dto.email);

    if (res) {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${res.token}`;
      await this.mailer.send({
        to: res.email,
        subject: 'Redefinição de senha',
        html: `
          <p>Você solicitou a redefinição de senha.</p>
          <p>Este link é válido por 5 minutos:</p>
          <p><a href="${resetUrl}">${resetUrl}</a></p>
        `,
      });

      if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line no-console
        console.log('🔗 Reset URL:', resetUrl);
      }
    }

    return { ok: true };
  }

  @ApiOperation({ summary: 'Redefinir senha com token' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiOkResponse({ type: OkDto })
  @ApiBadRequestResponse({ description: 'Token inválido ou expirado / validação' })
  @Post('reset-password')
  async reset(@Body() dto: ResetPasswordDto, @Ip() _ip: string) {
    await this.auth.resetPassword(dto.token, dto.password);
    return { ok: true };
  }
}

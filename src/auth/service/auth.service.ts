import { BadRequestException } from '../../core/exceptions/bad-request.exception';
import { UnauthorizedException } from '../../core/exceptions/unauthorized.exception';
import { TUserInputDto } from '../../users/dto/user.input.dto';
import { usersRepository } from '../../users/repositories/users.repository';
import { createEmailConfirmation } from '../../users/types/user';
import { bcryptService } from '../adapters/bcrypt.service';
import { emailExamples } from '../adapters/emailExamples';
import { jwtService } from '../adapters/jwt.service';
import { nodemailerService } from '../adapters/nodemailer.service';
import { TLoginInputDto } from '../dto/login.input.dto';

export const authService = {
  async login(input: TLoginInputDto): Promise<{ accessToken: string }> {
    const user = await usersRepository.findByLoginOrEmail(input.loginOrEmail);
    const passwordHash =
      user?.passwordHash ?? bcryptService.dummyPasswordHash();
    const isValid = await bcryptService.checkPassword(
      input.password,
      passwordHash,
    );

    if (!user || !isValid) {
      throw new UnauthorizedException();
    }

    const accessToken = await jwtService.createToken(user!._id.toString());
    return { accessToken };
  },

  async sendRegistrationEmail(email: string, code: string): Promise<void> {
    try {
      await nodemailerService.sendEmail(
        email,
        code,
        emailExamples.registrationEmail,
      );
    } catch (error) {
      // Пользователь уже в БД. SMTP не должен отдавать 500 и ломать повтор/чекер.
      console.error('Failed to send registration email', error);
    }
  },

  async register(
    dto: TUserInputDto,
  ): Promise<{ email: string; confirmationCode: string }> {
    const [loginOwner, emailOwner] = await Promise.all([
      usersRepository.findByLogin(dto.login),
      usersRepository.findByEmail(dto.email),
    ]);

    if (loginOwner) {
      throw new BadRequestException('Login already exists', 'login');
    }

    if (emailOwner) {
      throw new BadRequestException('Email already exists', 'email');
    }

    const emailConfirmation = createEmailConfirmation(false);
    await usersRepository.create({
      login: dto.login,
      email: dto.email,
      passwordHash: await bcryptService.generateHash(dto.password),
      createdAt: new Date().toISOString(),
      emailConfirmation,
    });

    return {
      email: dto.email,
      confirmationCode: emailConfirmation.confirmationCode,
    };
  },

  async confirmRegistration(code: string): Promise<void> {
    const user = await usersRepository.findByConfirmationCode(code);
    const expirationDate = user?.emailConfirmation.expirationDate;

    if (
      !user ||
      user.emailConfirmation.isConfirmed ||
      !expirationDate ||
      new Date(expirationDate) < new Date()
    ) {
      throw new BadRequestException('Confirmation code is incorrect', 'code');
    }

    await usersRepository.confirmEmail(user._id.toString());
  },

  async resendRegistrationEmail(
    email: string,
  ): Promise<{ email: string; confirmationCode: string }> {
    const user = await usersRepository.findByEmail(email);

    if (!user || user.emailConfirmation.isConfirmed) {
      throw new BadRequestException('Email is incorrect', 'email');
    }

    const emailConfirmation = createEmailConfirmation(false);
    await usersRepository.updateEmailConfirmation(
      user._id.toString(),
      emailConfirmation,
    );

    return {
      email,
      confirmationCode: emailConfirmation.confirmationCode,
    };
  },
};

import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class VerifyParentRegistrationDto {
  @IsNotEmpty()
  @IsString()
  schoolCode: string;

  @IsNotEmpty()
  @IsString()
  studentIdCode: string; // e.g. "STU-2026-001"

  @IsNotEmpty()
  @IsString()
  phone: string;
}

export class CompleteParentRegistrationDto {
  @IsNotEmpty()
  @IsString()
  schoolCode: string;

  @IsNotEmpty()
  @IsString()
  studentIdCode: string;

  @IsNotEmpty()
  @IsString()
  phone: string;

  @IsNotEmpty()
  @IsString()
  otp: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @IsNotEmpty()
  @IsString()
  firstName: string;

  @IsNotEmpty()
  @IsString()
  lastName: string;

  @IsNotEmpty()
  @IsString()
  relationship: string; // Father, Mother, Guardian
}

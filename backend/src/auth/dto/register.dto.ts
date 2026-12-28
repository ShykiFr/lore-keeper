import { Transform } from 'class-transformer';
import {
  Equals,
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class RegisterDto {
  @Transform(trim)
  @IsString({ message: 'Keeper Handle harus berupa teks.' })
  @IsNotEmpty({ message: 'Keeper Handle wajib diisi.' })
  @MinLength(3, { message: 'Keeper Handle minimal 3 karakter.' })
  @MaxLength(20, { message: 'Keeper Handle maksimal 20 karakter.' })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Keeper Handle hanya boleh berisi huruf, angka, dan underscore.',
  })
  username!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsNotEmpty({ message: 'Email wajib diisi.' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  @MaxLength(100, { message: 'Email maksimal 100 karakter.' })
  email!: string;

  @IsString({ message: 'Passkey harus berupa teks.' })
  @MinLength(8, { message: 'Passkey minimal 8 karakter.' })
  @MaxLength(64, { message: 'Passkey maksimal 64 karakter.' })
  @Matches(/(?=.*[A-Za-z])(?=.*\d)/, {
    message: 'Passkey harus mengandung minimal satu huruf dan satu angka.',
  })
  password!: string;

  @Equals(true, {
    message: 'Kamu harus menyetujui Terms dan Privacy Policy.',
  })
  agreeTerms!: boolean;
}

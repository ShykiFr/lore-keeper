import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Keeper ID atau email harus berupa teks.' })
  @IsNotEmpty({ message: 'Keeper ID atau email wajib diisi.' })
  @MaxLength(100, { message: 'Keeper ID atau email maksimal 100 karakter.' })
  identifier!: string;

  @IsString({ message: 'Passkey harus berupa teks.' })
  @IsNotEmpty({ message: 'Passkey wajib diisi.' })
  @MinLength(8, { message: 'Passkey minimal 8 karakter.' })
  password!: string;

  @IsOptional()
  @IsBoolean({ message: 'rememberMe harus bernilai boolean.' })
  rememberMe?: boolean;
}

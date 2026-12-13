import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RecommendGameDto {
  @IsString({ message: 'Prompt harus berupa teks.' })
  @IsNotEmpty({ message: 'Deskripsi mood atau preferensi game tidak boleh kosong.' })
  @MinLength(5, { message: 'Tuliskan minimal 5 karakter agar AI memahami preferensimu.' })
  @MaxLength(300, { message: 'Prompt maksimal 300 karakter.' })
  prompt!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludeTitles?: string[];
}
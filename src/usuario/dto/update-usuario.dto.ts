import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, MinLength, ValidateIf } from 'class-validator';

export class UpdateUsuarioDto {
  @ApiPropertyOptional()
  @IsNotEmpty()
  id: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNotEmpty()
  nome?: string;

  @ApiPropertyOptional({ example: 'email@email.com.br' })
  @IsOptional()
  @IsEmail()
  @IsNotEmpty()
  usuario?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((o) => o.senha !== undefined && o.senha !== null && o.senha !== '')
  @MinLength(8)
  senha?: string;

  @ApiPropertyOptional()
  @IsOptional()
  foto?: string;
}

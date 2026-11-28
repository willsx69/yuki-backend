import { IsString, IsEnum, IsOptional } from "class-validator";

export class CreateCategoryDto {
  @IsString()
  label: string;

  @IsEnum(["income", "expense"])
  type: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  color?: string;
}
import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString, IsEnum, IsBoolean } from "class-validator";
import { RecurrenceFrequencyDto } from "./create-recurrence.dto.js";

export class UpdateRecurrenceDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  amountCents?: number;

  @IsOptional()
  @IsEnum(RecurrenceFrequencyDto)
  frequency?: RecurrenceFrequencyDto;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsUUID()
  accountId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
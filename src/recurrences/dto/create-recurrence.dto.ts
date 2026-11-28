import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString, IsEnum } from "class-validator";

export enum RecurrenceFrequencyDto {
  weekly = "weekly",
  monthly = "monthly",
  yearly = "yearly",
}

export class CreateRecurrenceDto {
  @IsString()
  name: string;

  @IsInt()
  @Min(1)
  amountCents: number;

  @IsEnum(RecurrenceFrequencyDto)
  frequency: RecurrenceFrequencyDto;

  @IsDateString()
  startDate: string;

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
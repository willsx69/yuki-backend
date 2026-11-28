import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString, IsEnum } from "class-validator";
import { BillTypeDto } from "./create-bill.dto.js";

export class UpdateBillDto {
  @IsOptional()
  @IsEnum(BillTypeDto)
  type?: BillTypeDto;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  amountCents?: number;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsUUID()
  accountId?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
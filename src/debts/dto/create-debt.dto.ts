import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString } from "class-validator";

export class CreateDebtDto {
  @IsString()
  name: string;

  @IsString()
  creditor: string;

  @IsInt()
  @Min(1)
  installmentCents: number;

  @IsInt()
  @Min(1)
  totalInstallments: number;

  @IsDateString()
  firstPendingDueDate: string;

  @IsString()
  categoryId: string;

  @IsUUID()
  accountId: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  totalOriginalCents?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  initialPaidInstallments?: number;

  @IsOptional()
  @IsString()
  periodicity?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
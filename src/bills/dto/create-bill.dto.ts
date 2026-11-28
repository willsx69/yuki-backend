import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString, IsEnum } from "class-validator";

export enum BillTypeDto {
  payable = "payable",
  receivable = "receivable",
}

export class CreateBillDto {
  @IsEnum(BillTypeDto)
  type: BillTypeDto;

  @IsString()
  description: string;

  @IsInt()
  @Min(1)
  amountCents: number;

  @IsString()
  categoryId: string;

  @IsUUID()
  accountId: string;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  installmentNumber?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  totalInstallments?: number;

  @IsOptional()
  @IsUUID()
  billGroupId?: string;

  @IsOptional()
  @IsUUID()
  debtId?: string;
}
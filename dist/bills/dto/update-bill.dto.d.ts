import { BillTypeDto } from "./create-bill.dto.js";
export declare class UpdateBillDto {
    type?: BillTypeDto;
    description?: string;
    amountCents?: number;
    categoryId?: string;
    accountId?: string;
    dueDate?: string;
    notes?: string;
}

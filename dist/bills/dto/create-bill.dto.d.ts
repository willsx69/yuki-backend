export declare enum BillTypeDto {
    payable = "payable",
    receivable = "receivable"
}
export declare class CreateBillDto {
    type: BillTypeDto;
    description: string;
    amountCents: number;
    categoryId: string;
    accountId: string;
    dueDate: string;
    notes?: string;
    installmentNumber?: number;
    totalInstallments?: number;
    billGroupId?: string;
    debtId?: string;
}

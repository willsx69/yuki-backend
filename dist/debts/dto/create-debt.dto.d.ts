export declare class CreateDebtDto {
    name: string;
    creditor: string;
    installmentCents: number;
    totalInstallments: number;
    firstPendingDueDate: string;
    categoryId: string;
    accountId: string;
    totalOriginalCents?: number;
    initialPaidInstallments?: number;
    periodicity?: string;
    notes?: string;
}

import { ReportsService } from "./reports.service.js";
import { TransactionQueryDto } from "../transactions/dto/transaction-query.dto.js";
export declare class ReportsController {
    private svc;
    constructor(svc: ReportsService);
    summary(req: any, q: TransactionQueryDto): Promise<{
        incomeCents: number;
        expenseCents: number;
        netCents: number;
        count: number;
        previous: {
            incomeCents: number;
            expenseCents: number;
            netCents: number;
        };
        changePercent: {
            income: number;
            expense: number;
            net: number;
        };
    }>;
    categories(req: any, q: TransactionQueryDto): Promise<{
        totalIncomeCents: number;
        totalExpenseCents: number;
        items: any[];
    }>;
    evolution(req: any, q: TransactionQueryDto): Promise<any[]>;
    accounts(req: any, q: TransactionQueryDto): Promise<{
        accountId: string;
        name: string;
        institution: string | null;
        type: import("@prisma/client").$Enums.AccountType;
        isActive: boolean;
        initialBalanceCents: number;
        currentBalanceCents: number;
        incomeCents: number;
        expenseCents: number;
    }[]>;
    creditCards(req: any, q: TransactionQueryDto): Promise<{
        creditCardId: string;
        name: string;
        brand: string | null;
        lastFourDigits: string | null;
        creditLimitCents: number;
        totalPurchasesCents: number;
        purchasesByCategory: {
            categoryId: string;
            totalCents: number;
        }[];
        pendingInvoicesCents: number;
        paidInvoicesCents: number;
        nextClosing: number;
        nextDue: number;
    }[]>;
    commitments(req: any): Promise<{
        pendingInstallmentsCents: number;
        pendingBillsCents: number;
        recurrencesCents: number;
        totalCommitmentsCents: number;
        nextDueDates: Date[];
    }>;
}

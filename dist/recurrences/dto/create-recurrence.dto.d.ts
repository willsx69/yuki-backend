export declare enum RecurrenceFrequencyDto {
    weekly = "weekly",
    monthly = "monthly",
    yearly = "yearly"
}
export declare class CreateRecurrenceDto {
    name: string;
    amountCents: number;
    frequency: RecurrenceFrequencyDto;
    startDate: string;
    endDate?: string;
    categoryId?: string;
    accountId?: string;
    notes?: string;
}

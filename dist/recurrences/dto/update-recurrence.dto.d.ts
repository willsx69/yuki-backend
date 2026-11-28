import { RecurrenceFrequencyDto } from "./create-recurrence.dto.js";
export declare class UpdateRecurrenceDto {
    name?: string;
    amountCents?: number;
    frequency?: RecurrenceFrequencyDto;
    isActive?: boolean;
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    accountId?: string;
    notes?: string;
}

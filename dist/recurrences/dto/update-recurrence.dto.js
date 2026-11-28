var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString, IsEnum, IsBoolean } from "class-validator";
import { RecurrenceFrequencyDto } from "./create-recurrence.dto.js";
export class UpdateRecurrenceDto {
    name;
    amountCents;
    frequency;
    isActive;
    startDate;
    endDate;
    categoryId;
    accountId;
    notes;
}
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateRecurrenceDto.prototype, "name", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], UpdateRecurrenceDto.prototype, "amountCents", void 0);
__decorate([
    IsOptional(),
    IsEnum(RecurrenceFrequencyDto),
    __metadata("design:type", String)
], UpdateRecurrenceDto.prototype, "frequency", void 0);
__decorate([
    IsOptional(),
    IsBoolean(),
    __metadata("design:type", Boolean)
], UpdateRecurrenceDto.prototype, "isActive", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], UpdateRecurrenceDto.prototype, "startDate", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], UpdateRecurrenceDto.prototype, "endDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateRecurrenceDto.prototype, "categoryId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], UpdateRecurrenceDto.prototype, "accountId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], UpdateRecurrenceDto.prototype, "notes", void 0);
//# sourceMappingURL=update-recurrence.dto.js.map
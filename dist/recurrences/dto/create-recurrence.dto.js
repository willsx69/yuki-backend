var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString, IsEnum } from "class-validator";
export var RecurrenceFrequencyDto;
(function (RecurrenceFrequencyDto) {
    RecurrenceFrequencyDto["weekly"] = "weekly";
    RecurrenceFrequencyDto["monthly"] = "monthly";
    RecurrenceFrequencyDto["yearly"] = "yearly";
})(RecurrenceFrequencyDto || (RecurrenceFrequencyDto = {}));
export class CreateRecurrenceDto {
    name;
    amountCents;
    frequency;
    startDate;
    endDate;
    categoryId;
    accountId;
    notes;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateRecurrenceDto.prototype, "name", void 0);
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateRecurrenceDto.prototype, "amountCents", void 0);
__decorate([
    IsEnum(RecurrenceFrequencyDto),
    __metadata("design:type", String)
], CreateRecurrenceDto.prototype, "frequency", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], CreateRecurrenceDto.prototype, "startDate", void 0);
__decorate([
    IsOptional(),
    IsDateString(),
    __metadata("design:type", String)
], CreateRecurrenceDto.prototype, "endDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateRecurrenceDto.prototype, "categoryId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateRecurrenceDto.prototype, "accountId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateRecurrenceDto.prototype, "notes", void 0);
//# sourceMappingURL=create-recurrence.dto.js.map
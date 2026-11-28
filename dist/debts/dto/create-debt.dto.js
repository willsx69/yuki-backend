var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsString, IsInt, Min, IsOptional, IsUUID, IsDateString } from "class-validator";
export class CreateDebtDto {
    name;
    creditor;
    installmentCents;
    totalInstallments;
    firstPendingDueDate;
    categoryId;
    accountId;
    totalOriginalCents;
    initialPaidInstallments;
    periodicity;
    notes;
}
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateDebtDto.prototype, "name", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateDebtDto.prototype, "creditor", void 0);
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateDebtDto.prototype, "installmentCents", void 0);
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateDebtDto.prototype, "totalInstallments", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], CreateDebtDto.prototype, "firstPendingDueDate", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateDebtDto.prototype, "categoryId", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateDebtDto.prototype, "accountId", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateDebtDto.prototype, "totalOriginalCents", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(0),
    __metadata("design:type", Number)
], CreateDebtDto.prototype, "initialPaidInstallments", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateDebtDto.prototype, "periodicity", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateDebtDto.prototype, "notes", void 0);
//# sourceMappingURL=create-debt.dto.js.map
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
export var BillTypeDto;
(function (BillTypeDto) {
    BillTypeDto["payable"] = "payable";
    BillTypeDto["receivable"] = "receivable";
})(BillTypeDto || (BillTypeDto = {}));
export class CreateBillDto {
    type;
    description;
    amountCents;
    categoryId;
    accountId;
    dueDate;
    notes;
    installmentNumber;
    totalInstallments;
    billGroupId;
    debtId;
}
__decorate([
    IsEnum(BillTypeDto),
    __metadata("design:type", String)
], CreateBillDto.prototype, "type", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "description", void 0);
__decorate([
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateBillDto.prototype, "amountCents", void 0);
__decorate([
    IsString(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "categoryId", void 0);
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "accountId", void 0);
__decorate([
    IsDateString(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "dueDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "notes", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateBillDto.prototype, "installmentNumber", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], CreateBillDto.prototype, "totalInstallments", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "billGroupId", void 0);
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "debtId", void 0);
//# sourceMappingURL=create-bill.dto.js.map
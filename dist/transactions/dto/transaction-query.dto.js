var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsOptional, IsString, IsInt, Min, Max } from "class-validator";
export class TransactionQueryDto {
    page;
    limit;
    type;
    kind;
    status;
    categoryId;
    accountId;
    creditCardId;
    paymentMethod;
    startDate;
    endDate;
    minAmount;
    maxAmount;
    search;
    groupBy;
}
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    __metadata("design:type", Number)
], TransactionQueryDto.prototype, "page", void 0);
__decorate([
    IsOptional(),
    IsInt(),
    Min(1),
    Max(100),
    __metadata("design:type", Number)
], TransactionQueryDto.prototype, "limit", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "kind", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "status", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "categoryId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "accountId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "creditCardId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "paymentMethod", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "startDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "endDate", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "minAmount", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "maxAmount", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "search", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], TransactionQueryDto.prototype, "groupBy", void 0);
//# sourceMappingURL=transaction-query.dto.js.map
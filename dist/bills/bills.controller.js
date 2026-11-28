var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request, HttpCode, } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { BillsService } from "./bills.service.js";
import { CreateBillDto } from "./dto/create-bill.dto.js";
import { UpdateBillDto } from "./dto/update-bill.dto.js";
import { PayBillDto } from "./dto/pay-bill.dto.js";
let BillsController = class BillsController {
    svc;
    constructor(svc) {
        this.svc = svc;
    }
    list(req, status, type, startDate, endDate) {
        return this.svc.list(req.user.sub, { status, type, startDate, endDate });
    }
    create(req, dto) {
        return this.svc.create(req.user.sub, dto);
    }
    get(req, id) {
        return this.svc.get(req.user.sub, id);
    }
    update(req, id, dto) {
        return this.svc.update(req.user.sub, id, dto);
    }
    remove(req, id) {
        return this.svc.remove(req.user.sub, id);
    }
    pay(req, id, dto) {
        return this.svc.pay(req.user.sub, id, dto);
    }
    unpay(req, id) {
        return this.svc.unpay(req.user.sub, id);
    }
};
__decorate([
    Get(),
    __param(0, Request()),
    __param(1, Query("status")),
    __param(2, Query("type")),
    __param(3, Query("startDate")),
    __param(4, Query("endDate")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], BillsController.prototype, "list", null);
__decorate([
    Post(),
    __param(0, Request()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateBillDto]),
    __metadata("design:returntype", void 0)
], BillsController.prototype, "create", null);
__decorate([
    Get(":id"),
    __param(0, Request()),
    __param(1, Param("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], BillsController.prototype, "get", null);
__decorate([
    Patch(":id"),
    __param(0, Request()),
    __param(1, Param("id")),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, UpdateBillDto]),
    __metadata("design:returntype", void 0)
], BillsController.prototype, "update", null);
__decorate([
    Delete(":id"),
    HttpCode(200),
    __param(0, Request()),
    __param(1, Param("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], BillsController.prototype, "remove", null);
__decorate([
    Post(":id/pay"),
    HttpCode(200),
    __param(0, Request()),
    __param(1, Param("id")),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, PayBillDto]),
    __metadata("design:returntype", void 0)
], BillsController.prototype, "pay", null);
__decorate([
    Post(":id/unpay"),
    HttpCode(200),
    __param(0, Request()),
    __param(1, Param("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], BillsController.prototype, "unpay", null);
BillsController = __decorate([
    Controller("bills"),
    UseGuards(JwtAuthGuard),
    __metadata("design:paramtypes", [BillsService])
], BillsController);
export { BillsController };
//# sourceMappingURL=bills.controller.js.map
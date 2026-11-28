import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { BillsService } from "./bills.service.js";
import { CreateBillDto } from "./dto/create-bill.dto.js";
import { UpdateBillDto } from "./dto/update-bill.dto.js";
import { PayBillDto } from "./dto/pay-bill.dto.js";

@Controller("bills")
@UseGuards(JwtAuthGuard)
export class BillsController {
  constructor(private svc: BillsService) {}

  @Get()
  list(
    @Request() req: any,
    @Query("status") status?: string,
    @Query("type") type?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
  ) {
    return this.svc.list(req.user.sub, { status, type, startDate, endDate });
  }

  @Post()
  create(@Request() req: any, @Body() dto: CreateBillDto) {
    return this.svc.create(req.user.sub, dto);
  }

  @Get(":id")
  get(@Request() req: any, @Param("id") id: string) {
    return this.svc.get(req.user.sub, id);
  }

  @Patch(":id")
  update(@Request() req: any, @Param("id") id: string, @Body() dto: UpdateBillDto) {
    return this.svc.update(req.user.sub, id, dto);
  }

  @Delete(":id")
  @HttpCode(200)
  remove(@Request() req: any, @Param("id") id: string) {
    return this.svc.remove(req.user.sub, id);
  }

  @Post(":id/pay")
  @HttpCode(200)
  pay(@Request() req: any, @Param("id") id: string, @Body() dto: PayBillDto) {
    return this.svc.pay(req.user.sub, id, dto);
  }

  @Post(":id/unpay")
  @HttpCode(200)
  unpay(@Request() req: any, @Param("id") id: string) {
    return this.svc.unpay(req.user.sub, id);
  }
}
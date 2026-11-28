import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateBillDto } from "./dto/create-bill.dto.js";
import { UpdateBillDto } from "./dto/update-bill.dto.js";
import { PayBillDto } from "./dto/pay-bill.dto.js";

@Injectable()
export class BillsService {
  constructor(private prisma: PrismaService) {}

  async list(
    userId: string,
    filters?: { status?: string; type?: string; startDate?: string; endDate?: string },
  ) {
    const where: any = { userId };
    if (filters?.status) where.status = filters.status;
    if (filters?.type) where.type = filters.type;
    if (filters?.startDate || filters?.endDate) {
      where.dueDate = {};
      if (filters.startDate) where.dueDate.gte = new Date(filters.startDate);
      if (filters.endDate) where.dueDate.lte = new Date(filters.endDate);
    }
    return this.prisma.bill.findMany({
      where,
      orderBy: { dueDate: "asc" },
    });
  }

  async get(userId: string, id: string) {
    const bill = await this.prisma.bill.findFirst({ where: { id, userId } });
    if (!bill) throw new NotFoundException("Conta não encontrada");
    return bill;
  }

  async create(userId: string, dto: CreateBillDto) {
    const account = await this.prisma.account.findFirst({ where: { id: dto.accountId, userId } });
    if (!account) throw new ForbiddenException("Conta inválida");

    const category = await this.prisma.category.findFirst({
      where: { id: dto.categoryId, OR: [{ userId: null }, { userId }] },
    });
    if (!category) throw new ForbiddenException("Categoria inválida");

    return this.prisma.bill.create({
      data: {
        userId,
        type: dto.type as any,
        description: dto.description.trim(),
        amountCents: dto.amountCents,
        categoryId: dto.categoryId,
        accountId: dto.accountId,
        dueDate: new Date(dto.dueDate),
        status: "pending",
        installmentNumber: dto.installmentNumber ?? 1,
        totalInstallments: dto.totalInstallments ?? 1,
        billGroupId: dto.billGroupId ?? null,
        debtId: dto.debtId ?? null,
        notes: dto.notes?.trim() || null,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateBillDto) {
    const bill = await this.prisma.bill.findFirst({ where: { id, userId } });
    if (!bill) throw new NotFoundException("Conta não encontrada");
    if (bill.status !== "pending") throw new BadRequestException("Apenas contas pendentes podem ser editadas");

    if (dto.accountId) {
      const account = await this.prisma.account.findFirst({ where: { id: dto.accountId, userId } });
      if (!account) throw new ForbiddenException("Conta inválida");
    }
    if (dto.categoryId) {
      const category = await this.prisma.category.findFirst({
        where: { id: dto.categoryId, OR: [{ userId: null }, { userId }] },
      });
      if (!category) throw new ForbiddenException("Categoria inválida");
    }

    return this.prisma.bill.update({
      where: { id },
      data: {
        ...(dto.type && { type: dto.type as any }),
        ...(dto.description && { description: dto.description.trim() }),
        ...(dto.amountCents !== undefined && { amountCents: dto.amountCents }),
        ...(dto.categoryId && { categoryId: dto.categoryId }),
        ...(dto.accountId && { accountId: dto.accountId }),
        ...(dto.dueDate && { dueDate: new Date(dto.dueDate) }),
        ...(dto.notes !== undefined && { notes: dto.notes?.trim() || null }),
      },
    });
  }

  async remove(userId: string, id: string) {
    const bill = await this.prisma.bill.findFirst({ where: { id, userId } });
    if (!bill) throw new NotFoundException("Conta não encontrada");

    if (bill.status === "paid") {
      throw new BadRequestException("Conta quitada não pode ser excluída. Desfaça a baixa antes.");
    }

    const deleted = await this.prisma.bill.deleteMany({ where: { id, userId, status: "pending" } });
    if (deleted.count === 0) {
      throw new BadRequestException("Conta não pode ser excluída no estado atual");
    }
    return { success: true };
  }

  async pay(userId: string, id: string, dto: PayBillDto) {
    const bill = await this.prisma.bill.findFirst({ where: { id, userId } });
    if (!bill) throw new NotFoundException("Conta não encontrada");
    if (bill.status === "paid") throw new BadRequestException("Conta já quitada");

    const account = await this.prisma.account.findFirst({ where: { id: bill.accountId, userId } });
    if (!account) throw new ForbiddenException("Conta inválida");

    const txType = bill.type === "payable" ? "expense" : "income";

    return this.prisma.$transaction(async (tx) => {
      const locked = await tx.bill.findFirst({ where: { id, userId } });
      if (!locked) throw new NotFoundException("Conta não encontrada");
      if (locked.status !== "pending") throw new BadRequestException("Conta já quitada");

      const transaction = await tx.transaction.create({
        data: {
          userId,
          type: txType as any,
          kind: "bill_payment",
          status: "posted",
          amountCents: locked.amountCents,
          description: locked.description,
          categoryId: locked.categoryId,
          date: new Date(),
          accountId: locked.accountId,
          paymentMethodId: dto.paymentMethodId as any,
          notes: `Baixa de ${locked.type === "payable" ? "conta a pagar" : "conta a receber"}.`,
        },
      });

      const updated = await tx.bill.updateMany({
        where: { id, userId, status: "pending" },
        data: {
          status: "paid",
          paidAt: new Date(),
          linkedTransactionId: transaction.id,
        },
      });
      if (updated.count === 0) throw new BadRequestException("Conta já quitada");

      const finalBill = await tx.bill.findUnique({ where: { id } });
      return { bill: finalBill, transactionId: transaction.id };
    });
  }

  async unpay(userId: string, id: string) {
    const bill = await this.prisma.bill.findFirst({ where: { id, userId } });
    if (!bill) throw new NotFoundException("Conta não encontrada");
    if (bill.status !== "paid") throw new BadRequestException("Conta não está quitada");

    return this.prisma.$transaction(async (tx) => {
      if (bill.linkedTransactionId) {
        await tx.transaction.deleteMany({ where: { id: bill.linkedTransactionId, userId } });
      }
      const updated = await tx.bill.updateMany({
        where: { id, userId, status: "paid" },
        data: {
          status: "pending",
          paidAt: null,
          linkedTransactionId: null,
        },
      });
      if (updated.count === 0) throw new BadRequestException("Conta não está quitada");
      const finalBill = await tx.bill.findUnique({ where: { id } });
      return finalBill;
    });
  }
}
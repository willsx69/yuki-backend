import { Injectable, NotFoundException, ForbiddenException, BadRequestException, ConflictException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

function addFrequency(date: Date, freq: string): Date {
  const d = new Date(date);
  if (freq === "weekly") d.setDate(d.getDate() + 7);
  else if (freq === "monthly") d.setMonth(d.getMonth() + 1);
  else if (freq === "yearly") d.setFullYear(d.getFullYear() + 1);
  return d;
}

@Injectable()
export class RecurrencesService {
  constructor(private prisma: PrismaService) {}

  list(userId: string) { return this.prisma.recurrence.findMany({ where: { userId }, orderBy: { nextOccurrence: "asc" } }); }

  async get(userId: string, id: string) {
    const r = await this.prisma.recurrence.findFirst({ where: { id, userId } });
    if (!r) throw new NotFoundException("Recorrência não encontrada");
    return r;
  }

  async create(userId: string, dto: any) {
    if (dto.accountId) {
      const acc = await this.prisma.account.findFirst({ where: { id: dto.accountId, userId } });
      if (!acc) throw new ForbiddenException("Conta inválida");
    }
    if (dto.categoryId) {
      const cat = await this.prisma.category.findFirst({ where: { id: dto.categoryId, OR: [{ userId: null }, { userId }] } });
      if (!cat) throw new ForbiddenException("Categoria inválida");
    }
    const start = new Date(dto.startDate);
    return this.prisma.recurrence.create({
      data: {
        userId,
        name: dto.name,
        amountCents: dto.amountCents,
        frequency: dto.frequency,
        startDate: start,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        nextOccurrence: start,
        isActive: true,
        categoryId: dto.categoryId,
        accountId: dto.accountId ?? null,
        notes: dto.notes,
      },
    });
  }

  async update(userId: string, id: string, dto: any) {
    const r = await this.prisma.recurrence.findFirst({ where: { id, userId } });
    if (!r) throw new NotFoundException("Recorrência não encontrada");
    if (dto.accountId) {
      const acc = await this.prisma.account.findFirst({ where: { id: dto.accountId, userId } });
      if (!acc) throw new ForbiddenException("Conta inválida");
    }
    if (dto.categoryId) {
      const cat = await this.prisma.category.findFirst({ where: { id: dto.categoryId, OR: [{ userId: null }, { userId }] } });
      if (!cat) throw new ForbiddenException("Categoria inválida");
    }
    return this.prisma.recurrence.update({ where: { id }, data: { ...(dto.name && { name: dto.name }), ...(dto.amountCents !== undefined && { amountCents: dto.amountCents }), ...(dto.isActive !== undefined && { isActive: dto.isActive }), ...(dto.notes !== undefined && { notes: dto.notes }), ...(dto.accountId !== undefined && { accountId: dto.accountId }), ...(dto.categoryId !== undefined && { categoryId: dto.categoryId }) } });
  }

  async pause(userId: string, id: string) {
    const r = await this.prisma.recurrence.findFirst({ where: { id, userId } });
    if (!r) throw new NotFoundException("Recorrência não encontrada");
    return this.prisma.recurrence.update({ where: { id }, data: { isActive: false } });
  }

  async resume(userId: string, id: string) {
    const r = await this.prisma.recurrence.findFirst({ where: { id, userId } });
    if (!r) throw new NotFoundException("Recorrência não encontrada");
    return this.prisma.recurrence.update({ where: { id }, data: { isActive: true } });
  }

  async remove(userId: string, id: string) {
    const r = await this.prisma.recurrence.findFirst({ where: { id, userId } });
    if (!r) throw new NotFoundException("Recorrência não encontrada");
    return this.prisma.recurrence.update({ where: { id }, data: { isActive: false } });
  }

  async generateNext(userId: string, id: string) {
    const r = await this.prisma.recurrence.findFirst({ where: { id, userId } });
    if (!r) throw new NotFoundException("Recorrência não encontrada");
    if (!r.isActive) throw new BadRequestException("Recorrência pausada");
    if (r.endDate && r.nextOccurrence > r.endDate) throw new BadRequestException("Recorrência encerrada");

    // accountId validation
    if (!r.accountId) throw new BadRequestException("Recorrência sem conta vinculada");
    const accountId = r.accountId;
    const account = await this.prisma.account.findFirst({ where: { id: accountId, userId } });
    if (!account) throw new ForbiddenException("Conta inválida");

    // categoryId validation
    let categoryId = r.categoryId;
    if (!categoryId) {
      const fallback = await this.prisma.category.findFirst({ where: { id: "other-expense", OR: [{ userId: null }, { userId }] } });
      if (!fallback) throw new BadRequestException("Categoria inválida");
      categoryId = fallback.id;
    } else {
      const cat = await this.prisma.category.findFirst({ where: { id: categoryId, OR: [{ userId: null }, { userId }] } });
      if (!cat) throw new ForbiddenException("Categoria inválida");
    }

    const next = addFrequency(r.nextOccurrence, r.frequency);

    return this.prisma.$transaction(async (tx) => {
      // conditional advance of nextOccurrence (concurrency guard)
      const advanced = await tx.recurrence.updateMany({
        where: { id, userId, nextOccurrence: r.nextOccurrence },
        data: { nextOccurrence: next },
      });
      if (advanced.count === 0) {
        throw new ConflictException("Geração já em andamento ou concluída");
      }

      const bill = await tx.bill.create({
        data: {
          userId,
          type: "payable",
          description: r.name,
          amountCents: r.amountCents,
          categoryId: categoryId!,
          accountId,
          dueDate: r.nextOccurrence,
          status: "pending",
        },
      });

      return bill;
    });
  }
}
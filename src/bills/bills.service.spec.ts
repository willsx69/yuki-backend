import { describe, it, expect, beforeEach, vi } from "vitest";
import { BillsService } from "./bills.service.js";
import { PrismaService } from "../prisma/prisma.service.js";

describe("BillsService", () => {
  let service: BillsService;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      bill: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), deleteMany: vi.fn(), updateMany: vi.fn(), findUnique: vi.fn() },
      account: { findFirst: vi.fn() },
      category: { findFirst: vi.fn() },
      transaction: { create: vi.fn(), deleteMany: vi.fn() },
      $transaction: vi.fn(async (fn: any) => fn(prisma)),
    };
    service = new BillsService(prisma as PrismaService);
  });

  it("creates a bill", async () => {
    prisma.account.findFirst.mockResolvedValue({ id: "a1" });
    prisma.category.findFirst.mockResolvedValue({ id: "cat1" });
    prisma.bill.create.mockResolvedValue({ id: "b1", status: "pending" });
    const res: any = await service.create("u1", {
      type: "payable",
      description: "Luz",
      amountCents: 10000,
      categoryId: "cat1",
      accountId: "a1",
      dueDate: "2026-02-10",
    } as any);
    expect(res.id).toBe("b1");
    expect(prisma.bill.create).toHaveBeenCalled();
  });

  it("blocks access to other user bill", async () => {
    prisma.bill.findFirst.mockResolvedValue(null);
    await expect(service.get("u1", "b2")).rejects.toThrow();
  });

  it("updates only pending bills", async () => {
    prisma.bill.findFirst.mockResolvedValue({ id: "b1", userId: "u1", status: "paid" });
    await expect(service.update("u1", "b1", { description: "x" } as any)).rejects.toThrow();
  });

  it("prevents deleting paid bill", async () => {
    prisma.bill.findFirst.mockResolvedValue({ id: "b1", userId: "u1", status: "paid" });
    await expect(service.remove("u1", "b1")).rejects.toThrow();
  });

  it("deletes pending bill", async () => {
    prisma.bill.findFirst.mockResolvedValue({ id: "b1", userId: "u1", status: "pending" });
    prisma.bill.deleteMany.mockResolvedValue({ count: 1 });
    const res: any = await service.remove("u1", "b1");
    expect(res.success).toBe(true);
    expect(prisma.bill.deleteMany).toHaveBeenCalled();
  });

  it("pays a pending bill and creates transaction", async () => {
    prisma.bill.findFirst.mockResolvedValue({ id: "b1", userId: "u1", status: "pending", type: "payable", amountCents: 10000, accountId: "a1", categoryId: "cat1", description: "Luz" });
    prisma.account.findFirst.mockResolvedValue({ id: "a1" });
    prisma.transaction.create.mockResolvedValue({ id: "t1" });
    prisma.bill.updateMany.mockResolvedValue({ count: 1 });
    prisma.bill.findUnique.mockResolvedValue({ id: "b1", status: "paid" });
    const res: any = await service.pay("u1", "b1", { paymentMethodId: "pix" } as any);
    expect(res.transactionId).toBe("t1");
    expect(prisma.transaction.create).toHaveBeenCalled();
    expect(prisma.bill.updateMany).toHaveBeenCalled();
  });

  it("prevents paying already paid bill", async () => {
    prisma.bill.findFirst.mockResolvedValue({ id: "b1", userId: "u1", status: "paid" });
    await expect(service.pay("u1", "b1", { paymentMethodId: "pix" } as any)).rejects.toThrow();
  });

  it("unpays a paid bill", async () => {
    prisma.bill.findFirst.mockResolvedValue({ id: "b1", userId: "u1", status: "paid", linkedTransactionId: "t1" });
    prisma.transaction.deleteMany.mockResolvedValue({ count: 1 });
    prisma.bill.updateMany.mockResolvedValue({ count: 1 });
    prisma.bill.findUnique.mockResolvedValue({ id: "b1", status: "pending" });
    const res: any = await service.unpay("u1", "b1");
    expect(res.status).toBe("pending");
    expect(prisma.transaction.deleteMany).toHaveBeenCalled();
  });

  it("rejects invalid account on create", async () => {
    prisma.account.findFirst.mockResolvedValue(null);
    await expect(service.create("u1", { type: "payable", description: "Luz", amountCents: 100, categoryId: "c", accountId: "a1", dueDate: "2026-02-10" } as any)).rejects.toThrow();
  });
});
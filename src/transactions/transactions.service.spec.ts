import { describe, it, expect, beforeEach, vi } from "vitest";
import { TransactionsService } from "./transactions.service.js";
import { PrismaService } from "../prisma/prisma.service.js";

describe("TransactionsService", () => {
  let service: TransactionsService;
  let prisma: any;
  let cards: any;

  beforeEach(() => {
    prisma = {
      transaction: {
        findFirst: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
        deleteMany: vi.fn(),
        findMany: vi.fn(),
        count: vi.fn(),
      },
      account: { findFirst: vi.fn() },
      category: { findFirst: vi.fn() },
      creditCard: { findFirst: vi.fn() },
      creditCardInvoice: { findFirst: vi.fn(), updateMany: vi.fn() },
      bill: { updateMany: vi.fn() },
      $transaction: vi.fn(async (fn: any) => fn(prisma)),
    };
    cards = { resolveInvoice: vi.fn() };
    service = new TransactionsService(prisma as PrismaService, cards as any);
  });

  it("cancels a pending transaction without financial link", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "pending", kind: "normal" });
    prisma.transaction.update.mockResolvedValue({ id: "t1", status: "cancelled" });
    const res: any = await service.cancel("u1", "t1");
    expect(res.status).toBe("cancelled");
    expect(prisma.bill.updateMany).not.toHaveBeenCalled();
    expect(prisma.creditCardInvoice.updateMany).not.toHaveBeenCalled();
  });

  it("throws when cancelling a non-pending transaction", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "posted", kind: "normal" });
    await expect(service.cancel("u1", "t1")).rejects.toThrow();
  });

  it("cancels a bill_payment and reverts the bill", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "pending", kind: "bill_payment" });
    prisma.bill.updateMany.mockResolvedValue({ count: 1 });
    prisma.transaction.update.mockResolvedValue({ id: "t1", status: "cancelled" });
    await service.cancel("u1", "t1");
    expect(prisma.bill.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ linkedTransactionId: "t1", userId: "u1", status: "paid" }),
      data: { status: "pending", paidAt: null, linkedTransactionId: null },
    }));
  });

  it("cancels an invoice_payment and reverts the invoice", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "pending", kind: "invoice_payment", invoiceId: "inv1" });
    prisma.creditCardInvoice.updateMany.mockResolvedValue({ count: 1 });
    prisma.transaction.update.mockResolvedValue({ id: "t1", status: "cancelled" });
    await service.cancel("u1", "t1");
    expect(prisma.creditCardInvoice.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: "inv1", userId: "u1", status: "paid" }),
      data: { status: "open", paidAt: null },
    }));
  });

  it("reverses a posted transaction and creates reversing entry", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "posted", kind: "normal", type: "expense", amountCents: 1000, description: "X", categoryId: "c1", accountId: "a1", paymentMethodId: "pix", creditCardId: null, invoiceId: null });
    prisma.transaction.create.mockResolvedValue({ id: "rev1" });
    prisma.transaction.update.mockResolvedValue({});
    const res: any = await service.reverse("u1", "t1");
    expect(res.id).toBe("rev1");
    expect(prisma.transaction.create).toHaveBeenCalled();
    expect(prisma.transaction.update).toHaveBeenCalled();
  });

  it("reverses a bill_payment and reverts the bill", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "posted", kind: "bill_payment", type: "expense", amountCents: 1000, description: "X", categoryId: "c1", accountId: "a1", paymentMethodId: "pix", creditCardId: null, invoiceId: null });
    prisma.transaction.create.mockResolvedValue({ id: "rev1" });
    prisma.transaction.update.mockResolvedValue({});
    prisma.bill.updateMany.mockResolvedValue({ count: 1 });
    await service.reverse("u1", "t1");
    expect(prisma.bill.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ linkedTransactionId: "t1", userId: "u1", status: "paid" }),
      data: { status: "pending", paidAt: null, linkedTransactionId: null },
    }));
  });

  it("reverses an invoice_payment and reverts the invoice to open", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "posted", kind: "invoice_payment", type: "expense", amountCents: 1000, description: "X", categoryId: "c1", accountId: "a1", paymentMethodId: "pix", creditCardId: null, invoiceId: "inv1" });
    prisma.transaction.create.mockResolvedValue({ id: "rev1" });
    prisma.transaction.update.mockResolvedValue({});
    prisma.creditCardInvoice.updateMany.mockResolvedValue({ count: 1 });
    await service.reverse("u1", "t1");
    expect(prisma.creditCardInvoice.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: "inv1", userId: "u1", status: "paid" }),
      data: { status: "open", paidAt: null },
    }));
  });

  it("throws on repeated reverse", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "reversed", kind: "normal" });
    await expect(service.reverse("u1", "t1")).rejects.toThrow();
  });

  it("rolls back on intermediate failure", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "posted", kind: "bill_payment", type: "expense", amountCents: 1000, description: "X", categoryId: "c1", accountId: "a1", paymentMethodId: "pix", creditCardId: null, invoiceId: null });
    prisma.$transaction.mockRejectedValue(new Error("boom"));
    await expect(service.reverse("u1", "t1")).rejects.toThrow("boom");
  });

  it("remove delegates to reverse for posted transactions", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "posted", kind: "normal", type: "expense", amountCents: 1000, description: "X", categoryId: "c1", accountId: "a1", paymentMethodId: "pix", creditCardId: null, invoiceId: null });
    prisma.transaction.create.mockResolvedValue({ id: "rev1" });
    prisma.transaction.update.mockResolvedValue({});
    const res: any = await service.remove("u1", "t1");
    expect(res.id).toBe("rev1");
  });

  it("remove cancels pending transactions", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "pending", kind: "normal" });
    prisma.transaction.update.mockResolvedValue({ id: "t1", status: "cancelled" });
    const res: any = await service.remove("u1", "t1");
    expect(res.status).toBe("cancelled");
  });

  it("preserves history (does not delete original transaction on reverse)", async () => {
    prisma.transaction.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "posted", kind: "normal", type: "income", amountCents: 500, description: "Y", categoryId: "c1", accountId: "a1", paymentMethodId: "pix", creditCardId: null, invoiceId: null });
    prisma.transaction.create.mockResolvedValue({ id: "rev1" });
    prisma.transaction.update.mockResolvedValue({});
    await service.reverse("u1", "t1");
    // original marked reversed, not deleted
    expect(prisma.transaction.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "t1" }, data: { status: "reversed" } }));
    expect(prisma.transaction.deleteMany).not.toHaveBeenCalled();
  });
});
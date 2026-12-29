import { PrismaClient } from "@prisma/client";
import {
  INITIAL_CATEGORIES,
  INITIAL_COMPANIES,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSE_HEADS,
  INITIAL_ITEMS,
  INITIAL_SALES,
  INITIAL_SUPPLIERS,
  INITIAL_TAX_TYPES,
  INITIAL_TRANSACTIONS,
} from "../lib/mockData";

const prisma = new PrismaClient();

async function main() {
  // Admin user
  await prisma.user.upsert({
    where: { username: "packnship" },
    update: {},
    create: {
      username: "packnship",
      password: "packnship",
      role: "Store Admin",
    },
  });

  // Store profile
  await prisma.storeProfile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "Pack & Ship Courier Inc",
      adminName: "Store Administrator",
      email: "admin@packnship.ca",
      phone: "416-555-0100",
      address: "Toronto, ON, Canada",
    },
  });

  if ((await prisma.company.count()) === 0) {
    await prisma.company.createMany({
      data: INITIAL_COMPANIES.map(({ code, name, details, status }) => ({
        code,
        name,
        details,
        status,
      })),
    });
  }

  if ((await prisma.expenseHead.count()) === 0) {
    await prisma.expenseHead.createMany({
      data: INITIAL_EXPENSE_HEADS.map(({ code, name, details, status }) => ({
        code,
        name,
        details,
        status,
      })),
    });
  }

  if ((await prisma.itemCategory.count()) === 0) {
    await prisma.itemCategory.createMany({
      data: INITIAL_CATEGORIES.map(({ code, name, details, status }) => ({
        code,
        name,
        details,
        status,
      })),
    });
  }

  if ((await prisma.supplier.count()) === 0) {
    await prisma.supplier.createMany({
      data: INITIAL_SUPPLIERS.map(({ code, name, details, status }) => ({
        code,
        name,
        details,
        status,
      })),
    });
  }

  if ((await prisma.taxType.count()) === 0) {
    await prisma.taxType.createMany({
      data: INITIAL_TAX_TYPES.map(({ code, name, rateOrPct, details, status }) => ({
        code,
        name,
        rateOrPct,
        details,
        status,
      })),
    });
  }

  if ((await prisma.customer.count()) === 0) {
    await prisma.customer.createMany({
      data: INITIAL_CUSTOMERS.map(({ name, mobile, email, city, balance }) => ({
        name,
        mobile,
        email,
        city,
        balance,
      })),
    });
  }

  if ((await prisma.item.count()) === 0) {
    await prisma.item.createMany({
      data: INITIAL_ITEMS.map(({ code, name, category, company, rate, gstPct, stock }) => ({
        code,
        name,
        category,
        company,
        rate,
        gstPct,
        stock,
      })),
    });
  }

  if ((await prisma.sale.count()) === 0) {
    for (const s of INITIAL_SALES) {
      await prisma.sale.create({
        data: {
          invoiceNo: s.invoiceNo,
          date: s.date,
          mobile: s.mobile,
          customerName: s.customerName,
          email: s.email,
          paymentMode: s.paymentMode,
          receiver: s.receiver,
          totalQuantity: s.totalQuantity,
          subTotal: s.subTotal,
          taxTotal: s.taxTotal,
          total: s.total,
          items: {
            create: s.items.map((it) => ({
              itemName: it.itemName,
              company: it.company,
              tag: it.tag,
              trackingNumber: it.trackingNumber,
              quantity: it.quantity,
              rate: it.rate,
              discountPct: it.discountPct,
              gstPct: it.gstPct,
            })),
          },
        },
      });
    }
  }

  if ((await prisma.transaction.count()) === 0) {
    await prisma.transaction.createMany({
      data: INITIAL_TRANSACTIONS.map(({ voucherNo, date, type, partyOrHead, paymentMode, amount, notes }) => ({
        voucherNo,
        date,
        type,
        partyOrHead,
        paymentMode,
        amount,
        notes,
      })),
    });
  }

  console.log("Seeded Neon PostgreSQL successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

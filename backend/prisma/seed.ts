import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Начало заполнения базы данных...');

  // Admin user
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@easymix.kz' },
    update: {},
    create: {
      email: 'admin@easymix.kz',
      password: adminPassword,
      name: 'Администратор',
      role: Role.ADMIN,
    },
  });

  // Production Manager
  const managerPassword = await bcrypt.hash('Manager123!', 12);
  const manager = await prisma.user.upsert({
    where: { email: 'production@easymix.kz' },
    update: {},
    create: {
      email: 'production@easymix.kz',
      password: managerPassword,
      name: 'Менеджер производства',
      role: Role.PRODUCTION_MANAGER,
    },
  });

  // Sales Manager
  const salesPassword = await bcrypt.hash('Sales123!', 12);
  const salesManager = await prisma.user.upsert({
    where: { email: 'sales@easymix.kz' },
    update: {},
    create: {
      email: 'sales@easymix.kz',
      password: salesPassword,
      name: 'Менеджер продаж',
      role: Role.SALES_MANAGER,
    },
  });

  console.log('✅ Пользователи созданы');

  // Склады
  const mainWarehouse = await prisma.warehouse.upsert({
    where: { code: 'WH-001' },
    update: {},
    create: {
      code: 'WH-001',
      name: 'Склад сырья №1',
      address: 'г. Актобе, ул. Промышленная, 15',
    },
  });

  const finishedWarehouse = await prisma.warehouse.upsert({
    where: { code: 'WH-002' },
    update: {},
    create: {
      code: 'WH-002',
      name: 'Склад готовой продукции',
      address: 'г. Актобе, ул. Промышленная, 15',
    },
  });

  console.log('✅ Склады созданы');

  // Материалы (сырье)
  const materials = [
    { code: 'CEM-001', name: 'Цемент ПЦ 400', nameKz: 'ПЦ 400 цементі', unit: 'кг', category: 'Вяжущие', minStock: 5000 },
    { code: 'CEM-002', name: 'Цемент ПЦ 500', nameKz: 'ПЦ 500 цементі', unit: 'кг', category: 'Вяжущие', minStock: 3000 },
    { code: 'SAND-001', name: 'Песок строительный М075', unit: 'кг', category: 'Заполнители', minStock: 10000 },
    { code: 'SAND-002', name: 'Песок кварцевый фракция 0.5-1мм', unit: 'кг', category: 'Заполнители', minStock: 5000 },
    { code: 'MARBLE-001', name: 'Мраморная крошка 1-3мм', unit: 'кг', category: 'Заполнители', minStock: 2000 },
    { code: 'ADD-001', name: 'Пластификатор С-3', unit: 'кг', category: 'Добавки', minStock: 500 },
    { code: 'ADD-002', name: 'Редиспергируемый порошок', unit: 'кг', category: 'Добавки', minStock: 300 },
    { code: 'ADD-003', name: 'Целлюлоза (загуститель)', unit: 'кг', category: 'Добавки', minStock: 200 },
    { code: 'LIME-001', name: 'Известь гашеная', unit: 'кг', category: 'Вяжущие', minStock: 2000 },
    { code: 'GYP-001', name: 'Гипс строительный Г-7', unit: 'кг', category: 'Вяжущие', minStock: 3000 },
  ];

  for (const mat of materials) {
    await prisma.material.upsert({
      where: { code: mat.code },
      update: {},
      create: { ...mat, createdBy: admin.id },
    });
  }

  console.log('✅ Материалы созданы');

  // Продукты (готовая продукция)
  const products = [
    { code: 'TORK-300', name: 'Штукатурка Тиролит 300', nameKz: 'Тиролит 300 сылақ', category: 'Штукатурные смеси', unit: 'кг', price: 320 },
    { code: 'PLAST-100', name: 'Штукатурка стартовая ЭкоМикс-100', nameKz: 'Бастапқы сылақ', category: 'Штукатурные смеси', unit: 'кг', price: 280 },
    { code: 'KLEY-200', name: 'Клей плиточный ЭкоМикс-200', nameKz: 'Плитка желімі', category: 'Клеевые смеси', unit: 'кг', price: 350 },
    { code: 'KLEY-HEAT', name: 'Клей термостойкий ЭкоМикс-HEAT', category: 'Клеевые смеси', unit: 'кг', price: 450 },
    { code: 'GRUN-001', name: 'Грунтовка глубокого проникновения', category: 'Грунтовки', unit: 'л', price: 650 },
    { code: 'STЯAZ-001', name: 'Стяжка полусухая М150', category: 'Стяжки', unit: 'кг', price: 220 },
  ];

  for (const prod of products) {
    await prisma.product.upsert({
      where: { code: prod.code },
      update: {},
      create: prod,
    });
  }

  console.log('✅ Продукты созданы');

  // Клиенты
  const clients = [
    {
      name: 'ТОО «СтройПоставка»',
      bin: '180340012345',
      category: 'WHOLESALE' as const,
      address: 'г. Актобе, ул. Маресьева, 12',
      phone: '+77012345678',
      email: 'info@stroypostav.kz',
    },
    {
      name: 'ИП Иванов А.А.',
      bin: '901234567890',
      category: 'RETAIL' as const,
      phone: '+77071234567',
    },
    {
      name: 'АО «АктобеСтрой»',
      bin: '060440098765',
      category: 'BUILDER' as const,
      address: 'г. Актобе, пр. Санкибай-батыра, 55',
      phone: '+77052222333',
      email: 'zakup@aktobstroy.kz',
    },
  ];

  for (const client of clients) {
    const existing = await prisma.client.findFirst({ where: { bin: client.bin } });
    if (!existing) {
      await prisma.client.create({ data: client });
    }
  }

  console.log('✅ Клиенты созданы');

  console.log('\n🎉 База данных заполнена!');
  console.log('\n👤 Учётные записи:');
  console.log('   Admin:      admin@easymix.kz      / Admin123!');
  console.log('   Production: production@easymix.kz / Manager123!');
  console.log('   Sales:      sales@easymix.kz      / Sales123!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

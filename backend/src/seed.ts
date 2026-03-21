import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Заполнение базы данных...');

  // Пользователи
  const adminPass = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@easymix.kz' },
    update: {},
    create: { email: 'admin@easymix.kz', password: adminPass, firstName: 'Damir', lastName: 'Sultan', role: 'ADMIN' }
  });
  await prisma.user.upsert({
    where: { email: 'manager@easymix.kz' },
    update: {},
    create: { email: 'manager@easymix.kz', password: await bcrypt.hash('manager123', 10), firstName: 'Ерлан', lastName: 'Аханов', role: 'MANAGER_SALES' }
  });

  // Склад
  const wh = await prisma.warehouse.upsert({
    where: { id: 'wh-main' },
    update: {},
    create: { id: 'wh-main', name: 'Основной склад', address: 'г. Актобе, ул. Промышленная 1' }
  });
  const wh2 = await prisma.warehouse.upsert({
    where: { id: 'wh-fp' },
    update: {},
    create: { id: 'wh-fp', name: 'Склад готовой продукции', address: 'г. Актобе, ул. Промышленная 1' }
  });

  // Материалы
  const materials = [
    { id: 'mat-cement', name: 'Цемент М500', code: 'CEM-500', unit: 'кг', category: 'Вяжущие', minStock: 5000 },
    { id: 'mat-sand',   name: 'Песок речной', code: 'SAND-R', unit: 'кг', category: 'Наполнители', minStock: 10000 },
    { id: 'mat-lime',   name: 'Известь гашёная', code: 'LIME-H', unit: 'кг', category: 'Вяжущие', minStock: 2000 },
    { id: 'mat-gypsum', name: 'Гипс Г-6', code: 'GYPS-G6', unit: 'кг', category: 'Вяжущие', minStock: 3000 },
    { id: 'mat-perlite',name: 'Перлит вспученный', code: 'PERL-V', unit: 'кг', category: 'Наполнители', minStock: 1000 },
    { id: 'mat-fiber',  name: 'Фиброволокно', code: 'FIBR-01', unit: 'кг', category: 'Добавки', minStock: 200 },
    { id: 'mat-plasticizer', name: 'Пластификатор С-3', code: 'PLAS-S3', unit: 'кг', category: 'Добавки', minStock: 500 },
  ];
  for (const m of materials) {
    await prisma.material.upsert({ where: { code: m.code }, update: {}, create: m });
  }

  // Продукция
  const products = [
    { id: 'prod-torket', name: 'Торкрет М-300', code: 'TORKREТ300', unit: 'кг', category: 'Смеси' },
    { id: 'prod-sht',    name: 'Штукатурка цементная', code: 'SHTUK-CEM', unit: 'кг', category: 'Смеси' },
    { id: 'prod-klei',   name: 'Клей плиточный', code: 'KLEI-PL', unit: 'кг', category: 'Клеи' },
    { id: 'prod-gips',   name: 'Штукатурка гипсовая', code: 'SHTUK-GYP', unit: 'кг', category: 'Смеси' },
  ];
  for (const p of products) {
    await prisma.product.upsert({ where: { code: p.code }, update: {}, create: p });
  }

  // Партии сырья
  const now = new Date();
  const batches = [
    { materialId:'mat-cement', warehouseId:wh.id, batchNumber:'CEM-240101-01', quantity:12000, unitPrice:95, expiryDate:new Date(now.getFullYear()+1,0,1) },
    { materialId:'mat-sand',   warehouseId:wh.id, batchNumber:'SAND-240115-01', quantity:25000, unitPrice:15, expiryDate:null },
    { materialId:'mat-lime',   warehouseId:wh.id, batchNumber:'LIME-240101-01', quantity:4500, unitPrice:45, expiryDate:new Date(now.getFullYear()+1,5,1) },
    { materialId:'mat-gypsum', warehouseId:wh.id, batchNumber:'GYPS-240101-01', quantity:8000, unitPrice:78, expiryDate:new Date(now.getFullYear()+1,0,1) },
    { materialId:'mat-perlite',warehouseId:wh.id, batchNumber:'PERL-240101-01', quantity:900, unitPrice:120, expiryDate:null },
    { materialId:'mat-fiber',  warehouseId:wh.id, batchNumber:'FIBR-240101-01', quantity:350, unitPrice:850, expiryDate:new Date(now.getFullYear()+2,0,1) },
    { materialId:'mat-plasticizer', warehouseId:wh.id, batchNumber:'PLAS-240101-01', quantity:620, unitPrice:280, expiryDate:new Date(now.getFullYear()+1,6,1) },
  ];
  for (const b of batches) {
    const exists = await prisma.materialBatch.findFirst({ where: { batchNumber: b.batchNumber } });
    if (!exists) await prisma.materialBatch.create({ data: { ...b, status: 'AVAILABLE' } });
  }

  // Рецептура
  const recipe = await prisma.recipe.upsert({
    where: { id: 'rec-torket' },
    update: {},
    create: {
      id: 'rec-torket', name: 'Торкрет М-300 (стандарт)', productId: 'prod-torket', yield: 1000, yieldUnit: 'кг', version: 1,
      items: { create: [
        { materialId: 'mat-cement', quantity: 350, tolerance: 2, unit: 'кг' },
        { materialId: 'mat-sand', quantity: 600, tolerance: 3, unit: 'кг' },
        { materialId: 'mat-fiber', quantity: 1.5, tolerance: 5, unit: 'кг' },
        { materialId: 'mat-plasticizer', quantity: 5, tolerance: 3, unit: 'кг' },
      ]}
    }
  });

  // Клиенты
  const clients = [
    { id:'cli-1', name:'ТОО "КазСтройГрупп"', bin:'120840009874', category:'WHOLESALE' as any, phone:'+7 701 234-56-78', email:'info@kazstroy.kz', address:'г. Алматы, ул. Абая 15' },
    { id:'cli-2', name:'АО "НурСтрой"', bin:'050340012345', category:'DEVELOPER' as any, phone:'+7 702 345-67-89', email:'purchase@nurstroy.kz', address:'г. Астана, просп. Республики 20' },
    { id:'cli-3', name:'ИП Беков А.С.', bin:'820514300123', category:'RETAIL' as any, phone:'+7 777 456-78-90', email:'bekov@mail.ru', address:'г. Актобе, ул. Молодёжная 5' },
    { id:'cli-4', name:'ТОО "АктобеСтрой"', bin:'030840054321', category:'WHOLESALE' as any, phone:'+7 705 567-89-01', email:'aktobe-stroy@mail.ru', address:'г. Актобе, ул. Промышленная 8' },
  ];
  for (const c of clients) {
    await prisma.client.upsert({ where: { id: c.id }, update: {}, create: c });
  }

  // Сделки
  const deals = [
    { id:'deal-1', title:'Поставка торкрета 50т', clientId:'cli-1', amount:2750000, stage:'PROPOSAL' as any, probability:70, source:'Реферал' },
    { id:'deal-2', title:'Штукатурка для ЖК "Аурум"', clientId:'cli-2', amount:8500000, stage:'NEGOTIATION' as any, probability:60, source:'Сайт' },
    { id:'deal-3', title:'Клей плиточный 10т', clientId:'cli-3', amount:450000, stage:'CONTACT' as any, probability:40, source:'Реклама' },
    { id:'deal-4', title:'Годовой контракт на смеси', clientId:'cli-4', amount:15000000, stage:'PROPOSAL' as any, probability:55, source:'Реферал' },
  ];
  for (const d of deals) {
    await prisma.deal.upsert({ where: { id: d.id }, update: {}, create: d });
  }

  console.log('✅ База данных заполнена!');
  console.log('👤 admin@easymix.kz / admin123');
  console.log('👤 manager@easymix.kz / manager123');
}

main().catch(console.error).finally(() => prisma.$disconnect());

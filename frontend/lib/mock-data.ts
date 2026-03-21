// ============================================================
// EASYMIX — РЕАЛЬНЫЕ ДАННЫЕ (демо-режим без бэкенда)
// ============================================================

// ─── МАТЕРИАЛЫ (сырьё + химия + мешкотара) ──────────────────
export const mockMaterials = [
  // СЫРЬЁ
  { id: 'rm01', code: '00034', name: 'Гипс ЕВС-1 (Alinex)', category: 'Гипс', unit: 'кг', minStock: 2000, _count: { batches: 3 } },
  { id: 'rm02', code: 'RM002', name: 'Гипс (общий)', category: 'Гипс', unit: 'кг', minStock: 1000, _count: { batches: 1 } },
  { id: 'rm03', code: '00040', name: 'Мука Крошка 1.25-2.5 (Alinex)', category: 'Мука мраморная', unit: 'кг', minStock: 500, _count: { batches: 2 } },
  { id: 'rm04', code: '00041', name: 'Мука Мраморная А сорт (Узбекистан)', category: 'Мука мраморная', unit: 'кг', minStock: 1000, _count: { batches: 1 } },
  { id: 'rm05', code: '00036', name: 'Мука Мраморная М50 (Alinex)', category: 'Мука мраморная', unit: 'кг', minStock: 2000, _count: { batches: 4 } },
  { id: 'rm06', code: 'RM006', name: 'Мука мраморная текели М140', category: 'Мука мраморная', unit: 'кг', minStock: 1000, _count: { batches: 2 } },
  { id: 'rm07', code: '00050', name: 'Перлит', category: 'Перлит', unit: 'кг', minStock: 200, _count: { batches: 1 } },
  { id: 'rm08', code: '00048', name: 'Песок фракция 0.63-1.25', category: 'Песок', unit: 'кг', minStock: 5000, _count: { batches: 2 } },
  { id: 'rm09', code: '00037', name: 'Песок фракция 1.25-2.5', category: 'Песок', unit: 'кг', minStock: 5000, _count: { batches: 2 } },
  { id: 'rm10', code: '00035', name: 'Песок фракция до 0.7', category: 'Песок', unit: 'кг', minStock: 5000, _count: { batches: 2 } },
  { id: 'rm11', code: 'RM011', name: 'Песок сушеный фракция до 0.7', category: 'Песок', unit: 'кг', minStock: 10000, _count: { batches: 3 } },
  { id: 'rm12', code: '00039', name: 'Цемент Портланд ПЦ500 Белый Иранский', category: 'Цемент', unit: 'кг', minStock: 1000, _count: { batches: 2 } },
  { id: 'rm13', code: 'RM013', name: 'Цемент Белый Иранский', category: 'Цемент', unit: 'кг', minStock: 1000, _count: { batches: 1 } },
  { id: 'rm14', code: '00062', name: 'Цемент ЦЕМ I 42.5Н Premium (Агишан)', category: 'Цемент', unit: 'кг', minStock: 2000, _count: { batches: 2 } },
  // ХИМИЯ
  { id: 'ch01', code: '00055', name: 'Bermacoll E230X (Альбахим)', category: 'Химические добавки', unit: 'кг', minStock: 50, _count: { batches: 1 } },
  { id: 'ch02', code: '00042', name: 'Elotex MP2050 (АльбаХим)', category: 'Химические добавки', unit: 'кг', minStock: 100, _count: { batches: 2 } },
  { id: 'ch03', code: '00052', name: 'Астолан воздухаувлекатель LPW-1 (АльбаХим)', category: 'Химические добавки', unit: 'кг', minStock: 25, _count: { batches: 1 } },
  { id: 'ch04', code: '00051', name: 'Лимонная кислота (АльбаХим)', category: 'Химические добавки', unit: 'кг', minStock: 20, _count: { batches: 1 } },
  { id: 'ch05', code: 'CH005', name: 'Лимонная кислота моногидрат', category: 'Химические добавки', unit: 'кг', minStock: 20, _count: { batches: 1 } },
  { id: 'ch06', code: '00054', name: 'Пеногаситель De Farm 01 (АльбаХим)', category: 'Химические добавки', unit: 'кг', minStock: 25, _count: { batches: 1 } },
  { id: 'ch07', code: '00043', name: 'Эфир Крахмал Reamod SE 850 (АльбаХим)', category: 'Химические добавки', unit: 'кг', minStock: 10, _count: { batches: 1 } },
  { id: 'ch08', code: '00046', name: 'Эфиры Целлюлозы Intercell 150 UZ (Альбахим)', category: 'Химические добавки', unit: 'кг', minStock: 100, _count: { batches: 2 } },
  { id: 'ch09', code: '00053', name: 'Полипласт Гиперпластификатор PULMIX 5013', category: 'Химические добавки', unit: 'кг', minStock: 10, _count: { batches: 1 } },
  { id: 'ch10', code: '00047', name: 'Полипласт суперпластификатор СП1 Pulmix 5011', category: 'Химические добавки', unit: 'кг', minStock: 25, _count: { batches: 1 } },
  { id: 'ch11', code: '00063', name: 'Уликсит', category: 'Химические добавки', unit: 'кг', minStock: 200, _count: { batches: 1 } },
  { id: 'ch12', code: '00056', name: 'Фиброволокно (Карат Композит)', category: 'Химические добавки', unit: 'кг', minStock: 50, _count: { batches: 1 } },
  // МЕШКОТАРА
  { id: 'pk01', code: 'PKG-Adimix', name: 'Мешок Adimix 2в1', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
  { id: 'pk02', code: 'PKG-PL3', name: 'Мешок PL3 (FibroScreed)', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
  { id: 'pk03', code: 'PKG-TT1', name: 'Мешок TT1 (TileAdhesive)', category: 'Мешкотара', unit: 'шт', minStock: 1000, _count: { batches: 1 } },
  { id: 'pk04', code: 'PKG-SC1', name: 'Мешок SC1 (Skimcoat)', category: 'Мешкотара', unit: 'шт', minStock: 200, _count: { batches: 1 } },
  { id: 'pk05', code: 'PKG-PL2', name: 'Мешок PL2', category: 'Мешкотара', unit: 'шт', minStock: 200, _count: { batches: 1 } },
  { id: 'pk06', code: 'PKG-PP1', name: 'Мешок PP1 (Perlite Plaster) 30кг Формат 81', category: 'Мешкотара', unit: 'шт', minStock: 100, _count: { batches: 1 } },
  { id: 'pk07', code: 'PKG-TT2', name: 'Мешок TT2 (TileStandard)', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
  { id: 'pk08', code: 'PKG-PL1', name: 'Мешок PL1', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
  { id: 'pk09', code: 'PKG-FT2', name: 'Мешок FT2 (PolymerWhiteCoat)', category: 'Мешкотара', unit: 'шт', minStock: 200, _count: { batches: 1 } },
  { id: 'pk10', code: 'PKG-CC1', name: 'Мешок CC1', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
  { id: 'pk11', code: 'PKG-2in1', name: 'Мешок 2in1 (Putty+Plaster)', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
  { id: 'pk12', code: 'PKG-DP1', name: 'Мешок DP1 (DecoPlaster)', category: 'Мешкотара', unit: 'шт', minStock: 200, _count: { batches: 1 } },
  { id: 'pk13', code: 'PKG-3in1', name: 'Мешок 3in1 (All Purpose) 30кг полипропилен', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
  { id: 'pk14', code: 'PKG-BC1', name: 'Мешок BC1 (Basecoat)', category: 'Мешкотара', unit: 'шт', minStock: 500, _count: { batches: 1 } },
];

// ─── ОСТАТКИ НА СКЛАДЕ (пусто — инвентаризация ещё не проведена) ──
export const mockStock: any[] = [];

// ─── СКЛАДЫ ──────────────────────────────────────────────────
export const mockWarehouses = [
  { id: 'wh01', name: 'Основной склад сырья' },
  { id: 'wh02', name: 'Склад химических добавок' },
  { id: 'wh03', name: 'Склад готовой продукции' },
];

// ─── ПРОДУКТЫ (готовая продукция) ────────────────────────────
export const mockProducts = [
  { id: 'fp01', name: 'TT4 (Tile2tile)', sku: 'TT4', unit: 'шт', description: '25 кг, плиточный клей, себестоимость 554.38 ₸/шт с НДС, цена 1000 ₸' },
  { id: 'fp02', name: 'TT2 (TileStandard)', sku: 'TT2', unit: 'шт', description: '25 кг, стандартный плиточный клей, себестоимость 705.3 ₸/шт с НДС, цена 1200 ₸' },
  { id: 'fp03', name: 'TT1 (TileAdhesive)', sku: 'TT1', unit: 'шт', description: '25 кг, плиточный клей усиленный, себестоимость 982.675 ₸/шт с НДС, цена 1400 ₸' },
  { id: 'fp04', name: 'FT2 (PolymerWhiteCoat)', sku: 'FT2', unit: 'шт', description: '25 кг, полимерная белая шпаклёвка, себестоимость 1662.3 ₸/шт с НДС, цена 2500 ₸' },
  { id: 'fp05', name: '3in1 (All Purpose)', sku: '3in1', unit: 'шт', description: '30 кг, универсальная смесь, себестоимость 694.45 ₸/шт с НДС, цена 1200 ₸' },
  { id: 'fp06', name: 'BC1 (Basecoat)', sku: 'BC1', unit: 'шт', description: '30 кг, базовое покрытие, себестоимость 1131.4375 ₸/шт с НДС, цена 1700 ₸' },
  { id: 'fp07', name: 'PL3 (FibroScreed)', sku: 'PL3', unit: 'шт', description: '25 кг, фибростяжка, себестоимость 720.8625 ₸/шт с НДС, цена 1300 ₸' },
  { id: 'fp08', name: 'PP1 (Perlite Plaster)', sku: 'PP1', unit: 'шт', description: '30 кг, перлитовая штукатурка' },
  { id: 'fp09', name: 'DP1 (DecoPlaster)', sku: 'DP1', unit: 'шт', description: '25 кг, декоративная штукатурка' },
  { id: 'fp10', name: 'FT1 (Final Touch)', sku: 'FT1', unit: 'шт', description: '25 кг, финишная шпаклёвка' },
  { id: 'fp11', name: 'SC1 (Skimcoat)', sku: 'SC1', unit: 'шт', description: '25 кг, гипсовая шпаклёвка' },
  { id: 'fp12', name: '2in1 (Putty+Plaster)', sku: '2in1', unit: 'шт', description: '25 кг, шпаклёвка+штукатурка' },
];

// ─── РЕЦЕПТУРЫ ───────────────────────────────────────────────
export const mockRecipes = [
  {
    id: 'rec01', name: 'TT2 (TileStandard) — 25 кг', productId: 'fp02', isActive: true, outputQty: 25,
    product: { id: 'fp02', name: 'TT2 (TileStandard)', sku: 'TT2', unit: 'шт' },
    components: [
      { id: 'rc001', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 17.45, unit: 'кг' },
      { id: 'rc002', material: { id: 'rm14', name: 'Цемент ЦЕМ I 42.5Н Premium (Агишан)', unit: 'кг' }, qty: 7, unit: 'кг' },
      { id: 'rc003', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 0.5, unit: 'кг' },
      { id: 'rc004', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.05, unit: 'кг' },
      { id: 'rc005', material: { id: 'pk07', name: 'Мешок TT2 (TileStandard)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec02', name: 'TT1 (TileAdhesive) — 25 кг', productId: 'fp03', isActive: true, outputQty: 25,
    product: { id: 'fp03', name: 'TT1 (TileAdhesive)', sku: 'TT1', unit: 'шт' },
    components: [
      { id: 'rc010', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 16.325, unit: 'кг' },
      { id: 'rc011', material: { id: 'rm14', name: 'Цемент ЦЕМ I 42.5Н Premium (Агишан)', unit: 'кг' }, qty: 8, unit: 'кг' },
      { id: 'rc012', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 0.5, unit: 'кг' },
      { id: 'rc013', material: { id: 'ch02', name: 'Elotex MP2050 (АльбаХим)', unit: 'кг' }, qty: 0.1, unit: 'кг' },
      { id: 'rc014', material: { id: 'ch07', name: 'Эфир Крахмал Reamod SE 850', unit: 'кг' }, qty: 0.0125, unit: 'кг' },
      { id: 'rc015', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.0625, unit: 'кг' },
      { id: 'rc016', material: { id: 'pk03', name: 'Мешок TT1 (TileAdhesive)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec03', name: 'TT4 (Tile2tile) — 25 кг', productId: 'fp01', isActive: true, outputQty: 25,
    product: { id: 'fp01', name: 'TT4 (Tile2tile)', sku: 'TT4', unit: 'шт' },
    components: [
      { id: 'rc020', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 18.22, unit: 'кг' },
      { id: 'rc021', material: { id: 'rm14', name: 'Цемент ЦЕМ I 42.5Н Premium (Агишан)', unit: 'кг' }, qty: 5.5, unit: 'кг' },
      { id: 'rc022', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 1.25, unit: 'кг' },
      { id: 'rc023', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.03, unit: 'кг' },
      { id: 'rc024', material: { id: 'pk02', name: 'Мешок PL3 (FibroScreed)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec04', name: '3in1 (All Purpose) — 30 кг', productId: 'fp05', isActive: true, outputQty: 30,
    product: { id: 'fp05', name: '3in1 (All Purpose)', sku: '3in1', unit: 'шт' },
    components: [
      { id: 'rc030', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 18.51, unit: 'кг' },
      { id: 'rc031', material: { id: 'rm14', name: 'Цемент ЦЕМ I 42.5Н Premium (Агишан)', unit: 'кг' }, qty: 6.9, unit: 'кг' },
      { id: 'rc032', material: { id: 'rm08', name: 'Песок фракция 0.63-1.25', unit: 'кг' }, qty: 3, unit: 'кг' },
      { id: 'rc033', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 1.5, unit: 'кг' },
      { id: 'rc034', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.03, unit: 'кг' },
      { id: 'rc035', material: { id: 'ch10', name: 'СП1 Pulmix 5011', unit: 'кг' }, qty: 0.06, unit: 'кг' },
      { id: 'rc036', material: { id: 'pk13', name: 'Мешок 3in1 полипропилен', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec05', name: 'PP1 (Perlite Plaster) — 30 кг', productId: 'fp08', isActive: true, outputQty: 30,
    product: { id: 'fp08', name: 'PP1 (Perlite Plaster)', sku: 'PP1', unit: 'шт' },
    components: [
      { id: 'rc040', material: { id: 'rm01', name: 'Гипс ЕВС-1 (Alinex)', unit: 'кг' }, qty: 12, unit: 'кг' },
      { id: 'rc041', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 6, unit: 'кг' },
      { id: 'rc042', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 11.6055, unit: 'кг' },
      { id: 'rc043', material: { id: 'ch07', name: 'Эфир Крахмал Reamod SE 850', unit: 'кг' }, qty: 0.015, unit: 'кг' },
      { id: 'rc044', material: { id: 'rm07', name: 'Перлит', unit: 'кг' }, qty: 0.3, unit: 'кг' },
      { id: 'rc045', material: { id: 'ch04', name: 'Лимонная кислота (АльбаХим)', unit: 'кг' }, qty: 0.036, unit: 'кг' },
      { id: 'rc046', material: { id: 'ch03', name: 'Астолан воздухаувлекатель LPW-1', unit: 'кг' }, qty: 0.0045, unit: 'кг' },
      { id: 'rc047', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.039, unit: 'кг' },
      { id: 'rc048', material: { id: 'pk06', name: 'Мешок PP1 (Perlite Plaster) Формат 81', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec06', name: 'BC1 (Basecoat) — 30 кг', productId: 'fp06', isActive: true, outputQty: 30,
    product: { id: 'fp06', name: 'BC1 (Basecoat)', sku: 'BC1', unit: 'шт' },
    components: [
      { id: 'rc050', material: { id: 'rm01', name: 'Гипс ЕВС-1 (Alinex)', unit: 'кг' }, qty: 11.4, unit: 'кг' },
      { id: 'rc051', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 8.1, unit: 'кг' },
      { id: 'rc052', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 10.3575, unit: 'кг' },
      { id: 'rc053', material: { id: 'ch07', name: 'Эфир Крахмал Reamod SE 850', unit: 'кг' }, qty: 0.018, unit: 'кг' },
      { id: 'rc054', material: { id: 'ch03', name: 'Астолан воздухаувлекатель LPW-1', unit: 'кг' }, qty: 0.0045, unit: 'кг' },
      { id: 'rc055', material: { id: 'ch04', name: 'Лимонная кислота (АльбаХим)', unit: 'кг' }, qty: 0.06, unit: 'кг' },
      { id: 'rc056', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.06, unit: 'кг' },
      { id: 'rc057', material: { id: 'pk14', name: 'Мешок BC1 (Basecoat)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec07', name: 'DP1 (DecoPlaster) — 25 кг', productId: 'fp09', isActive: true, outputQty: 25,
    product: { id: 'fp09', name: 'DP1 (DecoPlaster)', sku: 'DP1', unit: 'шт' },
    components: [
      { id: 'rc060', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 12, unit: 'кг' },
      { id: 'rc061', material: { id: 'rm12', name: 'Цемент Портланд ПЦ500 Белый Иранский', unit: 'кг' }, qty: 4.25, unit: 'кг' },
      { id: 'rc062', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 7.6125, unit: 'кг' },
      { id: 'rc063', material: { id: 'rm03', name: 'Мука Крошка 1.25-2.5 (Alinex)', unit: 'кг' }, qty: 1, unit: 'кг' },
      { id: 'rc064', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.05, unit: 'кг' },
      { id: 'rc065', material: { id: 'ch02', name: 'Elotex MP2050 (АльбаХим)', unit: 'кг' }, qty: 0.075, unit: 'кг' },
      { id: 'rc066', material: { id: 'ch07', name: 'Эфир Крахмал Reamod SE 850', unit: 'кг' }, qty: 0.0125, unit: 'кг' },
      { id: 'rc067', material: { id: 'pk12', name: 'Мешок DP1 (DecoPlaster)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec08', name: 'FT2 (PolymerWhiteCoat) — 25 кг', productId: 'fp04', isActive: true, outputQty: 25,
    product: { id: 'fp04', name: 'FT2 (PolymerWhiteCoat)', sku: 'FT2', unit: 'шт' },
    components: [
      { id: 'rc070', material: { id: 'rm04', name: 'Мука Мраморная А сорт (Узбекистан)', unit: 'кг' }, qty: 24.645, unit: 'кг' },
      { id: 'rc071', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.055, unit: 'кг' },
      { id: 'rc072', material: { id: 'ch02', name: 'Elotex MP2050 (АльбаХим)', unit: 'кг' }, qty: 0.3, unit: 'кг' },
      { id: 'rc073', material: { id: 'pk09', name: 'Мешок FT2 (PolymerWhiteCoat)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec09', name: 'FT1 (Final Touch) — 25 кг', productId: 'fp10', isActive: true, outputQty: 25,
    product: { id: 'fp10', name: 'FT1 (Final Touch)', sku: 'FT1', unit: 'шт' },
    components: [
      { id: 'rc080', material: { id: 'rm13', name: 'Цемент Белый Иранский', unit: 'кг' }, qty: 3.75, unit: 'кг' },
      { id: 'rc081', material: { id: 'rm06', name: 'Мука мраморная текели М140', unit: 'кг' }, qty: 21.0375, unit: 'кг' },
      { id: 'rc082', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.05, unit: 'кг' },
      { id: 'rc083', material: { id: 'ch02', name: 'Elotex MP2050 (АльбаХим)', unit: 'кг' }, qty: 0.125, unit: 'кг' },
      { id: 'rc084', material: { id: 'ch07', name: 'Эфир Крахмал Reamod SE 850', unit: 'кг' }, qty: 0.0125, unit: 'кг' },
      { id: 'rc085', material: { id: 'pk09', name: 'Мешок FT2 (PolymerWhiteCoat)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec10', name: 'SC1 (Skimcoat) — 25 кг', productId: 'fp11', isActive: true, outputQty: 25,
    product: { id: 'fp11', name: 'SC1 (Skimcoat)', sku: 'SC1', unit: 'шт' },
    components: [
      { id: 'rc090', material: { id: 'rm01', name: 'Гипс ЕВС-1 (Alinex)', unit: 'кг' }, qty: 8.75, unit: 'кг' },
      { id: 'rc091', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 16.055, unit: 'кг' },
      { id: 'rc092', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.055, unit: 'кг' },
      { id: 'rc093', material: { id: 'ch04', name: 'Лимонная кислота (АльбаХим)', unit: 'кг' }, qty: 0.03, unit: 'кг' },
      { id: 'rc094', material: { id: 'ch02', name: 'Elotex MP2050 (АльбаХим)', unit: 'кг' }, qty: 0.1, unit: 'кг' },
      { id: 'rc095', material: { id: 'ch07', name: 'Эфир Крахмал Reamod SE 850', unit: 'кг' }, qty: 0.01, unit: 'кг' },
      { id: 'rc096', material: { id: 'pk04', name: 'Мешок SC1 (Skimcoat)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec11', name: '2in1 (Putty+Plaster) — 25 кг', productId: 'fp12', isActive: true, outputQty: 25,
    product: { id: 'fp12', name: '2in1 (Putty+Plaster)', sku: '2in1', unit: 'шт' },
    components: [
      { id: 'rc100', material: { id: 'rm01', name: 'Гипс ЕВС-1 (Alinex)', unit: 'кг' }, qty: 5.5, unit: 'кг' },
      { id: 'rc101', material: { id: 'rm05', name: 'Мука Мраморная М50 (Alinex)', unit: 'кг' }, qty: 19.3425, unit: 'кг' },
      { id: 'rc102', material: { id: 'ch08', name: 'Эфиры Целлюлозы Intercell 150 UZ', unit: 'кг' }, qty: 0.0425, unit: 'кг' },
      { id: 'rc103', material: { id: 'ch04', name: 'Лимонная кислота (АльбаХим)', unit: 'кг' }, qty: 0.0325, unit: 'кг' },
      { id: 'rc104', material: { id: 'ch07', name: 'Эфир Крахмал Reamod SE 850', unit: 'кг' }, qty: 0.0075, unit: 'кг' },
      { id: 'rc105', material: { id: 'ch02', name: 'Elotex MP2050 (АльбаХим)', unit: 'кг' }, qty: 0.075, unit: 'кг' },
      { id: 'rc106', material: { id: 'pk11', name: 'Мешок 2in1 (Putty+Plaster)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
  {
    id: 'rec12', name: 'PL3 (FibroScreed) — 25 кг', productId: 'fp07', isActive: true, outputQty: 25,
    product: { id: 'fp07', name: 'PL3 (FibroScreed)', sku: 'PL3', unit: 'шт' },
    components: [
      { id: 'rc110', material: { id: 'rm11', name: 'Песок сушеный фракция до 0.7', unit: 'кг' }, qty: 10.4225, unit: 'кг' },
      { id: 'rc111', material: { id: 'rm14', name: 'Цемент ЦЕМ I 42.5Н Premium (Агишан)', unit: 'кг' }, qty: 7, unit: 'кг' },
      { id: 'rc112', material: { id: 'rm09', name: 'Песок фракция 1.25-2.5', unit: 'кг' }, qty: 7.5, unit: 'кг' },
      { id: 'rc113', material: { id: 'ch01', name: 'Bermacoll E230X (Альбахим)', unit: 'кг' }, qty: 0.015, unit: 'кг' },
      { id: 'rc114', material: { id: 'ch10', name: 'СП1 Pulmix 5011', unit: 'кг' }, qty: 0.05, unit: 'кг' },
      { id: 'rc115', material: { id: 'ch12', name: 'Фиброволокно (Карат Композит)', unit: 'кг' }, qty: 0.0125, unit: 'кг' },
      { id: 'rc116', material: { id: 'pk02', name: 'Мешок PL3 (FibroScreed)', unit: 'шт' }, qty: 1, unit: 'шт' },
    ],
  },
];

// ─── CRM КЛИЕНТЫ (пусто) ─────────────────────────────────────
export const mockClients: any[] = [];

// ─── CRM СДЕЛКИ (пусто) ──────────────────────────────────────
export const mockDealsKanban: Record<string, any[]> = {
  NEW: [], NEGOTIATION: [], PROPOSAL: [], WON: [], LOST: [],
};

// ─── ЗАКАЗЫ (пусто) ──────────────────────────────────────────
export const mockOrders: any[] = [];

// ─── ПРОИЗВОДСТВЕННЫЕ ЗАКАЗЫ (пусто) ─────────────────────────
export const mockProductionOrders: any[] = [];

// ─── ДАШБОРД СТАТИСТИКА ───────────────────────────────────────
export const mockDashboard = {
  stats: {
    totalClients: 0,
    activeDeals: 0,
    pendingOrders: 0,
    productionInProgress: 0,
    lowStockMaterials: 0,
  },
  recentOrders: [],
};

// ─── ДВИЖЕНИЯ СКЛАДА (пусто) ─────────────────────────────────
export const mockMovements: any[] = [];

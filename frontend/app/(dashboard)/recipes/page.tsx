'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { recipesApi, warehouseApi } from '@/lib/api';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Select, SelectItem } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { Plus, Trash2, CheckCircle, Copy, ChevronDown, ChevronRight, Package } from 'lucide-react';

// ─── Schemas ────────────────────────────────────────────────────
const productSchema = z.object({
  name: z.string().min(2, 'Минимум 2 символа'),
  unit: z.string().min(1, 'Укажите единицу'),
  sku: z.string().optional(),
  description: z.string().optional(),
});

const recipeSchema = z.object({
  name: z.string().min(2, 'Укажите название рецептуры'),
  productId: z.string().min(1, 'Выберите продукт'),
  outputQty: z.coerce.number().positive('Выход должен быть > 0'),
  components: z.array(z.object({
    materialId: z.string().min(1, 'Выберите материал'),
    qty: z.coerce.number().positive('Кол-во > 0'),
    unit: z.string().min(1, 'Укажите ед. изм.'),
  })).min(1, 'Добавьте хотя бы один компонент'),
});

type ProductForm = z.infer<typeof productSchema>;
type RecipeForm = z.infer<typeof recipeSchema>;

const UNITS = ['кг', 'г', 'л', 'мл', 'шт', 'м', 'м²', 'м³'];

// ─── Component ──────────────────────────────────────────────────
export default function RecipesPage() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [productOpen, setProductOpen] = useState(false);
  const [recipeOpen, setRecipeOpen] = useState(false);
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
  const [preselectedProduct, setPreselectedProduct] = useState('');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => recipesApi.getProducts().then((r) => r.data),
  });

  const { data: recipes = [] } = useQuery({
    queryKey: ['all-recipes'],
    queryFn: () => recipesApi.getRecipes().then((r) => r.data),
  });

  const { data: materials = [] } = useQuery({
    queryKey: ['materials'],
    queryFn: () => warehouseApi.getMaterials().then((r) => r.data),
  });

  const productForm = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues: { unit: 'кг' } });
  const recipeForm = useForm<RecipeForm>({
    resolver: zodResolver(recipeSchema),
    defaultValues: { productId: '', outputQty: 1000, components: [{ materialId: '', qty: 0, unit: 'кг' }] },
  });
  const { fields, append, remove } = useFieldArray({ control: recipeForm.control, name: 'components' });

  const createProductMut = useMutation({
    mutationFn: (data: ProductForm) => recipesApi.createProduct(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      toast({ type: 'success', title: 'Продукт создан' });
      setProductOpen(false);
      productForm.reset({ unit: 'кг' });
    },
    onError: () => toast({ type: 'error', title: 'Ошибка создания продукта' }),
  });

  const createRecipeMut = useMutation({
    mutationFn: (data: RecipeForm) => recipesApi.createRecipe(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['all-recipes'] });
      toast({ type: 'success', title: 'Рецептура создана' });
      setRecipeOpen(false);
      recipeForm.reset({ productId: '', outputQty: 1000, components: [{ materialId: '', qty: 0, unit: 'кг' }] });
      setPreselectedProduct('');
    },
    onError: () => toast({ type: 'error', title: 'Ошибка создания рецептуры' }),
  });

  const activateMut = useMutation({
    mutationFn: (id: string) => recipesApi.activateRecipe(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['all-recipes'] });
      toast({ type: 'success', title: 'Рецептура активирована' });
    },
    onError: () => toast({ type: 'error', title: 'Ошибка активации рецептуры' }),
  });

  const copyMut = useMutation({
    mutationFn: (id: string) => recipesApi.copyRecipe(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['all-recipes'] });
      toast({ type: 'success', title: 'Новая версия рецептуры создана' });
    },
    onError: () => toast({ type: 'error', title: 'Ошибка копирования рецептуры' }),
  });

  const getProductRecipes = (productId: string) =>
    recipes.filter((r: any) => r.productId === productId);

  const openCreateRecipeFor = (productId: string) => {
    setPreselectedProduct(productId);
    recipeForm.setValue('productId', productId);
    setRecipeOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Рецептуры</h1>
          <p className="text-sm text-gray-500 mt-1">Управление продуктами и рецептурами производства</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setRecipeOpen(true)}>
            <Plus size={15} className="mr-1" /> Новая рецептура
          </Button>
          <Button onClick={() => setProductOpen(true)}>
            <Plus size={15} className="mr-1" /> Новый продукт
          </Button>
        </div>
      </div>

      {/* Products List */}
      {isLoading ? (
        <div className="text-center py-16 text-gray-400">Загрузка...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Package size={40} className="mx-auto mb-3 opacity-30" />
          <p>Продуктов нет</p>
          <Button variant="outline" className="mt-3" onClick={() => setProductOpen(true)}>
            Создать первый продукт
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product: any) => {
            const productRecipes = getProductRecipes(product.id);
            const isExpanded = expandedProduct === product.id;
            const activeRecipe = productRecipes.find((r: any) => r.isActive);

            return (
              <div key={product.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div
                  className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50"
                  onClick={() => setExpandedProduct(isExpanded ? null : product.id)}
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronRight size={18} className="text-gray-400" />}
                    <div>
                      <h3 className="font-semibold text-gray-900">{product.name}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Ед: {product.unit}
                        {product.sku && ` · Артикул: ${product.sku}`}
                        {activeRecipe && <span className="ml-2 text-green-600">✓ Активная рецептура v{activeRecipe.version}</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{productRecipes.length} рецептур</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => { e.stopPropagation(); openCreateRecipeFor(product.id); }}
                    >
                      <Plus size={13} className="mr-1" /> Рецептура
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 px-5 py-4">
                    {productRecipes.length === 0 ? (
                      <div className="text-center py-6 text-gray-400 text-sm">
                        Рецептур нет.{' '}
                        <button
                          onClick={() => openCreateRecipeFor(product.id)}
                          className="text-blue-600 hover:underline"
                        >
                          Создать первую
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {productRecipes.map((recipe: any) => (
                          <div key={recipe.id} className={`rounded-lg border p-4 ${recipe.isActive ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'}`}>
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-gray-900">{recipe.name}</span>
                                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">v{recipe.version}</span>
                                  {recipe.isActive && (
                                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                                      <CheckCircle size={11} /> Активная
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">Выход: {recipe.outputQty} {product.unit}</p>
                              </div>
                              <div className="flex gap-2">
                                {!recipe.isActive && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={activateMut.isPending}
                                    onClick={() => activateMut.mutate(recipe.id)}
                                    className="text-green-600 border-green-200 hover:bg-green-50"
                                  >
                                    <CheckCircle size={13} className="mr-1" /> Активировать
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={copyMut.isPending}
                                  onClick={() => copyMut.mutate(recipe.id)}
                                >
                                  <Copy size={13} className="mr-1" /> Копировать
                                </Button>
                              </div>
                            </div>

                            {recipe.components?.length > 0 && (
                              <div className="mt-3">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="text-gray-400 uppercase">
                                      <th className="text-left py-1">Материал</th>
                                      <th className="text-right py-1">Количество</th>
                                      <th className="text-right py-1">% от выхода</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-100">
                                    {recipe.components.map((comp: any) => (
                                      <tr key={comp.id}>
                                        <td className="py-1.5 text-gray-700">{comp.material?.name}</td>
                                        <td className="py-1.5 text-right text-gray-600">{comp.qty} {comp.unit}</td>
                                        <td className="py-1.5 text-right text-gray-400">
                                          {recipe.outputQty > 0 ? ((comp.qty / recipe.outputQty) * 100).toFixed(1) : 0}%
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Product Modal */}
      <Modal open={productOpen} onClose={() => { setProductOpen(false); productForm.reset({ unit: 'кг' }); }} title="Новый продукт" size="sm">
        <form onSubmit={productForm.handleSubmit((d) => createProductMut.mutate(d))} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Название *</label>
            <input {...productForm.register('name')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Штукатурка М-150" />
            {productForm.formState.errors.name && <p className="text-red-500 text-xs mt-1">{productForm.formState.errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Единица измерения *</label>
              <Select value={productForm.watch('unit')} onValueChange={(v) => productForm.setValue('unit', v)} placeholder="ед.">
                {UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Артикул (SKU)</label>
              <input {...productForm.register('sku')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="SHT-150" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
            <textarea {...productForm.register('description')} rows={2} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Дополнительное описание..." />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => { setProductOpen(false); productForm.reset({ unit: 'кг' }); }}>Отмена</Button>
            <Button type="submit" disabled={createProductMut.isPending}>{createProductMut.isPending ? 'Создание...' : 'Создать продукт'}</Button>
          </div>
        </form>
      </Modal>

      {/* Create Recipe Modal */}
      <Modal open={recipeOpen} onClose={() => { setRecipeOpen(false); recipeForm.reset({ productId: '', outputQty: 1000, components: [{ materialId: '', qty: 0, unit: 'кг' }] }); setPreselectedProduct(''); }} title="Новая рецептура" size="lg">
        <form onSubmit={recipeForm.handleSubmit((d) => createRecipeMut.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Продукт *</label>
              <Select
                value={recipeForm.watch('productId')}
                onValueChange={(v) => recipeForm.setValue('productId', v)}
                placeholder="Выберите продукт"
              >
                {products.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </Select>
              {recipeForm.formState.errors.productId && <p className="text-red-500 text-xs mt-1">{recipeForm.formState.errors.productId.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Название рецептуры *</label>
              <input {...recipeForm.register('name')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Базовая рецептура" />
              {recipeForm.formState.errors.name && <p className="text-red-500 text-xs mt-1">{recipeForm.formState.errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Выход (кг) *</label>
              <input type="number" step="0.001" {...recipeForm.register('outputQty')} className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {recipeForm.formState.errors.outputQty && <p className="text-red-500 text-xs mt-1">{recipeForm.formState.errors.outputQty.message}</p>}
            </div>
          </div>

          {/* Components */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Компоненты *</label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => append({ materialId: '', qty: 0, unit: 'кг' })}
              >
                <Plus size={13} className="mr-1" /> Добавить
              </Button>
            </div>
            {recipeForm.formState.errors.components && typeof recipeForm.formState.errors.components === 'object' && !Array.isArray(recipeForm.formState.errors.components) && (
              <p className="text-red-500 text-xs mb-2">{(recipeForm.formState.errors.components as any).message}</p>
            )}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <Select
                      value={recipeForm.watch(`components.${index}.materialId`)}
                      onValueChange={(v) => recipeForm.setValue(`components.${index}.materialId`, v)}
                      placeholder="Материал"
                    >
                      {materials.map((m: any) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                    </Select>
                  </div>
                  <div className="w-28">
                    <input
                      type="number"
                      step="0.001"
                      {...recipeForm.register(`components.${index}.qty`)}
                      className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Кол-во"
                    />
                  </div>
                  <div className="w-20">
                    <Select
                      value={recipeForm.watch(`components.${index}.unit`)}
                      onValueChange={(v) => recipeForm.setValue(`components.${index}.unit`, v)}
                      placeholder="ед."
                    >
                      {UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                    </Select>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    className="p-2 text-red-400 hover:text-red-600 disabled:opacity-30 mt-0.5"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => { setRecipeOpen(false); recipeForm.reset({ productId: '', outputQty: 1000, components: [{ materialId: '', qty: 0, unit: 'кг' }] }); setPreselectedProduct(''); }}>Отмена</Button>
            <Button type="submit" disabled={createRecipeMut.isPending}>{createRecipeMut.isPending ? 'Создание...' : 'Создать рецептуру'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

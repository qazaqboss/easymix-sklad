import {
  mockDashboard,
  mockStock,
  mockMaterials,
  mockWarehouses,
  mockMovements,
  mockProducts,
  mockRecipes,
  mockClients,
  mockDealsKanban,
  mockOrders,
  mockProductionOrders,
} from './mock-data';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

function getMockData(url: string): any {
  if (url.includes('/reports/dashboard')) return mockDashboard;
  if (url.includes('/warehouse/stock')) return mockStock;
  if (url.includes('/warehouse/materials')) return mockMaterials;
  if (url.includes('/warehouse/warehouses')) return mockWarehouses;
  if (url.includes('/warehouse/movements')) return mockMovements;
  if (url.includes('/warehouse/batches')) return [];
  if (url.includes('/recipes/products')) return mockProducts;
  if (url.includes('/recipes')) return mockRecipes;
  if (url.includes('/crm/deals/kanban')) return mockDealsKanban;
  if (url.includes('/crm/clients')) return mockClients;
  if (url.includes('/crm/deals')) return Object.values(mockDealsKanban).flat();
  if (url.includes('/crm/tasks')) return [];
  if (url.includes('/sales/orders')) return mockOrders;
  if (url.includes('/sales/shipments')) return [];
  if (url.includes('/production/orders')) return mockProductionOrders;
  if (url.includes('/production/batches')) return [];
  if (url.includes('/users')) return [];
  return null;
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

async function request(
  method: string,
  path: string,
  body?: any,
  params?: Record<string, string>
): Promise<{ data: any }> {
  let url = `${API_URL}${path}`;
  if (params) {
    const qs = new URLSearchParams(params).toString();
    if (qs) url += `?${qs}`;
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(5000),
    });

    if (res.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      throw new Error('Unauthorized');
    }

    const data = await res.json();
    return { data };
  } catch (err: any) {
    if (err.message !== 'Unauthorized') {
      const mock = getMockData(path);
      if (mock !== null) return { data: mock };
    }
    throw err;
  }
}

const get = (path: string, params?: Record<string, string>) =>
  request('GET', path, undefined, params);
const post = (path: string, body?: any) => request('POST', path, body);
const patch = (path: string, body?: any) => request('PATCH', path, body);

export const authApi = {
  login: (email: string, password: string) =>
    post('/auth/login', { email, password }),
  me: () => get('/auth/me'),
  register: (data: any) => post('/auth/register', data),
};

export const warehouseApi = {
  getMaterials: (params?: Record<string, string>) =>
    get('/warehouse/materials', params),
  getMaterial: (id: string) => get(`/warehouse/materials/${id}`),
  createMaterial: (data: any) => post('/warehouse/materials', data),
  updateMaterial: (id: string, data: any) =>
    patch(`/warehouse/materials/${id}`, data),
  getWarehouses: () => get('/warehouse/warehouses'),
  getStock: (warehouseId?: string) =>
    get('/warehouse/stock', warehouseId ? { warehouseId } : undefined),
  getBatches: (params?: Record<string, string>) =>
    get('/warehouse/batches', params),
  receipt: (data: any) => post('/warehouse/receipt', data),
  writeoff: (data: any) => post('/warehouse/writeoff', data),
  getMovements: (params?: Record<string, string>) =>
    get('/warehouse/movements', params),
};

export const recipesApi = {
  getProducts: (params?: Record<string, string>) =>
    get('/recipes/products', params),
  createProduct: (data: any) => post('/recipes/products', data),
  getRecipes: (productId?: string) =>
    get('/recipes', productId ? { productId } : undefined),
  getRecipe: (id: string) => get(`/recipes/${id}`),
  createRecipe: (data: any) => post('/recipes', data),
  activateRecipe: (id: string) => post(`/recipes/${id}/activate`),
  copyRecipe: (id: string) => post(`/recipes/${id}/copy`),
  checkAvailability: (id: string, qty: number) =>
    get(`/recipes/${id}/availability`, { qty: String(qty) }),
};

export const productionApi = {
  getOrders: (params?: Record<string, string>) =>
    get('/production/orders', params),
  getOrder: (id: string) => get(`/production/orders/${id}`),
  createOrder: (data: any) => post('/production/orders', data),
  startOrder: (id: string) => post(`/production/orders/${id}/start`),
  completeOrder: (id: string, data: any) =>
    post(`/production/orders/${id}/complete`, data),
  cancelOrder: (id: string) => post(`/production/orders/${id}/cancel`),
  getBatches: (params?: Record<string, string>) =>
    get('/production/batches', params),
};

export const crmApi = {
  getClients: (params?: Record<string, string>) =>
    get('/crm/clients', params),
  getClient: (id: string) => get(`/crm/clients/${id}`),
  createClient: (data: any) => post('/crm/clients', data),
  updateClient: (id: string, data: any) => patch(`/crm/clients/${id}`, data),
  getDeals: (params?: Record<string, string>) => get('/crm/deals', params),
  getDealsByStage: () => get('/crm/deals/kanban'),
  getDeal: (id: string) => get(`/crm/deals/${id}`),
  createDeal: (data: any) => post('/crm/deals', data),
  updateDeal: (id: string, data: any) => patch(`/crm/deals/${id}`, data),
  updateDealStage: (id: string, data: any) =>
    patch(`/crm/deals/${id}/stage`, data),
  getTasks: (params?: Record<string, string>) => get('/crm/tasks', params),
  createTask: (data: any) => post('/crm/tasks', data),
};

export const salesApi = {
  getOrders: (params?: Record<string, string>) =>
    get('/sales/orders', params),
  getOrder: (id: string) => get(`/sales/orders/${id}`),
  createOrder: (data: any) => post('/sales/orders', data),
  updateOrderStatus: (id: string, status: string) =>
    patch(`/sales/orders/${id}/status`, { status }),
  getShipments: (params?: Record<string, string>) =>
    get('/sales/shipments', params),
  createShipment: (data: any) => post('/sales/shipments', data),
};

export const reportsApi = {
  getDashboard: () => get('/reports/dashboard'),
  getStock: (warehouseId?: string) =>
    get('/reports/stock', warehouseId ? { warehouseId } : undefined),
  getProduction: (params?: Record<string, string>) =>
    get('/reports/production', params),
  getSales: (params?: Record<string, string>) =>
    get('/reports/sales', params),
  getTraceability: (batchId: string) =>
    get(`/reports/traceability/${batchId}`),
};

export const usersApi = {
  getAll: () => get('/users'),
  update: (id: string, data: any) => patch(`/users/${id}`, data),
};

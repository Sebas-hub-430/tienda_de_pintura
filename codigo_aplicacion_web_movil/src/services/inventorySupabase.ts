import type { User } from '@supabase/supabase-js';
import { getSupabaseClient } from '../supabase';
import {
  INITIAL_FINISHED_PRODUCTS,
  INITIAL_LAB_BASES,
  INITIAL_LAB_TINTS,
  INITIAL_MOVEMENTS,
} from '../data/initialInventory';
import {
  ColorSpec,
  FinishedProduct,
  IndustrialSegment,
  LabBaseMaterial,
  LabPureTint,
  MovementRecord,
  PaintCategory,
} from '../types/inventory';
import { normalizeHex } from '../utils/colorUtils';
import { MixFormulaPayload } from '../components/TintingMixerModal';
import { StockTarget } from '../components/StockMovementModal';

interface FinishedProductRow {
  id: string;
  owner_id: string;
  sku: string;
  name: string;
  brand: string;
  product_type: FinishedProduct['productType'];
  category: PaintCategory | null;
  subcategory: FinishedProduct['subcategory'] | null;
  industrial_channel: IndustrialSegment | null;
  color: ColorSpec | null;
  lot: string;
  unit: FinishedProduct['unit'];
  stock: number;
  min_stock: number;
  price: number;
  location: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface LabBaseRow {
  id: string;
  owner_id: string;
  sku: string;
  name: string;
  base_type: LabBaseMaterial['baseType'];
  category: PaintCategory;
  lot: string;
  stock_gallons: number;
  min_gallons: number;
  capacity_gallons: number;
  location: string;
  created_at: string;
  updated_at: string;
}

interface LabTintRow {
  id: string;
  owner_id: string;
  sku: string;
  name: string;
  pigment_code: string;
  color: ColorSpec;
  lot: string;
  stock_ml: number;
  min_ml: number;
  canister_capacity_ml: number;
  compatible_with: PaintCategory[];
  location: string;
  created_at: string;
  updated_at: string;
}

interface MovementRow {
  id: string;
  owner_id: string;
  track: MovementRecord['track'];
  item_id: string;
  item_name: string;
  sku: string;
  lot: string;
  action: MovementRecord['action'];
  quantity_delta: number;
  unit: string;
  actor_profile: IndustrialSegment;
  reason: string;
  created_at: string;
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function clampStr(val: string, max: number, fallback = 'N/A'): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback.slice(0, max);
  return trimmed.slice(0, max);
}

function clampNum(val: number, min: number, max: number): number {
  if (Number.isNaN(val)) return min;
  return Math.max(min, Math.min(max, val));
}

function sanitizeColorSpec(color: ColorSpec): ColorSpec {
  const hex = normalizeHex(color.hex) || '#71717A';
  return {
    name: clampStr(color.name, 100, 'Color Estándar'),
    hex,
    rgb: {
      r: Math.round(clampNum(color.rgb.r, 0, 255)),
      g: Math.round(clampNum(color.rgb.g, 0, 255)),
      b: Math.round(clampNum(color.rgb.b, 0, 255)),
    },
    pantone: clampStr(color.pantone, 60, 'PANTONE N/A'),
  };
}

function getUserDisplayName(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const fullName =
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    (typeof meta?.name === 'string' && meta.name) ||
    user.email ||
    'Operador PINTURE´S';
  return clampStr(fullName, 120);
}

function mapFinishedRow(row: FinishedProductRow): FinishedProduct {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    brand: row.brand,
    productType: row.product_type,
    category: row.category ?? undefined,
    subcategory: row.subcategory ?? undefined,
    industrialChannel: row.industrial_channel ?? undefined,
    color: row.color ?? undefined,
    lot: row.lot,
    unit: row.unit,
    stock: Number(row.stock),
    minStock: Number(row.min_stock),
    price: Number(row.price),
    location: row.location,
    notes: row.notes ?? undefined,
    updatedAt: row.updated_at,
  };
}

function mapLabBaseRow(row: LabBaseRow): LabBaseMaterial {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    baseType: row.base_type,
    category: row.category,
    lot: row.lot,
    stockGallons: Number(row.stock_gallons),
    minGallons: Number(row.min_gallons),
    capacityGallons: Number(row.capacity_gallons),
    location: row.location,
    updatedAt: row.updated_at,
  };
}

function mapLabTintRow(row: LabTintRow): LabPureTint {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    pigmentCode: row.pigment_code,
    color: row.color,
    lot: row.lot,
    stockMl: Number(row.stock_ml),
    minMl: Number(row.min_ml),
    canisterCapacityMl: Number(row.canister_capacity_ml),
    compatibleWith: Array.isArray(row.compatible_with)
      ? row.compatible_with
      : ['Arquitectónica'],
    location: row.location,
    updatedAt: row.updated_at,
  };
}

function mapMovementRow(row: MovementRow): MovementRecord {
  return {
    id: row.id,
    timestamp: row.created_at,
    track: row.track,
    itemId: row.item_id,
    itemName: row.item_name,
    sku: row.sku,
    lot: row.lot,
    action: row.action,
    quantityDelta: Number(row.quantity_delta),
    unit: row.unit,
    actorProfile: row.actor_profile,
    reason: row.reason,
  };
}

function buildFinishedRowPayload(
  uid: string,
  item: FinishedProduct,
  id?: string
) {
  const nowIso = new Date().toISOString();
  return {
    ...(id ? { id } : {}),
    owner_id: uid,
    sku: clampStr(item.sku, 40, 'SKU-001'),
    name: clampStr(item.name, 160, 'Producto'),
    brand: clampStr(item.brand, 80, 'PINTURE´S'),
    product_type: item.productType,
    category: item.category ?? null,
    subcategory: item.subcategory ? clampStr(item.subcategory, 60) : null,
    industrial_channel: item.industrialChannel ?? null,
    color: item.color ? sanitizeColorSpec(item.color) : null,
    lot: clampStr(item.lot, 60, 'LOT-2026'),
    unit: item.unit,
    stock: clampNum(item.stock, 0, 1000000),
    min_stock: clampNum(item.minStock, 0, 1000000),
    price: clampNum(item.price, 0, 1000000),
    location: clampStr(item.location, 120, 'Tienda Central'),
    notes: item.notes?.trim() ? clampStr(item.notes, 300) : null,
    updated_at: nowIso,
  };
}

function buildLabBaseRowPayload(
  uid: string,
  base: LabBaseMaterial,
  id?: string
) {
  const nowIso = new Date().toISOString();
  return {
    ...(id ? { id } : {}),
    owner_id: uid,
    sku: clampStr(base.sku, 40, 'LAB-BAS'),
    name: clampStr(base.name, 160, 'Base de Pintura'),
    base_type: base.baseType,
    category: base.category,
    lot: clampStr(base.lot, 60, 'LOT-LAB'),
    stock_gallons: clampNum(base.stockGallons, 0, 100000),
    min_gallons: clampNum(base.minGallons, 0, 100000),
    capacity_gallons: clampNum(base.capacityGallons, 1, 100000),
    location: clampStr(base.location, 120, 'Laboratorio'),
    updated_at: nowIso,
  };
}

function buildLabTintRowPayload(
  uid: string,
  tint: LabPureTint,
  id?: string
) {
  const nowIso = new Date().toISOString();
  const compatible =
    tint.compatibleWith.length > 0
      ? tint.compatibleWith.slice(0, 3)
      : (['Arquitectónica'] as LabPureTint['compatibleWith']);

  return {
    ...(id ? { id } : {}),
    owner_id: uid,
    sku: clampStr(tint.sku, 40, 'LAB-TNT'),
    name: clampStr(tint.name, 160, 'Tinte Puro'),
    pigment_code: clampStr(tint.pigmentCode, 60, 'PIG-01'),
    color: sanitizeColorSpec(tint.color),
    lot: clampStr(tint.lot, 60, 'LOT-TNT'),
    stock_ml: Math.round(clampNum(tint.stockMl, 0, 1000000)),
    min_ml: Math.round(clampNum(tint.minMl, 0, 1000000)),
    canister_capacity_ml: Math.round(
      clampNum(tint.canisterCapacityMl, 100, 1000000)
    ),
    compatible_with: compatible,
    location: clampStr(tint.location, 120, 'Dosificador'),
    updated_at: nowIso,
  };
}

/**
 * Ensures the user row exists in `public.users` via `upsert` on `uid`
 * before any dependent FK (`owner_id`) insert occurs.
 */
async function ensureUserRowExists(
  uid: string,
  displayName?: string
): Promise<void> {
  const client = getSupabaseClient();
  const nowIso = new Date().toISOString();

  const payload: {
    uid: string;
    display_name?: string;
    updated_at: string;
  } = {
    uid,
    updated_at: nowIso,
  };

  if (displayName) {
    payload.display_name = clampStr(displayName, 120);
  }

  const { error } = await client
    .from('users')
    .upsert(payload, { onConflict: 'uid' });

  if (error) {
    throw new Error(`Supabase users upsert error: ${error.message}`);
  }
}

async function seedInitialCatalogForUser(uid: string): Promise<void> {
  const client = getSupabaseClient();
  const nowIso = new Date().toISOString();
  const idMap = new Map<string, string>();

  const finishedRows = INITIAL_FINISHED_PRODUCTS.map((item) => {
    const newId = generateUuid();
    idMap.set(item.id, newId);
    return {
      ...buildFinishedRowPayload(uid, item, newId),
      created_at: nowIso,
    };
  });

  const baseRows = INITIAL_LAB_BASES.map((base) => {
    const newId = generateUuid();
    idMap.set(base.id, newId);
    return {
      ...buildLabBaseRowPayload(uid, base, newId),
      created_at: nowIso,
    };
  });

  const tintRows = INITIAL_LAB_TINTS.map((tint) => {
    const newId = generateUuid();
    idMap.set(tint.id, newId);
    return {
      ...buildLabTintRowPayload(uid, tint, newId),
      created_at: nowIso,
    };
  });

  const movementRows = INITIAL_MOVEMENTS.map((mov) => ({
    id: generateUuid(),
    owner_id: uid,
    track: mov.track,
    item_id: clampStr(idMap.get(mov.itemId) || mov.itemId, 128),
    item_name: clampStr(mov.itemName, 160),
    sku: clampStr(mov.sku, 40),
    lot: clampStr(mov.lot, 60),
    action: mov.action,
    quantity_delta: clampNum(mov.quantityDelta, -1000000, 1000000),
    unit: clampStr(mov.unit, 30),
    actor_profile: mov.actorProfile,
    reason: clampStr(mov.reason, 240),
    created_at: mov.timestamp || nowIso,
  }));

  const [fpRes, lbRes, ltRes] = await Promise.all([
    client.from('finished_products').insert(finishedRows),
    client.from('lab_bases').insert(baseRows),
    client.from('lab_tints').insert(tintRows),
  ]);

  if (fpRes.error) throw new Error(`Seed finished_products: ${fpRes.error.message}`);
  if (lbRes.error) throw new Error(`Seed lab_bases: ${lbRes.error.message}`);
  if (ltRes.error) throw new Error(`Seed lab_tints: ${ltRes.error.message}`);

  const movRes = await client.from('movements').insert(movementRows);
  if (movRes.error) throw new Error(`Seed movements: ${movRes.error.message}`);
}

export async function ensureUserWorkspaceAndSeed(user: User): Promise<void> {
  const client = getSupabaseClient();
  const displayName = getUserDisplayName(user);
  const nowIso = new Date().toISOString();

  const { data: existingUser, error: selectErr } = await client
    .from('users')
    .select('uid, seeded')
    .eq('uid', user.id)
    .maybeSingle();

  if (selectErr) {
    throw new Error(`Supabase users select error: ${selectErr.message}`);
  }

  const alreadySeeded = existingUser?.seeded === true;

  const upsertPayload: {
    uid: string;
    display_name: string;
    seeded: boolean;
    created_at?: string;
    updated_at: string;
  } = {
    uid: user.id,
    display_name: displayName,
    seeded: alreadySeeded,
    updated_at: nowIso,
  };

  if (!existingUser) {
    upsertPayload.created_at = nowIso;
  }

  // Always upsert user row before any FK-dependent inserts
  const { error: upsertErr } = await client
    .from('users')
    .upsert(upsertPayload, { onConflict: 'uid' });

  if (upsertErr) {
    throw new Error(`Supabase users upsert error: ${upsertErr.message}`);
  }

  if (alreadySeeded) {
    return;
  }

  await seedInitialCatalogForUser(user.id);

  const { error: markSeededErr } = await client
    .from('users')
    .update({
      seeded: true,
      updated_at: new Date().toISOString(),
    })
    .eq('uid', user.id);

  if (markSeededErr) {
    throw new Error(`Supabase users seed flag error: ${markSeededErr.message}`);
  }
}

export async function fetchAllInventoryForUser(uid: string): Promise<{
  finishedProducts: FinishedProduct[];
  labBases: LabBaseMaterial[];
  labTints: LabPureTint[];
  movements: MovementRecord[];
}> {
  const client = getSupabaseClient();

  const [fpRes, lbRes, ltRes, movRes] = await Promise.all([
    client
      .from('finished_products')
      .select('*')
      .eq('owner_id', uid)
      .order('sku', { ascending: true }),
    client
      .from('lab_bases')
      .select('*')
      .eq('owner_id', uid)
      .order('sku', { ascending: true }),
    client
      .from('lab_tints')
      .select('*')
      .eq('owner_id', uid)
      .order('sku', { ascending: true }),
    client
      .from('movements')
      .select('*')
      .eq('owner_id', uid)
      .order('created_at', { ascending: false }),
  ]);

  if (fpRes.error) throw new Error(`Error al leer productos: ${fpRes.error.message}`);
  if (lbRes.error) throw new Error(`Error al leer bases: ${lbRes.error.message}`);
  if (ltRes.error) throw new Error(`Error al leer tintes: ${ltRes.error.message}`);
  if (movRes.error) throw new Error(`Error al leer movimientos: ${movRes.error.message}`);

  return {
    finishedProducts: ((fpRes.data || []) as FinishedProductRow[]).map(mapFinishedRow),
    labBases: ((lbRes.data || []) as LabBaseRow[]).map(mapLabBaseRow),
    labTints: ((ltRes.data || []) as LabTintRow[]).map(mapLabTintRow),
    movements: ((movRes.data || []) as MovementRow[]).map(mapMovementRow),
  };
}

export function subscribeInventory(
  uid: string,
  handlers: {
    onFinished: (items: FinishedProduct[]) => void;
    onBases: (bases: LabBaseMaterial[]) => void;
    onTints: (tints: LabPureTint[]) => void;
    onMovements: (movements: MovementRecord[]) => void;
    onError: (err: Error) => void;
  }
): () => void {
  const client = getSupabaseClient();
  let active = true;

  const refreshAll = async () => {
    try {
      const data = await fetchAllInventoryForUser(uid);
      if (!active) return;
      handlers.onFinished(data.finishedProducts);
      handlers.onBases(data.labBases);
      handlers.onTints(data.labTints);
      handlers.onMovements(data.movements);
    } catch (err) {
      if (!active) return;
      handlers.onError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  void refreshAll();

  const channel = client
    .channel(`pintures-inventory-${uid}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'finished_products',
        filter: `owner_id=eq.${uid}`,
      },
      () => {
        void refreshAll();
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'lab_bases',
        filter: `owner_id=eq.${uid}`,
      },
      () => {
        void refreshAll();
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'lab_tints',
        filter: `owner_id=eq.${uid}`,
      },
      () => {
        void refreshAll();
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'movements',
        filter: `owner_id=eq.${uid}`,
      },
      () => {
        void refreshAll();
      }
    )
    .subscribe();

  return () => {
    active = false;
    void client.removeChannel(channel);
  };
}

export async function saveFinishedProductToDb(
  uid: string,
  item: FinishedProduct,
  isEdit: boolean
): Promise<void> {
  const client = getSupabaseClient();
  await ensureUserRowExists(uid);

  if (isEdit) {
    const payload = buildFinishedRowPayload(uid, item);
    const { owner_id: _ignored, ...editable } = payload;
    const { error } = await client
      .from('finished_products')
      .update(editable)
      .eq('id', item.id)
      .eq('owner_id', uid);
    if (error) throw new Error(`Error al actualizar producto: ${error.message}`);
  } else {
    const newId = generateUuid();
    const payload = buildFinishedRowPayload(uid, item, newId);
    const { error } = await client.from('finished_products').insert({
      ...payload,
      created_at: new Date().toISOString(),
    });
    if (error) throw new Error(`Error al crear producto: ${error.message}`);
  }
}

export async function saveLabBaseToDb(
  uid: string,
  base: LabBaseMaterial,
  isEdit: boolean
): Promise<void> {
  const client = getSupabaseClient();
  await ensureUserRowExists(uid);

  if (isEdit) {
    const payload = buildLabBaseRowPayload(uid, base);
    const { owner_id: _ignored, ...editable } = payload;
    const { error } = await client
      .from('lab_bases')
      .update(editable)
      .eq('id', base.id)
      .eq('owner_id', uid);
    if (error) throw new Error(`Error al actualizar base: ${error.message}`);
  } else {
    const newId = generateUuid();
    const payload = buildLabBaseRowPayload(uid, base, newId);
    const { error } = await client.from('lab_bases').insert({
      ...payload,
      created_at: new Date().toISOString(),
    });
    if (error) throw new Error(`Error al crear base: ${error.message}`);
  }
}

export async function saveLabTintToDb(
  uid: string,
  tint: LabPureTint,
  isEdit: boolean
): Promise<void> {
  const client = getSupabaseClient();
  await ensureUserRowExists(uid);

  if (isEdit) {
    const payload = buildLabTintRowPayload(uid, tint);
    const { owner_id: _ignored, ...editable } = payload;
    const { error } = await client
      .from('lab_tints')
      .update(editable)
      .eq('id', tint.id)
      .eq('owner_id', uid);
    if (error) throw new Error(`Error al actualizar tinte: ${error.message}`);
  } else {
    const newId = generateUuid();
    const payload = buildLabTintRowPayload(uid, tint, newId);
    const { error } = await client.from('lab_tints').insert({
      ...payload,
      created_at: new Date().toISOString(),
    });
    if (error) throw new Error(`Error al crear tinte: ${error.message}`);
  }
}

export async function adjustStockAndLogToDb(
  uid: string,
  payload: {
    target: StockTarget;
    action: 'Entrada' | 'Salida' | 'Ajuste';
    amount: number;
    actorProfile: IndustrialSegment;
    reason: string;
  }
): Promise<void> {
  const client = getSupabaseClient();
  await ensureUserRowExists(uid);

  const { target, action, amount, actorProfile, reason } = payload;
  const nowIso = new Date().toISOString();

  const nextStock =
    action === 'Entrada'
      ? target.currentStock + amount
      : action === 'Salida'
        ? Math.max(0, target.currentStock - amount)
        : amount;

  const delta =
    action === 'Entrada'
      ? amount
      : action === 'Salida'
        ? -amount
        : Number((amount - target.currentStock).toFixed(2));

  if (target.kind === 'finished') {
    const { error } = await client
      .from('finished_products')
      .update({
        stock: clampNum(nextStock, 0, 1000000),
        updated_at: nowIso,
      })
      .eq('id', target.id)
      .eq('owner_id', uid);
    if (error) throw new Error(`Error al ajustar stock: ${error.message}`);
  } else if (target.kind === 'base') {
    const { error } = await client
      .from('lab_bases')
      .update({
        stock_gallons: clampNum(Number(nextStock.toFixed(2)), 0, 100000),
        updated_at: nowIso,
      })
      .eq('id', target.id)
      .eq('owner_id', uid);
    if (error) throw new Error(`Error al ajustar base: ${error.message}`);
  } else {
    const { error } = await client
      .from('lab_tints')
      .update({
        stock_ml: Math.round(clampNum(nextStock, 0, 1000000)),
        updated_at: nowIso,
      })
      .eq('id', target.id)
      .eq('owner_id', uid);
    if (error) throw new Error(`Error al ajustar tinte: ${error.message}`);
  }

  // `movements`: select and insert only (immutable)
  const { error: movErr } = await client.from('movements').insert({
    id: generateUuid(),
    owner_id: uid,
    track: target.track,
    item_id: clampStr(target.id, 128),
    item_name: clampStr(target.name, 160),
    sku: clampStr(target.sku, 40),
    lot: clampStr(target.lot, 60),
    action,
    quantity_delta: clampNum(delta, -1000000, 1000000),
    unit: clampStr(target.unit, 30),
    actor_profile: actorProfile,
    reason: clampStr(reason, 240),
    created_at: nowIso,
  });

  if (movErr) throw new Error(`Error al registrar movimiento: ${movErr.message}`);
}

export async function executeLabMixInDb(
  uid: string,
  payload: MixFormulaPayload,
  labBases: LabBaseMaterial[],
  labTints: LabPureTint[]
): Promise<void> {
  const client = getSupabaseClient();
  await ensureUserRowExists(uid);

  const nowIso = new Date().toISOString();
  const movementInserts: Array<Omit<MovementRow, 'created_at'> & { created_at: string }> = [];
  const baseObj = labBases.find((b) => b.id === payload.baseId);

  if (baseObj) {
    const nextGallons = Number(
      Math.max(0, baseObj.stockGallons - payload.gallons).toFixed(2)
    );
    const { error: baseErr } = await client
      .from('lab_bases')
      .update({
        stock_gallons: clampNum(nextGallons, 0, 100000),
        updated_at: nowIso,
      })
      .eq('id', baseObj.id)
      .eq('owner_id', uid);

    if (baseErr) throw new Error(`Error al descontar base: ${baseErr.message}`);

    movementInserts.push({
      id: generateUuid(),
      owner_id: uid,
      track: 'laboratorio',
      item_id: baseObj.id,
      item_name: clampStr(baseObj.name, 160),
      sku: clampStr(baseObj.sku, 40),
      lot: clampStr(baseObj.lot, 60),
      action: 'Preparación Lab',
      quantity_delta: -clampNum(payload.gallons, 0, 100000),
      unit: 'galones',
      actor_profile: payload.industrialChannel,
      reason: clampStr(
        `Fórmula ${payload.color.name} (${payload.color.hex} · ${payload.lot})`,
        240
      ),
      created_at: nowIso,
    });
  }

  for (const line of payload.tints) {
    const tintObj = labTints.find((t) => t.id === line.tintId);
    if (!tintObj) continue;

    const nextMl = Math.max(0, Math.round(tintObj.stockMl - line.ml));
    const { error: tintErr } = await client
      .from('lab_tints')
      .update({
        stock_ml: clampNum(nextMl, 0, 1000000),
        updated_at: nowIso,
      })
      .eq('id', tintObj.id)
      .eq('owner_id', uid);

    if (tintErr) throw new Error(`Error al descontar tinte: ${tintErr.message}`);

    movementInserts.push({
      id: generateUuid(),
      owner_id: uid,
      track: 'laboratorio',
      item_id: tintObj.id,
      item_name: clampStr(tintObj.name, 160),
      sku: clampStr(tintObj.sku, 40),
      lot: clampStr(tintObj.lot, 60),
      action: 'Preparación Lab',
      quantity_delta: -clampNum(line.ml, 0, 1000000),
      unit: 'ml',
      actor_profile: payload.industrialChannel,
      reason: clampStr(
        `Dosificación para ${payload.color.name} (${payload.lot})`,
        240
      ),
      created_at: nowIso,
    });
  }

  if (payload.registerFinished) {
    const skuPrefix =
      payload.category === 'Arquitectónica'
        ? 'ARQ'
        : payload.category === 'Automotriz'
          ? 'AUT'
          : 'IND';
    const fpId = generateUuid();
    const sku = `PT-${skuPrefix}-${Math.floor(300 + Math.random() * 699)}`;

    const newFinished: FinishedProduct = {
      id: fpId,
      sku,
      name: payload.productName,
      brand: 'PINTURE´S Lab',
      productType: 'Pinturas listas',
      category: payload.category,
      subcategory: payload.subcategory,
      industrialChannel: payload.industrialChannel,
      color: payload.color,
      lot: payload.lot,
      unit: 'galones',
      stock: payload.gallons,
      minStock: 2,
      price: payload.pricePerGallon,
      location: 'Mostrador Colorimetría · Despacho',
      updatedAt: nowIso,
      notes: `Preparado desde ${baseObj?.name || 'base'} en laboratorio.`,
    };

    const { error: fpErr } = await client.from('finished_products').insert({
      ...buildFinishedRowPayload(uid, newFinished, fpId),
      created_at: nowIso,
    });

    if (fpErr) throw new Error(`Error al registrar mezcla terminada: ${fpErr.message}`);

    movementInserts.push({
      id: generateUuid(),
      owner_id: uid,
      track: 'terminados',
      item_id: fpId,
      item_name: clampStr(newFinished.name, 160),
      sku,
      lot: clampStr(newFinished.lot, 60),
      action: 'Entrada',
      quantity_delta: clampNum(payload.gallons, 0, 100000),
      unit: 'galones',
      actor_profile: payload.industrialChannel,
      reason: clampStr(
        `Lote formulado en laboratorio (${payload.color.pantone})`,
        240
      ),
      created_at: nowIso,
    });
  }

  if (movementInserts.length > 0) {
    const { error: movErr } = await client
      .from('movements')
      .insert(movementInserts);
    if (movErr) {
      throw new Error(`Error al registrar movimientos de mezcla: ${movErr.message}`);
    }
  }
}

export async function resetCatalogInDb(uid: string): Promise<void> {
  const client = getSupabaseClient();
  await ensureUserRowExists(uid);

  // Delete current catalog rows (never touch movements: immutable select/insert only)
  const [delFp, delLb, delLt] = await Promise.all([
    client.from('finished_products').delete().eq('owner_id', uid),
    client.from('lab_bases').delete().eq('owner_id', uid),
    client.from('lab_tints').delete().eq('owner_id', uid),
  ]);

  if (delFp.error) throw new Error(`Error al limpiar productos: ${delFp.error.message}`);
  if (delLb.error) throw new Error(`Error al limpiar bases: ${delLb.error.message}`);
  if (delLt.error) throw new Error(`Error al limpiar tintes: ${delLt.error.message}`);

  const nowIso = new Date().toISOString();

  const finishedRows = INITIAL_FINISHED_PRODUCTS.map((item) => ({
    ...buildFinishedRowPayload(uid, item, generateUuid()),
    created_at: nowIso,
  }));
  const baseRows = INITIAL_LAB_BASES.map((base) => ({
    ...buildLabBaseRowPayload(uid, base, generateUuid()),
    created_at: nowIso,
  }));
  const tintRows = INITIAL_LAB_TINTS.map((tint) => ({
    ...buildLabTintRowPayload(uid, tint, generateUuid()),
    created_at: nowIso,
  }));

  const [insFp, insLb, insLt] = await Promise.all([
    client.from('finished_products').insert(finishedRows),
    client.from('lab_bases').insert(baseRows),
    client.from('lab_tints').insert(tintRows),
  ]);

  if (insFp.error) throw new Error(`Error al restablecer productos: ${insFp.error.message}`);
  if (insLb.error) throw new Error(`Error al restablecer bases: ${insLb.error.message}`);
  if (insLt.error) throw new Error(`Error al restablecer tintes: ${insLt.error.message}`);

  const { error: movErr } = await client.from('movements').insert({
    id: generateUuid(),
    owner_id: uid,
    track: 'terminados',
    item_id: 'catalog-reset',
    item_name: 'Catálogo Base PINTURE´S',
    sku: 'SYS-RESET',
    lot: 'LOT-BASE-2026',
    action: 'Ajuste',
    quantity_delta: 0,
    unit: 'unidades',
    actor_profile: 'Coloristas de mostrador',
    reason: 'Restablecimiento de catálogo base en Supabase',
    created_at: nowIso,
  });

  if (movErr) throw new Error(`Error al registrar restablecimiento: ${movErr.message}`);
}

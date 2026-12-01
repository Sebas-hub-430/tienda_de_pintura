import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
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
} from '../types/inventory';
import { normalizeHex } from '../utils/colorUtils';
import { handleFirestoreError, OperationType } from '../utils/firestoreError';
import { MixFormulaPayload } from '../components/TintingMixerModal';
import { StockTarget } from '../components/StockMovementModal';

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

function makeDocId(prefix: string, uid: string, suffix?: string): string {
  const cleanUid = uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12);
  const cleanSuffix = (suffix || `${Date.now()}-${Math.floor(Math.random() * 10000)}`)
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 48);
  return `${prefix}-${cleanUid}-${cleanSuffix}`.slice(0, 128);
}

function timestampToIso(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

function buildFinishedPayload(
  uid: string,
  item: FinishedProduct
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    ownerId: uid,
    sku: clampStr(item.sku, 40, 'SKU-001'),
    name: clampStr(item.name, 160, 'Producto'),
    brand: clampStr(item.brand, 80, 'PINTURE´S'),
    productType: item.productType,
    lot: clampStr(item.lot, 60, 'LOT-2026'),
    unit: item.unit,
    stock: clampNum(item.stock, 0, 1000000),
    minStock: clampNum(item.minStock, 0, 1000000),
    price: clampNum(item.price, 0, 1000000),
    location: clampStr(item.location, 120, 'Tienda Central'),
  };

  if (item.category) payload.category = item.category;
  if (item.subcategory) payload.subcategory = clampStr(item.subcategory, 60);
  if (item.industrialChannel) payload.industrialChannel = item.industrialChannel;
  if (item.color) payload.color = sanitizeColorSpec(item.color);
  if (item.notes && item.notes.trim()) {
    payload.notes = clampStr(item.notes, 300);
  }

  return payload;
}

function buildLabBasePayload(
  uid: string,
  base: LabBaseMaterial
): Record<string, unknown> {
  return {
    ownerId: uid,
    sku: clampStr(base.sku, 40, 'LAB-BAS'),
    name: clampStr(base.name, 160, 'Base de Pintura'),
    baseType: base.baseType,
    category: base.category,
    lot: clampStr(base.lot, 60, 'LOT-LAB'),
    stockGallons: clampNum(base.stockGallons, 0, 100000),
    minGallons: clampNum(base.minGallons, 0, 100000),
    capacityGallons: clampNum(base.capacityGallons, 1, 100000),
    location: clampStr(base.location, 120, 'Laboratorio'),
  };
}

function buildLabTintPayload(
  uid: string,
  tint: LabPureTint
): Record<string, unknown> {
  const compatible =
    tint.compatibleWith.length > 0
      ? tint.compatibleWith.slice(0, 3)
      : (['Arquitectónica'] as LabPureTint['compatibleWith']);

  return {
    ownerId: uid,
    sku: clampStr(tint.sku, 40, 'LAB-TNT'),
    name: clampStr(tint.name, 160, 'Tinte Puro'),
    pigmentCode: clampStr(tint.pigmentCode, 60, 'PIG-01'),
    color: sanitizeColorSpec(tint.color),
    lot: clampStr(tint.lot, 60, 'LOT-TNT'),
    stockMl: clampNum(tint.stockMl, 0, 1000000),
    minMl: clampNum(tint.minMl, 0, 1000000),
    canisterCapacityMl: clampNum(tint.canisterCapacityMl, 100, 1000000),
    compatibleWith: compatible,
    location: clampStr(tint.location, 120, 'Dosificador'),
  };
}

export async function ensureUserWorkspaceAndSeed(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (snap.exists() && snap.data()?.seeded === true) {
    return;
  }

  const batch = writeBatch(db);

  batch.set(userRef, {
    uid: user.uid,
    displayName: clampStr(user.displayName || 'Operador PINTURE´S', 120),
    seeded: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  for (const item of INITIAL_FINISHED_PRODUCTS) {
    const id = makeDocId('fp', user.uid, item.id);
    batch.set(doc(db, 'finished_products', id), {
      ...buildFinishedPayload(user.uid, item),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const base of INITIAL_LAB_BASES) {
    const id = makeDocId('lb', user.uid, base.id);
    batch.set(doc(db, 'lab_bases', id), {
      ...buildLabBasePayload(user.uid, base),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const tint of INITIAL_LAB_TINTS) {
    const id = makeDocId('lt', user.uid, tint.id);
    batch.set(doc(db, 'lab_tints', id), {
      ...buildLabTintPayload(user.uid, tint),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const mov of INITIAL_MOVEMENTS) {
    const id = makeDocId('mov', user.uid, mov.id);
    batch.set(doc(db, 'movements', id), {
      ownerId: user.uid,
      track: mov.track,
      itemId: clampStr(mov.itemId, 128),
      itemName: clampStr(mov.itemName, 160),
      sku: clampStr(mov.sku, 40),
      lot: clampStr(mov.lot, 60),
      action: mov.action,
      quantityDelta: clampNum(mov.quantityDelta, -1000000, 1000000),
      unit: clampStr(mov.unit, 30),
      actorProfile: mov.actorProfile,
      reason: clampStr(mov.reason, 240),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'users/seed');
  }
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
  const unsubFinished = onSnapshot(
    query(collection(db, 'finished_products'), where('ownerId', '==', uid)),
    (snapshot) => {
      const list: FinishedProduct[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          sku: data.sku,
          name: data.name,
          brand: data.brand,
          productType: data.productType,
          category: data.category,
          subcategory: data.subcategory,
          industrialChannel: data.industrialChannel,
          color: data.color,
          lot: data.lot,
          unit: data.unit,
          stock: data.stock,
          minStock: data.minStock,
          price: data.price,
          location: data.location,
          notes: data.notes,
          updatedAt: timestampToIso(data.updatedAt),
        };
      });
      list.sort((a, b) => a.sku.localeCompare(b.sku));
      handlers.onFinished(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'finished_products');
      } catch (e) {
        handlers.onError(e as Error);
      }
    }
  );

  const unsubBases = onSnapshot(
    query(collection(db, 'lab_bases'), where('ownerId', '==', uid)),
    (snapshot) => {
      const list: LabBaseMaterial[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          sku: data.sku,
          name: data.name,
          baseType: data.baseType,
          category: data.category,
          lot: data.lot,
          stockGallons: data.stockGallons,
          minGallons: data.minGallons,
          capacityGallons: data.capacityGallons,
          location: data.location,
          updatedAt: timestampToIso(data.updatedAt),
        };
      });
      list.sort((a, b) => a.sku.localeCompare(b.sku));
      handlers.onBases(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'lab_bases');
      } catch (e) {
        handlers.onError(e as Error);
      }
    }
  );

  const unsubTints = onSnapshot(
    query(collection(db, 'lab_tints'), where('ownerId', '==', uid)),
    (snapshot) => {
      const list: LabPureTint[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          sku: data.sku,
          name: data.name,
          pigmentCode: data.pigmentCode,
          color: data.color,
          lot: data.lot,
          stockMl: data.stockMl,
          minMl: data.minMl,
          canisterCapacityMl: data.canisterCapacityMl,
          compatibleWith: data.compatibleWith,
          location: data.location,
          updatedAt: timestampToIso(data.updatedAt),
        };
      });
      list.sort((a, b) => a.sku.localeCompare(b.sku));
      handlers.onTints(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'lab_tints');
      } catch (e) {
        handlers.onError(e as Error);
      }
    }
  );

  const unsubMovements = onSnapshot(
    query(collection(db, 'movements'), where('ownerId', '==', uid)),
    (snapshot) => {
      const list: MovementRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          timestamp: timestampToIso(data.createdAt),
          track: data.track,
          itemId: data.itemId,
          itemName: data.itemName,
          sku: data.sku,
          lot: data.lot,
          action: data.action,
          quantityDelta: data.quantityDelta,
          unit: data.unit,
          actorProfile: data.actorProfile,
          reason: data.reason,
        };
      });
      list.sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      handlers.onMovements(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'movements');
      } catch (e) {
        handlers.onError(e as Error);
      }
    }
  );

  return () => {
    unsubFinished();
    unsubBases();
    unsubTints();
    unsubMovements();
  };
}

export async function saveFinishedProductToDb(
  uid: string,
  item: FinishedProduct,
  isEdit: boolean
): Promise<void> {
  const docId = isEdit ? item.id : makeDocId('fp', uid);
  const path = `finished_products/${docId}`;
  const ref = doc(db, 'finished_products', docId);
  const baseData = buildFinishedPayload(uid, item);

  try {
    if (isEdit) {
      const { ownerId: _ignored, ...editableFields } = baseData;
      await updateDoc(ref, {
        ...editableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...baseData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function saveLabBaseToDb(
  uid: string,
  base: LabBaseMaterial,
  isEdit: boolean
): Promise<void> {
  const docId = isEdit ? base.id : makeDocId('lb', uid);
  const path = `lab_bases/${docId}`;
  const ref = doc(db, 'lab_bases', docId);
  const baseData = buildLabBasePayload(uid, base);

  try {
    if (isEdit) {
      const { ownerId: _ignored, ...editableFields } = baseData;
      await updateDoc(ref, {
        ...editableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...baseData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function saveLabTintToDb(
  uid: string,
  tint: LabPureTint,
  isEdit: boolean
): Promise<void> {
  const docId = isEdit ? tint.id : makeDocId('lt', uid);
  const path = `lab_tints/${docId}`;
  const ref = doc(db, 'lab_tints', docId);
  const baseData = buildLabTintPayload(uid, tint);

  try {
    if (isEdit) {
      const { ownerId: _ignored, ...editableFields } = baseData;
      await updateDoc(ref, {
        ...editableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...baseData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isEdit ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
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
  const { target, action, amount, actorProfile, reason } = payload;
  const batch = writeBatch(db);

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
    batch.update(doc(db, 'finished_products', target.id), {
      stock: clampNum(nextStock, 0, 1000000),
      updatedAt: serverTimestamp(),
    });
  } else if (target.kind === 'base') {
    batch.update(doc(db, 'lab_bases', target.id), {
      stockGallons: clampNum(Number(nextStock.toFixed(2)), 0, 100000),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(doc(db, 'lab_tints', target.id), {
      stockMl: Math.round(clampNum(nextStock, 0, 1000000)),
      updatedAt: serverTimestamp(),
    });
  }

  const movId = makeDocId('mov', uid);
  batch.set(doc(db, 'movements', movId), {
    ownerId: uid,
    track: target.track,
    itemId: clampStr(target.id, 128),
    itemName: clampStr(target.name, 160),
    sku: clampStr(target.sku, 40),
    lot: clampStr(target.lot, 60),
    action,
    quantityDelta: clampNum(delta, -1000000, 1000000),
    unit: clampStr(target.unit, 30),
    actorProfile,
    reason: clampStr(reason, 240),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${target.kind}/${target.id}`);
  }
}

export async function executeLabMixInDb(
  uid: string,
  payload: MixFormulaPayload,
  labBases: LabBaseMaterial[],
  labTints: LabPureTint[]
): Promise<void> {
  const batch = writeBatch(db);
  const baseObj = labBases.find((b) => b.id === payload.baseId);

  if (baseObj) {
    const nextGallons = Number(
      Math.max(0, baseObj.stockGallons - payload.gallons).toFixed(2)
    );
    batch.update(doc(db, 'lab_bases', baseObj.id), {
      stockGallons: clampNum(nextGallons, 0, 100000),
      updatedAt: serverTimestamp(),
    });

    const movBaseId = makeDocId('mov', uid, `b-${Date.now()}`);
    batch.set(doc(db, 'movements', movBaseId), {
      ownerId: uid,
      track: 'laboratorio',
      itemId: baseObj.id,
      itemName: clampStr(baseObj.name, 160),
      sku: clampStr(baseObj.sku, 40),
      lot: clampStr(baseObj.lot, 60),
      action: 'Preparación Lab',
      quantityDelta: -clampNum(payload.gallons, 0, 100000),
      unit: 'galones',
      actorProfile: payload.industrialChannel,
      reason: clampStr(
        `Fórmula ${payload.color.name} (${payload.color.hex} · ${payload.lot})`,
        240
      ),
      createdAt: serverTimestamp(),
    });
  }

  payload.tints.forEach((line, idx) => {
    const tintObj = labTints.find((t) => t.id === line.tintId);
    if (!tintObj) return;
    const nextMl = Math.max(0, Math.round(tintObj.stockMl - line.ml));
    batch.update(doc(db, 'lab_tints', tintObj.id), {
      stockMl: clampNum(nextMl, 0, 1000000),
      updatedAt: serverTimestamp(),
    });

    const movTintId = makeDocId('mov', uid, `t-${Date.now()}-${idx}`);
    batch.set(doc(db, 'movements', movTintId), {
      ownerId: uid,
      track: 'laboratorio',
      itemId: tintObj.id,
      itemName: clampStr(tintObj.name, 160),
      sku: clampStr(tintObj.sku, 40),
      lot: clampStr(tintObj.lot, 60),
      action: 'Preparación Lab',
      quantityDelta: -clampNum(line.ml, 0, 1000000),
      unit: 'ml',
      actorProfile: payload.industrialChannel,
      reason: clampStr(
        `Dosificación para ${payload.color.name} (${payload.lot})`,
        240
      ),
      createdAt: serverTimestamp(),
    });
  });

  if (payload.registerFinished) {
    const skuPrefix =
      payload.category === 'Arquitectónica'
        ? 'ARQ'
        : payload.category === 'Automotriz'
          ? 'AUT'
          : 'IND';
    const fpId = makeDocId('fp', uid, `mix-${Date.now()}`);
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
      updatedAt: new Date().toISOString(),
      notes: `Preparado desde ${baseObj?.name || 'base'} en laboratorio.`,
    };

    batch.set(doc(db, 'finished_products', fpId), {
      ...buildFinishedPayload(uid, newFinished),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const movFinId = makeDocId('mov', uid, `f-${Date.now()}`);
    batch.set(doc(db, 'movements', movFinId), {
      ownerId: uid,
      track: 'terminados',
      itemId: fpId,
      itemName: clampStr(newFinished.name, 160),
      sku,
      lot: clampStr(newFinished.lot, 60),
      action: 'Entrada',
      quantityDelta: clampNum(payload.gallons, 0, 100000),
      unit: 'galones',
      actorProfile: payload.industrialChannel,
      reason: clampStr(
        `Lote formulado en laboratorio (${payload.color.pantone})`,
        240
      ),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'lab_mix_batch');
  }
}

export async function resetCatalogInDb(
  uid: string,
  currentFinished: FinishedProduct[],
  currentBases: LabBaseMaterial[],
  currentTints: LabPureTint[]
): Promise<void> {
  const batch = writeBatch(db);

  currentFinished.forEach((p) => batch.delete(doc(db, 'finished_products', p.id)));
  currentBases.forEach((b) => batch.delete(doc(db, 'lab_bases', b.id)));
  currentTints.forEach((t) => batch.delete(doc(db, 'lab_tints', t.id)));

  for (const item of INITIAL_FINISHED_PRODUCTS) {
    const id = makeDocId('fp', uid, `${item.id}-${Date.now()}`);
    batch.set(doc(db, 'finished_products', id), {
      ...buildFinishedPayload(uid, item),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const base of INITIAL_LAB_BASES) {
    const id = makeDocId('lb', uid, `${base.id}-${Date.now()}`);
    batch.set(doc(db, 'lab_bases', id), {
      ...buildLabBasePayload(uid, base),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  for (const tint of INITIAL_LAB_TINTS) {
    const id = makeDocId('lt', uid, `${tint.id}-${Date.now()}`);
    batch.set(doc(db, 'lab_tints', id), {
      ...buildLabTintPayload(uid, tint),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'movements', makeDocId('mov', uid, `rst-${Date.now()}`)), {
    ownerId: uid,
    track: 'terminados',
    itemId: 'catalog-reset',
    itemName: 'Catálogo Base PINTURE´S',
    sku: 'SYS-RESET',
    lot: 'LOT-BASE-2026',
    action: 'Ajuste',
    quantityDelta: 0,
    unit: 'unidades',
    actorProfile: 'Coloristas de mostrador',
    reason: 'Restablecimiento de catálogo base en Firestore',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog_reset');
  }
}

/**
 * Dirty Dozen Adversarial Security Test Specification for PINTURE´S Firestore Rules.
 * Designed for execution against the Firebase Rules Emulator (@firebase/rules-unit-testing).
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read/Write',
    collection: 'finished_products',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza lectura y escritura sin token de autenticación.',
  },
  {
    id: 2,
    name: 'Unverified Email Write',
    collection: 'lab_bases',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza escritura cuando email_verified es false.',
  },
  {
    id: 3,
    name: 'Identity Spoofing on Create',
    collection: 'finished_products',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza documento cuyo ownerId difiere de request.auth.uid.',
  },
  {
    id: 4,
    name: 'Cross-Owner List Query',
    collection: 'lab_tints',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza list sin filtro where("ownerId", "==", uid).',
  },
  {
    id: 5,
    name: 'Shadow Field Injection',
    collection: 'users',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza campos fantasma como isAdmin: true vía hasOnly().',
  },
  {
    id: 6,
    name: 'ID Poisoning',
    collection: 'finished_products',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza IDs inválidos con caracteres especiales o >128 bytes.',
  },
  {
    id: 7,
    name: 'Owner Mutation on Update',
    collection: 'lab_bases',
    expected: 'PERMISSION_DENIED',
    description: 'Impide cambiar ownerId después de la creación.',
  },
  {
    id: 8,
    name: 'Client Timestamp Spoofing',
    collection: 'finished_products',
    expected: 'PERMISSION_DENIED',
    description: 'Exige serverTimestamp() (request.time) en createdAt y updatedAt.',
  },
  {
    id: 9,
    name: 'Immutable Audit Tampering',
    collection: 'movements',
    expected: 'PERMISSION_DENIED',
    description: 'Bloquea update y delete en la bitácora /movements.',
  },
  {
    id: 10,
    name: 'Negative Stock / Resource Poisoning',
    collection: 'finished_products',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza stock < 0 o strings que exceden maxLength.',
  },
  {
    id: 11,
    name: 'Array Pollution on compatibleWith',
    collection: 'lab_tints',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza arreglos vacíos o categorías fuera de allowlist.',
  },
  {
    id: 12,
    name: 'Invalid HEX Color Format',
    collection: 'lab_tints',
    expected: 'PERMISSION_DENIED',
    description: 'Rechaza color.hex que no cumpla ^#[0-9A-Fa-f]{6}$.',
  },
];

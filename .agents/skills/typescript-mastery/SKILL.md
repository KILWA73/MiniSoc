---
name: typescript-mastery
description: |
  Implementation of advanced generics, mapped types, and strict interfaces. Trigger whenever generating new TS files, when asked to "improve these types", "make this TypeScript strict", "add proper types", "eliminate any", or when solving a TypeScript compilation error (TS2xxx codes). Also triggers on: "type this API response", "add Zod validation", "fix this type error", "use proper generics here".
---

> Load `references/advanced-generics.md` and `references/utility-types.md` before proceeding.

# TypeScript Mastery

## The Non-Negotiable Rules

1. **No `any`** — use `unknown` with type guards if truly unavoidable
2. **No implicit `any`** — enable `"noImplicitAny": true` in tsconfig
3. **Generics over duplication** — if you're copying a type with one field changed, use generics
4. **Discriminated unions** — for all state machines, API responses, and variant types
5. **Zod at boundaries** — any data entering from outside (API, localStorage, user input) must be validated

---

## tsconfig Baseline (Strict Mode)

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "isolatedModules": true,
    "target": "ES2022",
    "moduleResolution": "bundler"
  }
}
```

> `"strict": true` enables: `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`.

---

## Generics

```typescript
// ❌ Duplicated types — maintenance nightmare
interface UserResponse { data: User; status: number; error: null }
interface OrderResponse { data: Order; status: number; error: null }

// ✅ Generic API response — DRY and reusable
interface ApiResponse<T> {
  data: T;
  status: number;
  error: string | null;
}

// Usage
async function fetchUser(id: number): Promise<ApiResponse<User>> {
  const res = await fetch(`/api/users/${id}`);
  return res.json();
}

// Generic with constraints — T must have an 'id' field
function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find(item => item.id === id);
}

// Multiple type params
function mapRecord<K extends string, V, R>(
  record: Record<K, V>,
  transform: (value: V, key: K) => R
): Record<K, R> {
  return Object.fromEntries(
    Object.entries(record).map(([k, v]) => [k, transform(v as V, k as K)])
  ) as Record<K, R>;
}
```

---

## Utility Types (Use These — Don't Reinvent Them)

```typescript
interface User {
  id: number;
  email: string;
  role: 'admin' | 'user' | 'guest';
  createdAt: Date;
  passwordHash: string;
}

// Pick — only selected fields
type PublicUser = Pick<User, 'id' | 'email' | 'role'>;

// Omit — all fields except selected
type CreateUserDTO = Omit<User, 'id' | 'createdAt' | 'passwordHash'>;

// Partial — all fields optional (for PATCH requests)
type UpdateUserDTO = Partial<Omit<User, 'id' | 'createdAt'>>;

// Required — remove all optionality
type CompleteUser = Required<User>;

// Readonly — prevent mutation
type FrozenUser = Readonly<User>;

// Record — typed key-value map
type RolePermissions = Record<User['role'], string[]>;
const permissions: RolePermissions = {
  admin: ['read', 'write', 'delete'],
  user: ['read', 'write'],
  guest: ['read'],
};

// ReturnType — derive type from function
async function getUser() { return { id: 1, email: 'a@b.com' }; }
type UserReturn = Awaited<ReturnType<typeof getUser>>;  // { id: number; email: string }

// Parameters — derive from function args
function createOrder(userId: number, items: Item[], coupon?: string) {}
type OrderArgs = Parameters<typeof createOrder>;  // [number, Item[], string | undefined]
```

---

## Discriminated Unions

```typescript
// ✅ Model all states explicitly — no boolean flags like `isLoading + isError`

type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string; code: number };

// TypeScript narrows automatically in switch
function renderUser(state: LoadState<User>): string {
  switch (state.status) {
    case 'idle':    return 'Not started';
    case 'loading': return 'Loading...';
    case 'success': return `Hello, ${state.data.email}`; // data is User here
    case 'error':   return `Error ${state.code}: ${state.message}`; // code/message available
    default:
      // Exhaustiveness check — compile error if a case is missing
      const _exhaustive: never = state;
      throw new Error(`Unhandled state: ${_exhaustive}`);
  }
}
```

---

## Type Guards & Zod Validation

```typescript
// Manual type guard (isXxx pattern)
function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value && typeof (value as any).id === 'number' &&
    'email' in value && typeof (value as any).email === 'string'
  );
}

// ✅ Better: Zod schema (runtime validation + TypeScript types in one)
// npm install zod
import { z } from 'zod';

const UserSchema = z.object({
  id: z.number().positive(),
  email: z.string().email(),
  role: z.enum(['admin', 'user', 'guest']),
  createdAt: z.coerce.date(),
});

// Type is automatically inferred — no manual interface needed
type User = z.infer<typeof UserSchema>;

// Use at API boundaries — throws descriptive error if data is invalid
async function fetchUser(id: number): Promise<User> {
  const raw = await fetch(`/api/users/${id}`).then(r => r.json());
  return UserSchema.parse(raw);  // ZodError if validation fails
}

// Soft validation (never throws)
const result = UserSchema.safeParse(apiResponse);
if (result.success) {
  console.log(result.data.email);  // typed as User
} else {
  console.error(result.error.flatten());  // structured error report
}
```

---

## Mapped Types

```typescript
// Transform all values in a type
type Nullable<T> = { [K in keyof T]: T[K] | null };
type Optional<T> = { [K in keyof T]?: T[K] };

// Conditional transformation — make only Date fields strings (for JSON serialization)
type Serialized<T> = {
  [K in keyof T]: T[K] extends Date ? string : T[K];
};
type SerializedUser = Serialized<User>;
// { id: number; email: string; createdAt: string; ... }

// Template literal types — build typed event names
type Entity = 'user' | 'order' | 'product';
type Action = 'created' | 'updated' | 'deleted';
type EventName = `${Entity}:${Action}`;
// 'user:created' | 'user:updated' | ... | 'product:deleted'

function on(event: EventName, handler: () => void) { /* ... */ }
on('user:created', () => console.log('User created'));  // ✅ autocompletes
on('user:destroyed', () => {});  // ❌ compile error
```

---

## Common Error Fixes

| TS Error Code | Meaning | Fix |
|---|---|---|
| `TS2322` | Type 'X' not assignable to 'Y' | Add explicit type assertion or fix the type |
| `TS2339` | Property does not exist | Add to interface, or use optional chaining `?.` |
| `TS2532` | Object possibly undefined | Add null check, use `??`, or assert `!` |
| `TS2345` | Argument not assignable to parameter | Align function signature or narrow the type |
| `TS7006` | Parameter implicitly has `any` | Add explicit `: unknown` or proper type |
| `TS2554` | Wrong number of arguments | Fix call site or add optional parameter `?` |
| `TS2741` | Missing required properties | Add properties or use `Partial<T>` |

---

## Output Format

After improving types, always show:

```
## TypeScript Changes — <file or module>

### Rules Applied
- Replaced `any` with specific type (N occurrences)
- Added discriminated union for state management
- Added Zod validation at API boundary
- Used Partial<T> instead of manual optional fields

### Before / After
[Show key before→after snippets for non-obvious changes]

### Config Changes
[Any tsconfig.json changes needed]
```
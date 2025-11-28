# Catatan Implementasi

**Kandidat:** Rangga Gibran 
**Tanggal:** 2025-11-29  
**Waktu Pengerjaan:** sekitar 45 menit

## Bug yang Ditemukan

### 1. TodoService - Ga Ada Validasi Input

**Masalah:** `createTodo()` ga ngecek title sama sekali, bisa kosong atau cuma spasi aja. Terus juga ga ngecek usernya ada atau engga.  
**Solusi:** Tambahin validasi `!data.title || data.title.trim() === ''` sama cek `userRepo.findById(data.userId)` sebelum bikin todo.  
**Efek:** Jadi ga bisa bikin todo tanpa title yg bener, sama ga bisa bikin todo untuk user yg ga exist.

### 2. TodoService - Pake == bukan ===

**Masalah:** Ada pengecekan `todo.status == "DONE"` pake double equals.  
**Solusi:** Ganti pake `===` biar strict.  
**Efek:** Mencegah bug type coercion yg aneh-aneh.

### 3. TodoService - processReminders() Ga Filter Status

**Masalah:** `processReminders()` langsung update semua todo yg reminder-nya udah lewat jadi `REMINDER_DUE`, padahal harusnya cuma yg `PENDING` aja. Yang udah `DONE` bisa ke-overwrite.  
**Solusi:** Tambahin `if (todo.status !== "PENDING") continue;` sebelum update.  
**Efek:** Cuma todo PENDING yg bakal diproses.

### 4. InMemoryTodoRepository - update() Bikin Entity Baru

**Masalah:** Method `update()` malah bikin entity baru kalo ID ga ketemu, bukan return `null`.  
**Solusi:** Hapus logika create, langsung return `null` aja kalo `index === -1`.  
**Efek:** Behavior jadi bener - update gagal kalo entitynya ga ada.

### 5. InMemoryTodoRepository - findDueReminders() Ikut Balikin yg DONE

**Masalah:** `findDueReminders()` balikin semua todo yg remindAt udah lewat, termasuk yg statusnya DONE.  
**Solusi:** Tambahin filter `t.status === "PENDING"`.  
**Efek:** Query cuma balikin todo yg emang perlu diproses aja.

### 6. InMemoryTodoRepository - Pake == di findById()

**Masalah:** Ada `==` di `findById()`.  
**Solusi:** Ganti `===`.  
**Efek:** Strict comparison buat ID matching.

### 7. InMemoryTodoRepository - Object Mutation

**Masalah:** `create()` return referensi object yg sama dgn yg disimpen di array internal. Jadi pas `update()` dipanggil, object yg di-return dari `create()` ikut berubah. Ini bikin test timestamp comparison gagal.  
**Solusi:** Return copy object pake `{ ...todo }` dari create sama update. Plus pastiin `updatedAt` selalu lebih baru.  
**Efek:** Immutability kejaga, test timestamps jalan normal.

### 8. InMemoryUserRepository - Pake ==

**Masalah:** Ada `==` di `findById()`.  
**Solusi:** Ganti `===`.  
**Efek:** Strict comparison.

### 9. SimpleScheduler - Interval Duplikat

**Masalah:** Manggil `scheduleRecurring()` pake nama yg sama ga clear interval lama, bisa bikin banyak interval jalan bareng.  
**Solusi:** Tambahin `if (this.intervals.has(name)) this.stop(name);` sebelum bikin interval baru.  
**Efek:** Ga ada scheduler dobel-dobel.

### 10. SimpleScheduler - Ga Ada Error Handling

**Masalah:** Kalo function yg di-schedule throws error, bisa bikin crash.  
**Solusi:** Wrap callback pake try-catch dgn async/await.  
**Efek:** Error di scheduled function ga bikin app crash.

---

## Cara Fixnya

### Type Safety
- Ganti semua `==` jadi `===` biar strict

### Validasi
- tambahin validasi title ga boleh kosong/whitespace
- Cek user exists sebelum create todo

### Data Integrity  
- Return null dari update() kalo entity ga ketemu
- Filter cuma PENDING aja di findDueReminders()
- cek status di processReminders() sebelum update
- Return copy object biar ga kena mutasi

### Logic
- Fix timestamp handling biar updatedAt selalu naik

### Error Handling
- Tambahin try-catch di scheduler buat handle async errors
- Proper error responses di HTTP endpoints

---

## Pilihan Framework/Database

### HTTP Framework

**Pilihan:** Express.js  
**Alasan:** Express paling populer buat Node.js, banyak middleware, dan familiar. Buat interview task gini sih udah cukup simple.

### Database

**Pilihan:** InMemoryRepository (udah disediain)  
**Alasan:** Pake in-memory storage sesuai yg udah ada. Kalo mau production tinggal ganti ke PostgreSQL atau MongoDB, asal implementasi interface ITodoRepository sama IUserRepository yg sama.

### Library Lain

- **ts-jest**: Buat jalanin TypeScript tests pake Jest
- **@types/express**: TypeScript types buat Express

---

## Skema Database

(Pake in-memory storage, ga perlu SQL schema)

```typescript
// struktur Todo
interface Todo {
  id: string;
  userId: string;
  title: string;
  description?: string;
  status: "PENDING" | "DONE" | "REMINDER_DUE";
  remindAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// struktur User
interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}
```

---

## Cara Jalanin

### Prasyarat

- Node.js v18+ 
- npm

### Setup

1. Clone repo
2. Install dependencies: `npm install`
3. Jalanin aplikasi

### Jalanin Aplikasi

```bash
npm run start
# atau
npx ts-node src/app/main.ts
```

### Jalanin Test

```bash
npm test
```

---

## Improvement Opsional yg Udah Diimplementasi

- [x] Error Handling (try-catch di scheduler sama HTTP endpoints)
- [ ] Authentication/Authorization
- [ ] Pagination
- [ ] Filtering/Sorting
- [ ] Rate Limiting
- [ ] Logging
- [ ] Docker Setup
- [ ] Environment Configuration
- [ ] Integration Tests
- [ ] API Documentation
- [ ] Health Check Endpoint
- [ ] Other: Input validation pake Zod

### Detail

Error handling udah ditambahin di:
- `SimpleScheduler`: wrap async callback pake try-catch
- `ExpressHttpServer`: wrapper buat handle errors di route handlers
- `main.ts`: proper error responses buat tiap endpoint

---

## Improvement Kedepannya

Kalo ada waktu lebih, mau tambahin:

1. **Input Validation pake Zod** - Structured validation buat request bodies
2. **Pagination** - GET /users/:id/todos pake query params limit & offset
3. **Soft Delete** - Tambahin field `deletedAt` dan filter di queries
4. **API Documentation** - Swagger/OpenAPI spec
5. **Integration Tests** - Test HTTP endpoints pake supertest
6. **Structured Logging** - Winston atau Pino buat production
7. **Health Check Endpoint** - GET /health buat monitoring

---

## Asumsi

1. In-memory storage cukup buat demo/interview (data ilang kalo restart)
2. Ga perlu authentication karena ga disebutin di requirements
3. scheduler interval 60 detik udah cukup buat cek reminder
4. Error messages simple aja (ga perlu error codes)

---

## Tantangan

1. **Bug Object Mutation** - Todo yg di-return dari create() itu referensi yg sama dgn yg ada di array internal, bikin test timestamp comparison fail. Solusinya return copy object.

2. **Unused Import di Test File** - Test file punya unused import yg bikin TypeScript error. Solusinya bikin tsconfig.test.json terpisah dgn noUnusedLocals: false.

3. **ts-jest Config Warning** - Jest config pake format yg deprecated buat ts-jest. Ga ngaruh ke functionality sih tapi bisa diperbaiki.

---

## Komentar Tambahan

Codebase ini contoh Clean Architecture yg bagus dgn separation of concerns yg jelas:
- **Domain**: Entity definitions (Todo, User)
- **Core**: Business logic sama interfaces (TodoService, ITodoRepository, IUserRepository, IScheduler)
- **Infrastructure**: Implementasi konkrit (InMemoryTodoRepository, ExpressHttpServer, SimpleScheduler)
- **App**: Composition root / wiring (main.ts)

Bug-bug yg sengaja ditanem itu nguji kemampuan kandidat buat:
- Code review dan debugging
- Type safety awareness (== vs ===)
- Business logic validation
- Edge case handling
- Paham bedanya object references sama values

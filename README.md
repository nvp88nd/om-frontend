# KLTN Frontend

Frontend su dung React + Vite + TypeScript.

## Yeu cau
- Node.js 20+

## Cai dat
```bash
npm install
```

## Bien moi truong
Tao file `.env` tu `.env.example`.

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Chay local
```bash
npm run dev
```

## Kiem tra ket noi API
Man hinh mac dinh se:
- Goi `GET /health` de kiem tra backend.
- Goi `GET /user/get-all` de hien thi danh sach user.
- Co form tao user qua `POST /user/create`.

## Build
```bash
npm run build
```

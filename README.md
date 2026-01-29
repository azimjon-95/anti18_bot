# tg-anti18-bot

Guruhga kirayotgan yoki xabar yozayotgan user nomi/username ichida `BANNED_WORDS` dan biri uchrasa:
- xabarini **delete** qiladi
- userni **ban** qiladi

## 1) O'rnatish
```bash
npm i
cp .env.example .env
```

`.env` ichida `BOT_TOKEN` ni to'ldiring.

## 2) Guruh sozlamasi
Botni guruhga qo'shing va **Admin** qiling, quyidagi huquqlarni bering:
- Delete messages
- Ban users (Remove users)

## 3) Ishga tushirish (polling)
```bash
npm start
```

## 4) Deploy (VPS)
### Variant A: PM2
```bash
npm i -g pm2
pm2 start src/index.js --name anti18
pm2 save
pm2 startup
```

### Variant B: Docker (xohlasangiz keyin qo'shib beraman)

## Eslatma (Telegram cheklovi)
Bot guruhdagi **hamma eski a'zolar ro'yxatini biryo'la olib tekshira olmaydi**.
Lekin:
- **yangi qo'shilganlarni** darhol tekshiradi
- **xabar yozgan** eski a'zolarni ham tekshiradi va mos bo'lsa tozalaydi

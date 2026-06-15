# Инструкция: подключение Supabase

## Шаг 1. Регистрация и создание проекта

1. Перейдите на сайт [https://supabase.com](https://supabase.com) и войдите через GitHub или email.
2. Нажмите **New Project**.
3. Заполните параметры:
   - **Name**: например, `petropavlovsk-budget-registry`
   - **Database Password**: придумайте надёжный пароль и сохраните его
   - **Region**: выберите ближайший регион (например, Frankfurt или Singapore)
4. Нажмите **Create new project** и подождите 1–2 минуты, пока проект будет создан.

## Шаг 2. Выполнение SQL-скрипта

1. В левом меню откройте раздел **SQL Editor**.
2. Нажмите **New query**.
3. Откройте файл `sql/schema.sql` из проекта, скопируйте весь его текст.
4. Вставьте скрипт в редактор и нажмите **Run**.
5. После выполнения в разделе **Table Editor** появятся таблицы:
   `categories`, `organizations`, `funding`, `users`,
   а также представления `v_organizations_full`, `v_stats_by_category`, `v_stats_by_year`.

## Шаг 3. Получение API-ключей

1. В левом меню откройте **Project Settings** → **API**.
2. Найдите и скопируйте:
   - **Project URL** (например, `https://xxxxxxxxxxxx.supabase.co`)
   - **anon public** ключ (длинная строка в разделе Project API keys)

## Шаг 4. Настройка проекта

Откройте файл `js/supabase-config.js` и замените значения:

```javascript
const SUPABASE_URL = 'https://xxxxxxxxxxxx.supabase.co';
const SUPABASE_ANON_KEY = 'ваш_anon_public_ключ';
```

Сохраните файл.

## Шаг 5. Проверка подключения

1. Откройте `index.html` в браузере (через локальный сервер или после публикации).
2. Если на главной странице отобразилась статистика (количество организаций,
   объём финансирования, категории) — подключение настроено успешно.
3. Если появилось сообщение об ошибке — проверьте:
   - правильность URL и anon key;
   - что SQL-скрипт был выполнен полностью без ошибок;
   - что включены политики **Row Level Security** на чтение (они уже включены в `schema.sql`).

## Дополнительно: проверка таблиц через Table Editor

В разделе **Table Editor** Supabase можно визуально просмотреть и при необходимости
отредактировать данные в таблицах `organizations`, `funding`, `categories`, `users`.

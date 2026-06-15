# Инструкция: публикация на GitHub Pages

## Шаг 1. Создание репозитория

1. Войдите в свой аккаунт на [GitHub](https://github.com).
2. Нажмите **New repository**.
3. Укажите имя репозитория, например: `petropavlovsk-budget-registry`.
4. Выберите тип **Public** (для GitHub Pages бесплатного уровня репозиторий
   должен быть публичным).
5. Нажмите **Create repository**.

## Шаг 2. Загрузка проекта

### Вариант А — через веб-интерфейс (без git)

1. На странице репозитория нажмите **uploading an existing file** /
   **Add file → Upload files**.
2. Перетащите все файлы и папки проекта (`index.html`, `css/`, `js/`, `sql/`, `docs/`, `README.md`).
3. Внизу страницы нажмите **Commit changes**.

### Вариант Б — через git (рекомендуется)

Откройте терминал в папке проекта и выполните:

```bash
git init
git add .
git commit -m "Первоначальная версия проекта"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/petropavlovsk-budget-registry.git
git push -u origin main
```

## Шаг 3. Включение GitHub Pages

1. Откройте репозиторий на GitHub.
2. Перейдите в **Settings** → **Pages** (в левом меню раздела Settings).
3. В разделе **Build and deployment**:
   - **Source**: выберите `Deploy from a branch`
   - **Branch**: выберите `main` и папку `/ (root)`
4. Нажмите **Save**.
5. Подождите 1–2 минуты — GitHub автоматически соберёт и опубликует сайт.

## Шаг 4. Получение публичной ссылки

После публикации ссылка на сайт появится в том же разделе **Settings → Pages**
и будет иметь вид:

```
https://ВАШ_ЛОГИН.github.io/petropavlovsk-budget-registry/
```

Откройте эту ссылку в браузере — должна загрузиться главная страница реестра.

## Шаг 5. Обновление проекта

При любых изменениях файлов повторите:

```bash
git add .
git commit -m "Описание изменений"
git push
```

GitHub Pages автоматически обновит опубликованный сайт через 1–2 минуты.

## Возможные проблемы

- **Сайт открывается, но данные не загружаются** — проверьте файл
  `js/supabase-config.js` (правильность URL и anon key), а также то, что
  SQL-скрипт выполнен в Supabase.
- **Страница 404** — убедитесь, что файл `index.html` находится в корне репозитория,
  а не во вложенной папке.

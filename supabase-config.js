// ============================================================
// КОНФИГУРАЦИЯ SUPABASE
// ============================================================
// Замените значения ниже на данные вашего проекта Supabase.
// Найти их можно в личном кабинете Supabase:
// Project Settings -> API -> Project URL и Project API keys (anon public)
// ============================================================

const SUPABASE_URL = 'https://igwejhccavidqpamhbbe.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlnd2VqaGNjYXZpZHFwYW1oYmJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0NTU0OTEsImV4cCI6MjA5NzAzMTQ5MX0.bjP_Daoju-mQQReHodSqD7K-3fJxDn6CSthARhUGqac';

// Инициализация клиента Supabase
// (библиотека подключается через CDN в каждой HTML-странице)
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://avto-polis.com.ua'

    // Єдиний екземпляр дати — генерується при кожному білді
    const now = new Date()

    return [
        // ── Головна сторінка ──────────────────────────────────────────────────
        {
            url: baseUrl,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        // ── Страхові продукти (найважливіші сторінки) ─────────────────────────
        {
            url: `${baseUrl}/oszpv`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.95,
        },
        {
            url: `${baseUrl}/green-card`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.95,
        },
        {
            url: `${baseUrl}/kasko`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/travel`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.85,
        },
        // ── Інформаційні сторінки ─────────────────────────────────────────────
        {
            url: `${baseUrl}/services`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/news`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.75,
        },
        {
            url: `${baseUrl}/contacts`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        // ── НЕ включено (не індексується) ─────────────────────────────────────
        // /login     → сторінка авторизації
        // /register  → сторінка реєстрації
        // /cabinet   → особистий кабінет користувача
        // /admin/*   → адмін-панель
        // /dashboard → адмін-дашборд
    ]
}


import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            // ── Загальні правила для всіх ботів ──────────────────────────────
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/admin/',
                    '/admin/consultations/',
                    '/admin/news/',
                    '/admin/products/',
                    '/admin/reviews/',
                    '/admin/settings/',
                    '/dashboard/',
                    '/cabinet/',
                    '/login/',
                    '/register/',
                    '/api/',
                    '/_next/',
                ],
            },
            // ── Google — без crawl-delay, повний доступ до публічних сторінок ─
            {
                userAgent: 'Googlebot',
                allow: '/',
                disallow: [
                    '/admin/',
                    '/dashboard/',
                    '/cabinet/',
                    '/login/',
                    '/register/',
                    '/api/',
                ],
            },
            // ── Bing ─────────────────────────────────────────────────────────
            {
                userAgent: 'Bingbot',
                allow: '/',
                disallow: [
                    '/admin/',
                    '/dashboard/',
                    '/cabinet/',
                    '/login/',
                    '/register/',
                    '/api/',
                ],
            },
            // ── Блокування AI-ботів для тренування моделей ───────────────────
            { userAgent: 'GPTBot',             disallow: ['/'] },
            { userAgent: 'ChatGPT-User',       disallow: ['/'] },
            { userAgent: 'CCBot',              disallow: ['/'] },
            { userAgent: 'anthropic-ai',       disallow: ['/'] },
            { userAgent: 'Claude-Web',         disallow: ['/'] },
            { userAgent: 'Google-Extended',    disallow: ['/'] },
            { userAgent: 'Bytespider',         disallow: ['/'] },
            { userAgent: 'Applebot-Extended',  disallow: ['/'] },
            { userAgent: 'FacebookBot',        disallow: ['/'] },
            { userAgent: 'Omgilibot',          disallow: ['/'] },
            { userAgent: 'ImagesiftBot',       disallow: ['/'] },
            { userAgent: 'Diffbot',            disallow: ['/'] },
            { userAgent: 'PetalBot',           disallow: ['/'] },
            { userAgent: 'YouBot',             disallow: ['/'] },
        ],
        sitemap: 'https://avto-polis.com.ua/sitemap.xml',
    }
}


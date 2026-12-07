import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            // ── Загальні правила для всіх ботів ──────────────────────────────
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/admin',
                    '/dashboard',
                    '/cabinet',
                    '/login',
                    '/register',
                    '/api',
                ],
            },
            // ── Google — без crawl-delay, повний доступ до публічних сторінок ─
            {
                userAgent: 'Googlebot',
                allow: '/',
                disallow: ['/admin', '/dashboard', '/cabinet', '/login', '/register', '/api'],
            },
            // ── Bing ─────────────────────────────────────────────────────────
            {
                userAgent: 'Bingbot',
                allow: '/',
                disallow: ['/admin', '/dashboard', '/cabinet', '/login', '/register', '/api'],
            },
            // ── AI-пошук і відповіді з посиланнями на джерела ────────────────
            {
                userAgent: [
                    'OAI-SearchBot',
                    'ChatGPT-User',
                    'Claude-SearchBot',
                    'Claude-User',
                    'PerplexityBot',
                    'YouBot',
                ],
                allow: '/',
                disallow: ['/admin', '/dashboard', '/cabinet', '/login', '/register', '/api'],
            },
            // ── Блокування ботів для тренування моделей ──────────────────────
            { userAgent: 'GPTBot',            disallow: ['/'] },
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
        ],
        sitemap: 'https://avto-polis.com.ua/sitemap.xml',
    }
}



// import { seed } from './seed-demo';

const createMockDB = () => {
    return {
        prepare: (query: string) => {
            return {
                bind: (...args: any[]) => {
                    return {
                        run: async () => {
                            let sql = query;
                            const parts = sql.split('?');
                            let result = parts[0];
                            for (let i = 0; i < args.length; i++) {
                                let val = args[i];
                                if (typeof val === 'string') val = `'${val.replace(/'/g, "''")}'`;
                                else if (val === null || val === undefined) val = 'NULL';
                                else if (typeof val === 'object' && val instanceof Date) val = `'${val.toISOString()}'`;
                                else if (typeof val === 'object') val = `'${JSON.stringify(val).replace(/'/g, "''")}'`;
                                result += val + (parts[i + 1] || '');
                            }
                            result = result.replace(/\s+/g, ' ').trim();
                            console.log(result + ';');
                        }
                    };
                }
            };
        }
    } as any;
};

async function seedDemo(db: any) {
    const NOW = new Date().toISOString();

    // 1. Organization: TechNexus
    console.log(`INSERT INTO organizations (id, name, slug, plan, created_at, updated_at) VALUES ('org_tech', 'TechNexus Solutions', 'technexus', 'business', '${NOW}', '${NOW}');`);

    // 2. Site
    console.log(`INSERT INTO sites (id, organization_id, domain, created_at, updated_at) VALUES ('site_tech', 'org_tech', 'tech.ziro.local', '${NOW}', '${NOW}');`);

    // 3. User (CTO)
    // Hash is admin123
    const hash = '77d3dad61870495203e291a501fa1e84:b553551c31f6fd5c0eb890dd647873f369c55c6c77abe9f5485a19c10fffc689';
    console.log(`INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at) VALUES ('usr_cto', 'cto@technexus.local', '${hash}', 'Alex Chen', 'admin', '${NOW}', '${NOW}');`);

    // 4. Membership
    console.log(`INSERT INTO organization_members (id, organization_id, user_id, role) VALUES ('mem_cto', 'org_tech', 'usr_cto', 'owner');`);

    // 5. Blog Posts (Tech Trends)
    const posts = [
        {
            id: 'post_t1',
            title: 'The Future of Edge Computing in 2025',
            slug: 'edge-computing-2025',
            excerpt: 'Why moving logic closer to the user is the next big shift in architecture.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Edge computing is transforming how we build apps...' }] }]),
            image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200'
        },
        {
            id: 'post_t2',
            title: 'Migrating to Serverless: A Case Study',
            slug: 'serverless-migration',
            excerpt: 'How we reduced costs by 40% using Cloudflare Workers.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Serverless allows us to scale to zero...' }] }]),
            image: 'https://images.unsplash.com/photo-1558494949-efdeb6bf8d71?w=1200'
        },
        {
            id: 'post_t3',
            title: 'Rust vs Go: Performance Benchmark',
            slug: 'rust-vs-go',
            excerpt: 'An in-depth analysis of backend performance for high-throughput systems.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'We benchmarked Rust and Go on typical microservices tasks...' }] }]),
            image: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=1200'
        }
    ];

    for (const p of posts) {
        console.log(`INSERT INTO posts (id, organization_id, type, slug, title, excerpt, content, featured_image, status, author_id, created_at, updated_at, published_at) VALUES ('${p.id}', 'org_tech', 'post', '${p.slug}', '${p.title}', '${p.excerpt}', '${p.content.replace(/'/g, "''")}', '${p.image}', 'published', 'usr_cto', '${NOW}', '${NOW}', '${NOW}');`);
    }

    // 6. Services (Pages)
    const services = [
        {
            id: 'page_s1',
            title: 'Cloud Architecture',
            slug: 'cloud-architecture',
            content: 'We design scalable, resilient cloud infrastructures.',
        },
        {
            id: 'page_s2',
            title: 'Cybersecurity Audits',
            slug: 'cybersecurity',
            content: 'Protect your assets with our comprehensive security vetting.',
        },
        {
            id: 'page_s3',
            title: 'AI Integration',
            slug: 'ai-integration',
            content: 'Leverage LLMs to automate your business processes.',
        }
    ];

    for (const s of services) {
        console.log(`INSERT INTO posts (id, organization_id, type, slug, title, content, status, author_id, created_at, updated_at, published_at) VALUES ('${s.id}', 'org_tech', 'page', '${s.slug}', '${s.title}', '${JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: s.content }] }]).replace(/'/g, "''")}', 'published', 'usr_cto', '${NOW}', '${NOW}', '${NOW}');`);
    }

    // 8. Events
    const events = [
        {
            id: 'evt_1',
            postId: 'post_e1',
            title: 'TechNexus Summit 2025',
            slug: 'technexus-summit-2025',
            content: 'The premier conference for cloud architects and engineering leaders.',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200',
            startDate: '2025-09-15T09:00:00Z',
            endDate: '2025-09-17T17:00:00Z',
            locationType: 'physical',
            locationName: 'Moscone Center, San Francisco',
            isPaid: true
        },
        {
            id: 'evt_2',
            postId: 'post_e2',
            title: 'Global Serverless Hackathon',
            slug: 'serverless-hackathon',
            content: 'Build the next generation of edge apps in 48 hours.',
            image: 'https://images.unsplash.com/photo-1504384308090-c54be3855833?w=1200',
            startDate: '2025-10-10T18:00:00Z',
            endDate: '2025-10-12T18:00:00Z',
            locationType: 'virtual',
            locationName: 'Discord / Twitch',
            isPaid: false
        },
        {
            id: 'evt_3',
            postId: 'post_e3',
            title: 'Rust for Enterprise Workshop',
            slug: 'rust-workshop',
            content: 'Hands-on training for migrating legacy systems to Rust.',
            image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200',
            startDate: '2025-11-05T13:00:00Z',
            endDate: '2025-11-05T16:00:00Z',
            locationType: 'hybrid',
            locationName: 'TechNexus HQ + Zoom',
            isPaid: true
        }
    ];

    for (const e of events) {
        // Create Post
        console.log(`INSERT INTO posts (id, organization_id, type, slug, title, content, featured_image, status, author_id, created_at, updated_at, published_at) VALUES ('${e.postId}', 'org_tech', 'event', '${e.slug}', '${e.title}', '${JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: e.content }] }]).replace(/'/g, "''")}', '${e.image}', 'published', 'usr_cto', '${NOW}', '${NOW}', '${NOW}');`);

        // Create Event Data
        console.log(`INSERT INTO event_data (id, post_id, start_date, end_date, all_day, timezone, location_type, location_name, is_paid, created_at, updated_at) VALUES ('${e.id}', '${e.postId}', '${e.startDate}', '${e.endDate}', 0, 'UTC', '${e.locationType}', '${e.locationName}', ${e.isPaid ? 1 : 0}, '${NOW}', '${NOW}');`);
    }

    // 9. Products
    const products = [
        {
            id: 'prod_1',
            postId: 'post_p1',
            title: 'Enterprise Cloud Starter Kit',
            slug: 'enterprise-cloud-starter',
            content: 'Complete set of templates and scripts for AWS/Azure deployment.',
            image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200',
            price: 999,
            type: 'service',
            stockStatus: 'instock'
        },
        {
            id: 'prod_2',
            postId: 'post_p2',
            title: 'DevOps Handbook 2025',
            slug: 'devops-handbook-2025',
            content: 'The definitive guide to modern CI/CD pipelines.',
            image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200',
            price: 49,
            type: 'virtual', // Downloadable
            stockStatus: 'instock'
        },
        {
            id: 'prod_3',
            postId: 'post_p3',
            title: 'Titan Server Rack Mount',
            slug: 'titan-server-rack',
            content: 'Heavy-duty 42U server rack for high-density data centers.',
            image: 'https://images.unsplash.com/photo-1558494949-efdeb6bf8d71?w=1200',
            price: 199,
            type: 'product', // Physical
            stockStatus: 'instock' // actually should set stock quantity for physical
        }
    ];

    for (const p of products) {
        // Create Post
        console.log(`INSERT INTO posts (id, organization_id, type, slug, title, content, featured_image, status, author_id, created_at, updated_at, published_at) VALUES ('${p.postId}', 'org_tech', 'product', '${p.slug}', '${p.title}', '${JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: p.content }] }]).replace(/'/g, "''")}', '${p.image}', 'published', 'usr_cto', '${NOW}', '${NOW}', '${NOW}');`);

        // Create Product Data
        console.log(`INSERT INTO product_data (id, post_id, price, product_type, stock_status, manage_stock, stock_quantity, created_at, updated_at) VALUES ('${p.id}', '${p.postId}', ${p.price}, '${p.type === 'product' ? 'simple' : 'service'}', '${p.stockStatus}', ${p.type === 'product' ? 1 : 0}, ${p.type === 'product' ? 50 : 0}, '${NOW}', '${NOW}');`);
    }

    // 10. Menus (Admin Sidebar)
    const adminMenu = [
        { label: "Dashboard", icon: "LayoutDashboard", href: "/" },
        {
            label: "Blog",
            icon: "FileText",
            href: "/posts",
            module: "moduleBlog",
            children: [
                { label: "All Posts", href: "/posts" },
                { label: "Settings", href: "/posts/settings" }
            ]
        },
        { label: "Pages", icon: "FolderOpen", href: "/pages" },
        { label: "Media", icon: "Image", href: "/media" },
        { label: "Social", icon: "Send", href: "/tools/social" },
        {
            label: "Catalog",
            icon: "Package",
            href: "/catalog",
            module: "moduleCatalog",
            children: [
                { label: "All Products", href: "/catalog" },
                { label: "Settings", href: "/catalog/settings" }
            ]
        },
        {
            label: "Properties",
            icon: "Home",
            href: "/properties",
            module: "moduleProperties",
            children: [
                { label: "Listings", href: "/properties" },
                { label: "Settings", href: "/properties/settings" }
            ]
        },
        {
            label: "Events",
            icon: "Calendar",
            href: "/events",
            module: "moduleEvents"
        },
        {
            label: "Platform",
            icon: "Shield",
            href: "/platform",
            role: "platform_admin"
        },
        {
            label: "Settings",
            icon: "Settings",
            href: "/settings",
            role: "admin"
        }
    ];

    console.log(`INSERT INTO menus (id, organization_id, name, location, items) VALUES ('menu_admin', 'org_tech', 'Admin Sidebar', 'admin_sidebar', '${JSON.stringify(adminMenu).replace(/'/g, "''")}');`);

    // 7. Options (Site Settings)
    const settings = JSON.stringify({
        siteName: 'TechNexus Solutions',
        tagline: 'Innovating for the Future',
        siteUrl: 'http://tech.ziro.local', // Local Simulate
        language: 'en',
        primaryColor: '#0f172a', // Slate 900
        secondaryColor: '#3b82f6' // Blue 500
    });
    console.log(`INSERT INTO options (organization_id, key, value) VALUES ('org_tech', 'site_settings', '${settings.replace(/'/g, "''")}');`);
}

async function main() {
    const db = createMockDB();
    await seedDemo(db);
}

main().catch(console.error);

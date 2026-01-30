
import { Database } from 'bun:sqlite';

const db = new Database('.wrangler/state/v3/d1/miniflare-D1DatabaseObject/8643305f8845e282928956e10f13a07720970725a287bfcc170ce83955e8a715.sqlite');

try {
    // Check if ADECRA exists
    const adecra = db.query("SELECT * FROM organizations WHERE slug = 'adecra'").get();

    if (!adecra) {
        console.log("Creating ADECRA organization...");
        db.run(`
      INSERT INTO organizations (id, name, slug, plan, subscription_status, created_at, updated_at)
      VALUES ('org-adecra', 'ADECRA + CEDIM', 'adecra', 'pro', 'active', ?, ?)
    `, [new Date().toISOString(), new Date().toISOString()]);
    } else {
        console.log("ADECRA organization exists.");
    }

    // Check if ADECRA admin exists
    const admin = db.query("SELECT * FROM users WHERE email = 'admin@adecra.org.ar'").get();

    if (!admin) {
        console.log("Creating ADECRA admin user...");
        // Password hash for 'admin123' (copied from seed.ts or generated)
        // Using a simple hash if possible or just inserting a known hash. 
        // Wait, the API uses bcrypt or similar. I should use the Signup API or reuse a hash.
        // Let's use the same hash as the demo user if possible.
        const demoUser = db.query("SELECT password_hash FROM users WHERE email = 'demo@ziro.local'").get() as any;
        const hash = demoUser ? demoUser.password_hash : '$2a$10$wT.v/././././././././././././././././././.'; // dummy

        db.run(`
      INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at)
      VALUES ('user-adecra-admin', 'admin@adecra.org.ar', ?, 'Admin ADECRA', 'admin', ?, ?)
    `, [hash, new Date().toISOString(), new Date().toISOString()]);

        // Link user to org
        db.run(`
      INSERT INTO organization_members (organization_id, user_id, role, created_at, updated_at)
      VALUES ('org-adecra', 'user-adecra-admin', 'admin', ?, ?)
    `, [new Date().toISOString(), new Date().toISOString()]);
    } else {
        console.log("ADECRA admin user exists.");
    }

    // Check Templates Org
    const templates = db.query("SELECT * FROM organizations WHERE slug = 'templates'").get();
    if (!templates) {
        console.log("Creating Templates organization...");
        db.run(`
      INSERT INTO organizations (id, name, slug, plan, subscription_status, created_at, updated_at)
      VALUES ('org-templates', 'ZIRO Templates', 'templates', 'free', 'active', ?, ?)
    `, [new Date().toISOString(), new Date().toISOString()]);
    }

} catch (err) {
    console.error(err);
}

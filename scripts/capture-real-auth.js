#!/usr/bin/env node
/**
 * Script para capturar autenticación real de ZIRO
 * Usa Playwright para loguearse y guardar estados válidos
 */

import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const users = [
    { email: 'admin@ziro.local', password: 'admin123', filename: 'admin.json' },
    { email: 'editor@ziro.local', password: 'admin123', filename: 'editor.json' },
    { email: 'viewer@ziro.local', password: 'admin123', filename: 'viewer.json' }
];

async function captureRealAuth() {
    console.log('🔐 Capturando autenticación REAL de ZIRO...');
    
    const browser = await chromium.launch({ 
        headless: false, // visible para debug
        slowMo: 500 
    });
    
    for (const user of users) {
        console.log(`\n📝 Procesando: ${user.email}`);
        
        const context = await browser.newContext();
        const page = await context.newPage();
        
        try {
            // Ir a login
            await page.goto('http://localhost:3000/login');
            await page.waitForLoadState('networkidle');
            
            // Llenar formulario
            await page.fill('input[type="email"], input[placeholder*="email"]', user.email);
            await page.fill('input[type="password"], input[placeholder*="password"]', user.password);
            
            // Click login
            await page.click('button[type="submit"], button:has-text("Sign"), button:has-text("Ingresar")');
            
            // Esperar redirect y verificar
            await page.waitForURL('http://localhost:3000/', { timeout: 10000 });
            
            // Capturar estado REAL
            const authFile = path.join(__dirname, 'e2e/.auth', user.filename);
            await context.storageState({ path: authFile });
            
            console.log(`✅ Guardado: ${authFile}`);
            
            // Mostrar contenido para verificar
            const fs = await import('fs/promises');
            const content = await fs.readFile(authFile, 'utf-8');
            console.log(`📄 Contenido: ${content.substring(0, 200)}...`);
            
        } catch (error) {
            console.error(`❌ Error con ${user.email}:`, error.message);
        } finally {
            await context.close();
        }
    }
    
    await browser.close();
    console.log('\n🎉 Autenticación capturada exitosamente!');
}

captureRealAuth().catch(console.error);

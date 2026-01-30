import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(__dirname, '../.project');
const SPRINTS_DIR = path.join(PROJECT_DIR, 'sprints');
const STATE_FILE = path.join(PROJECT_DIR, 'STATE.md');

// Configuration
const STATUS_ICONS = {
    active: '🔵',
    pending: '⚪',
    completed: '✅',
    blocked: '🔴'
};

function getSprintFiles() {
    if (!fs.existsSync(SPRINTS_DIR)) return [];
    return fs.readdirSync(SPRINTS_DIR)
        .filter(f => f.match(/^SPRINT-\d+\.md$/))
        .sort();
}

function parseSprint(filename) {
    const content = fs.readFileSync(path.join(SPRINTS_DIR, filename), 'utf-8');

    // Extract Metadata
    const nameMatch = content.match(/^# (?:🔴|🟠|🟡|🟢) (.*)$/m);
    const statusMatch = content.match(/> \*\*Estado:\*\* (?:.*) (.*)  $/m);

    // Count tasks
    const tasks = (content.match(/- \[[ \]x/]\]/g) || []).length;
    const completed = (content.match(/- \[x\]/g) || []).length;
    const inProgress = (content.match(/- \[\/\]/g) || []).length;

    let status = 'pending';
    if (content.includes('Estado:** 🔵 Activo')) status = 'active';
    if (content.includes('Estado:** ✅ Completado')) status = 'completed';

    return {
        id: filename.replace('.md', '').replace('SPRINT-', 'S'),
        name: nameMatch ? nameMatch[1].trim() : filename,
        statusRaw: statusMatch ? statusMatch[1].trim() : 'Unknown',
        status,
        tasks,
        completed,
        inProgress,
        progress: tasks > 0 ? Math.round((completed / tasks) * 100) : 0
    };
}

function generateStateFile(sprints) {
    const activeSprint = sprints.find(s => s.status === 'active') || sprints[0];
    const totalTasks = sprints.reduce((acc, s) => acc + s.tasks, 0);
    const totalCompleted = sprints.reduce((acc, s) => acc + s.completed, 0);
    const totalProgress = Math.round((totalCompleted / totalTasks) * 100) || 0;

    const now = new Date().toISOString();

    let md = `# 🔴 Estado Actual del Proyecto\n\n`;
    md += `> **Fuente de verdad** - Gestionado automáticamente por \`npm run project:status\`\n\n`;

    // STATUS TABLE
    md += `## 📍 Posición Actual\n\n`;
    md += `| Campo | Valor |\n`;
    md += `|-------|-------|\n`;
    md += `| **Sprint Activo** | ${activeSprint.name} |\n`;
    md += `| **Progreso Sprint** | ${activeSprint.progress}% (${activeSprint.completed}/${activeSprint.tasks}) |\n`;
    md += `| **Progreso Total** | ${totalProgress}% (${totalCompleted}/${totalTasks} tareas) |\n`;
    md += `| **Última Actualización** | ${now} |\n\n`;

    // SPRINT TABLE
    md += `## 📊 Progreso de Sprints\n\n`;
    md += `| ID | Nombre | Tareas | Progreso | Estado |\n`;
    md += `|----|--------|--------|----------|--------|\n`;

    for (const s of sprints) {
        const icon = STATUS_ICONS[s.status] || '⚪';
        // Add visual bar for progress
        const barLength = 10;
        const filled = Math.round((s.progress / 100) * barLength);
        const bar = '█'.repeat(filled) + '░'.repeat(barLength - filled);

        md += `| ${s.id} | ${s.name} | ${s.tasks} | \`${bar}\` ${s.progress}% | ${icon} ${s.statusRaw} |\n`;
    }

    md += `\n**Total:** ${totalTasks} tareas | **Completadas:** ${totalCompleted} | **Pendientes:** ${totalTasks - totalCompleted}\n\n`;

    // ACTIVE SPRINT DETAILS
    if (activeSprint) {
        md += `## 🎯 Foco Actual (${activeSprint.name})\n\n`;
        try {
            const content = fs.readFileSync(path.join(SPRINTS_DIR, `SPRINT-${activeSprint.id.replace('S', '')}.md`), 'utf-8');
            // Extract tasks section roughly (this is a simple parser, can be improved)
            const lines = content.split('\n');
            let inTasks = false;
            let tasksList = [];

            for (const line of lines) {
                if (line.trim().startsWith('## 📋 Tareas')) { inTasks = true; continue; }
                if (line.trim().startsWith('## ✅ Criterios')) { inTasks = false; break; }

                // Capture task headers
                if (inTasks && line.trim().startsWith('### ')) {
                    const taskName = line.replace('### ', '').trim();
                    // Find next checklist item state
                    tasksList.push({ name: taskName, state: '[ ]' }); // defaults
                }
            }

            // Simple manual list for now as parsing full md structure is complex efficiently
            // We will just point to the file
            md += `> Ver detalles completos en [${activeSprint.id}](./sprints/SPRINT-${activeSprint.id.replace('S', '')}.md)\n\n`;
        } catch (e) {
            md += `_Error leyendo detalles del sprint_\n\n`;
        }
    }

    md += `## ⚠️ Notas Importantes\n\n`;
    md += `> [!IMPORTANT]\n`;
    md += `> Ejecuta \`npm run project:status\` después de marcar tareas como completadas para actualizar este archivo.\n\n`;

    md += `--- \n\n`;
    md += `*Generado automáticamente por scripts/project-status.mjs*`;

    fs.writeFileSync(STATE_FILE, md);
    console.log(`✅ STATE.md updated successfully!`);
    console.log(`   Sprint: ${activeSprint.name}`);
    console.log(`   Progress: ${totalProgress}%`);
}

// Main
try {
    console.log('🔄 Updating Project State...');
    const files = getSprintFiles();
    const sprints = files.map(parseSprint);
    generateStateFile(sprints);
} catch (error) {
    console.error('❌ Error updating state:', error);
    process.exit(1);
}

const fs = require('fs');
const path = require('path');

const rootDir = 'C:/Freelance/3d-vr-training';
const dirs = ['hooks', 'store', 'types', 'components', 'app'];
const extensions = ['.ts', '.tsx', '.css', '.json'];

let output = '# Project Full Code Backup\n\n';

function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else if (extensions.includes(path.extname(fullPath))) {
            const relative = path.relative(rootDir, fullPath);
            const content = fs.readFileSync(fullPath, 'utf8');
            const lang = path.extname(fullPath) === '.tsx' ? 'tsx' : 
                         path.extname(fullPath) === '.ts' ? 'typescript' : 
                         path.extname(fullPath) === '.css' ? 'css' : 'json';
            
            output += `## 📄 ${relative}\n\`\`\`${lang}\n${content}\n\`\`\`\n\n---\n\n`;
        }
    }
}

dirs.forEach(d => {
    const p = path.join(rootDir, d);
    if (fs.existsSync(p)) walk(p);
});

// Add package.json
const pkgPath = path.join(rootDir, 'package.json');
if (fs.existsSync(pkgPath)) {
    const pkgContent = fs.readFileSync(pkgPath, 'utf8');
    output += `## 📄 package.json\n\`\`\`json\n${pkgContent}\n\`\`\`\n`;
}

fs.writeFileSync(path.join(rootDir, 'data.md'), output);
console.log('data.md created successfully');

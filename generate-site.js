const fs = require('fs');
const path = require('path');

const talksDataPath = path.join(__dirname, 'talks.json');
const htmlTemplatePath = path.join(__dirname, 'src', 'index.html');
const cssPath = path.join(__dirname, 'src', 'style.css');
const jsPath = path.join(__dirname, 'src', 'script.js');
const outputPath = path.join(__dirname, 'public', 'index.html');

// Ensure the public directory exists
if (!fs.existsSync(path.join(__dirname, 'public'))) {
    fs.mkdirSync(path.join(__dirname, 'public'));
}

function generateSite() {
    // 1. Read data and templates
    const talks = JSON.parse(fs.readFileSync(talksDataPath, 'utf8'));
    let htmlTemplate = fs.readFileSync(htmlTemplatePath, 'utf8');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    const jsContent = fs.readFileSync(jsPath, 'utf8');

    // Inject talks data into the JavaScript content
    const talksDataInjection = `window.talksData = ${JSON.stringify(talks)};
`;
    const finalJsContent = talksDataInjection + jsContent;

    // Inject CSS and JS into the HTML template
    htmlTemplate = htmlTemplate.replace(
        '<style id="inlined-css"></style>',
        `<style>${cssContent}</style>`
    );
    htmlTemplate = htmlTemplate.replace(
        '<script id="inlined-js"></script>',
        `<script>${finalJsContent}</script>`
    );
    
    // Write the final HTML file
    fs.writeFileSync(outputPath, htmlTemplate, 'utf8');

    console.log(`Successfully generated event website at ${outputPath}`);
}

generateSite();

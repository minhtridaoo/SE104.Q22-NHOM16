const fs = require('fs');
const path = require('path');

function removeComments(code) {
  // Regex to remove single line and multi-line comments. 
  // Note: this is a simple regex and might fail on strings containing // or /*, but for simple React components it usually works.
  let noComments = code.replace(/\/\*[\s\S]*?\*\//g, '');
  noComments = noComments.replace(/([^:]|^)\/\/.*/g, '$1');
  
  // Clean up multiple empty lines
  noComments = noComments.replace(/\n\s*\n\s*\n/g, '\n\n');
  return noComments;
}

const files = [
  'src/app/pages/agencies/NewAgency.tsx',
  'src/app/pages/agencies/SearchAgency.tsx',
  'src/app/pages/transactions/ExportReceipt.tsx',
  'src/app/pages/transactions/ImportReceipt.tsx',
  'src/app/pages/transactions/PaymentReceipt.tsx',
  'src/app/pages/Settings.tsx'
];

files.forEach(file => {
  const fullPath = path.join(__dirname, 'frontend', file);
  if (fs.existsSync(fullPath)) {
    const code = fs.readFileSync(fullPath, 'utf8');
    const cleaned = removeComments(code);
    fs.writeFileSync(fullPath, cleaned, 'utf8');
    console.log(`Cleaned ${file}`);
  }
});

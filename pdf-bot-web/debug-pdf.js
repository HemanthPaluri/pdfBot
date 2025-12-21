const pdf = require('pdf-parse');
console.log('typeof pdf:', typeof pdf);
console.log('Is function?', typeof pdf === 'function');
if (typeof pdf === 'function') {
    console.log('Excellent.');
} else {
    console.log('Keys:', Object.keys(pdf));
}

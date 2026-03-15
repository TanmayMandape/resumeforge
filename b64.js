const fs = require('fs');
const b64 = Buffer.from('rzp_live_SOdqtElAI6ksRW:TwgRdUCCE6z5eLpIAUAyUNck').toString('base64');
fs.writeFileSync('b64.txt', b64);

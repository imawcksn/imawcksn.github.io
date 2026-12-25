import {serve} from './lab.mjs';await serve(+process.argv[2]||4180);console.log('http://127.0.0.1:'+(process.argv[2]||4180));

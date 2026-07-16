const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: ( req, file, cb ) => {
        
        // extraction ng details for directory creation
        const { department, division, firstName, lastName } = req.body;
        const safeName = `${firstName}_${lastName}`.toLowerCase().replace(/\s+/g, '_');

        // path kung saan ilalagay yung images
        const uploadPath = path.join(__dirname, '../../..', 'ai_service', 'dataset', department, division, safeName);
        
        // gawa ng folder
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // wara man ini, pag gibo lang ki unique file names based sa timestamp.
        cb(null, `${Date.now()}_${file.originalname}`);
    }
});

// pang configure lang to ng multer kung hanggang ilan ang pwedeng ma-accept na images.
const MulterMiddleware = multer({ storage: storage }).array('employee_photos', 20);

module.exports = MulterMiddleware;
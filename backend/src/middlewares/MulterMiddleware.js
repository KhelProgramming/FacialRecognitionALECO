const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: ( req, file, cb ) => {
        
        // --- NEW: Extract ONLY the companyId (Employee ID) ---
        const { companyId } = req.body;
        
        // Safety check: remove accidental spaces and make it uppercase (e.g., "CORPLAN-00006")
        const safeId = companyId.trim().toUpperCase();

        // --- NEW: Flat path structure! No more departments, divisions, or names. ---
        // Result: ai_service/dataset/CORPLAN-00006
        const uploadPath = path.join(__dirname, '../../..', 'ai_service', 'dataset', safeId);
        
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
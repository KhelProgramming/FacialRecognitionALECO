const express = require('express');
const { PrismaClient } = require('@prisma/client');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { Server } = require('socket.io');

const AuthRoutes = require('./routes/AuthRoutes');
const AttendanceRoutes = require('./routes/AttendanceRoutes');
const employeeRoutes = require('./routes/EmployeeRoutes');

const app = express();
const prisma = new PrismaClient();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

app.set('io', io);

// --- THE TRANSIT BRAIN MEMORY ---
const activeTransits = new Map();

// THE FIX: The 6:00 AM Daily Reset
setInterval(() => {
  const now = new Date();
  // Check if it is exactly 6:00 AM (runs once per minute)
  if (now.getHours() === 6 && now.getMinutes() === 0) {
    console.log("[SYSTEM] 6:00 AM Daily Reset executing. Clearing all lobbies.");
    activeTransits.forEach((_, personId) => {
      io.emit('transit_end', { id: personId }); // Tell React to clear the UI
    });
    activeTransits.clear();
  }
}, 60000); // Check every 60 seconds

io.on('connection', (socket) => {
  console.log(`[WEBSOCKET] React Dashboard connected: ${socket.id}`);

  socket.on('camera_detect', async (data) => {
    const { fullName, cameraLocation } = data;
    const personId = fullName.toLowerCase().replace(/\s+/g, '_');
    const currentTime = Date.now();

    // SCENARIO A: They are in the Lobby already!
    if (activeTransits.has(personId)) {
      const transit = activeTransits.get(personId);

      // Did they hit the OTHER camera? Confirm Transit!
      if (transit.source !== cameraLocation) {
        activeTransits.delete(personId);
        
        const direction = transit.source === 'OUTER' ? 'IN' : 'OUT';
        io.emit('transit_end', { id: personId }); // Tell React UI to clear them

        try {
          const nameParts = fullName.split(' ');
          const firstName = nameParts[0];
          const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

          const employee = await prisma.employee.findFirst({
            where: {
              firstName: { contains: firstName, mode: 'insensitive' },
              lastName: { contains: lastName, mode: 'insensitive' },
              isActive: true
            }
          });

          if (employee) {
            const newLog = await prisma.attendanceLog.create({
              data: {
                employee_id: employee.id,
                direction: direction 
              }
            });

            const uiLog = {
              id: newLog.id,
              name: `${employee.firstName} ${employee.lastName}`,
              department: employee.department,
              division: employee.division,
              time: new Date(newLog.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              direction: direction
            };
            io.emit('new_detection', uiLog);
            console.log(`[TRANSIT CONFIRMED] ${fullName} successfully headed ${direction}`);
          }
        } catch (error) {
          console.error("[DB ERROR] Failed to save transit:", error);
        }
      } 
      // SCENARIO B: They are lingering at the SAME camera (e.g. signing a paper)
      else {
        // THE FIX: Keep them fresh! Update their timestamp so they stay at the top of the UI
        transit.lastSeen = currentTime;
        io.emit('transit_start', { 
          id: personId, 
          name: fullName, 
          source: cameraLocation === 'OUTER' ? 'Outer Camera' : 'Inner Camera',
          lastSeen: currentTime
        });
      }
    } 
    // SCENARIO C: First time we see them, put them in Lobby indefinitely
    else {
      console.log(`[TRANSIT STARTED] ${fullName} detected at ${cameraLocation}`);
      
      const newTransit = {
        id: personId,
        name: fullName,
        source: cameraLocation,
        lastSeen: currentTime
      };
      
      activeTransits.set(personId, newTransit);
      
      io.emit('transit_start', { 
        id: personId, 
        name: fullName, 
        source: cameraLocation === 'OUTER' ? 'Outer Camera' : 'Inner Camera',
        lastSeen: currentTime
      });
    }
  });

  socket.on('disconnect', () => {
    console.log(`[WEBSOCKET] React Dashboard disconnected: ${socket.id}`);
  });
});

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const { department, division, firstName, lastName } = req.body;
        const safeName = `${firstName}_${lastName}`.toLowerCase().replace(/\s+/g, '_');
        const uploadPath = path.join(__dirname, '..', 'ai_service', 'dataset', department, division, safeName);
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}_${file.originalname}`);
    }
});

// THE FIX: Increased the array limit from 10 to 20
const upload = multer({ storage: storage }).array('employee_photos', 20);

app.post('/api/employees/register', async (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            // THE FIX: Gracefully catch the Multer file limit error
            if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                return res.status(400).json({ error: "Too many files! Please upload a maximum of 20 images." });
            }
            console.error(err);
            return res.status(500).json({ error: "File upload failed." });
        }
        
        const { companyId, department, division, firstName, middleName, lastName, position } = req.body;
        
        try {
            const newEmployee = await prisma.employee.create({
                data: { companyId, firstName, middleName: middleName || null, lastName, department, division, position }
            });
            console.log(`\n[SUCCESS] Registered ${firstName} ${lastName} and successfully created image folder!`);
            res.status(200).json({ message: "Employee registered and images saved!", employee: newEmployee });
        } catch (dbError) {
            console.error("[ERROR] Database save failed:", dbError);
            res.status(500).json({ error: "Could not save to database." });
        }
    });
});

app.use('/api/admin', AuthRoutes);
app.use('/api/attendance', AttendanceRoutes);
app.use('/api/employees', employeeRoutes);

const PORT = 3000;
server.listen(PORT, () => console.log(`\n[READY] Node.js Gateway & WebSockets listening on port ${PORT}!`));
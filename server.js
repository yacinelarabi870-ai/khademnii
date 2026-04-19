const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const loki = require('lokijs');
const path = require('path');

const app = express();
const PORT = 3000;

// إعداد قاعدة البيانات
const db = new loki('khademni.db', {
    autoload: true,
    autoloadCallback: databaseInitialize,
    autosave: true, 
    autosaveInterval: 4000
});

function databaseInitialize() {
    if (!db.getCollection("jobs")) db.addCollection("jobs");
    if (!db.getCollection("users")) db.addCollection("users");
}

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// --- المسارات (Routes) ---

// 1. تسجيل مستخدم جديد
app.post('/api/auth/register', (req, res) => {
    const users = db.getCollection("users");
    const { email, password, name, role } = req.body;
    
    const existingUser = users.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "الإيميل مسجل مسبقاً" });

    // إضافة الـ role لبيانات المستخدم المستحدث
    const newUser = users.insert({ 
        email, 
        password, 
        name, 
        role: role || 'worker' 
    });

    res.status(201).json({ 
        message: "تم التسجيل بنجاح", 
        user: { name: newUser.name, email: newUser.email, role: newUser.role } 
    });
});

// 2. تسجيل الدخول
app.post('/api/auth/login', (req, res) => {
    const users = db.getCollection("users");
    const { email, password } = req.body;
    
    const user = users.findOne({ email, password });
    if (!user) return res.status(401).json({ message: "الإيميل أو كلمة المرور خاطئة" });

    res.json({ 
        message: "تم الدخول بنجاح", 
        user: { 
            name: user.name, 
            email: user.email, 
            role: user.role 
        } 
    });
});

// 3. جلب الوظائف
app.get('/api/jobs', (req, res) => {
    const jobs = db.getCollection("jobs");
    res.json(jobs.chain().simplesort('$loki', true).data());
});

// 4. إضافة وظيفة
app.post('/api/jobs', (req, res) => {
    const jobs = db.getCollection("jobs");
    const { title, company, location, type, description, salary } = req.body;
    
    const newJob = jobs.insert({ 
        title, 
        company, 
        location, 
        type, 
        description, 
        salary,
        createdAt: new Date()
    });
    
    res.status(201).json({ message: "تمت إضافة الوظيفة بنجاح", job: newJob });
});

app.listen(PORT, () => {
    console.log("========================================");
    console.log(`✅ السيرفر الاحترافي يعمل الآن!`);
    console.log(`🔗 الرابط: http://localhost:${PORT}`);
    console.log("========================================");
});
const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const setAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // Update 'Muthu' to admin
        const res = await User.updateOne({ name: 'Muthu' }, { $set: { role: 'admin' } });
        console.log('Update Result for Muthu:', res);

        // Also update M.MUTHUSELVAM just in case
        const res2 = await User.updateOne({ name: 'M.MUTHUSELVAM' }, { $set: { role: 'admin' } });
        console.log('Update Result for M.MUTHUSELVAM:', res2);

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

setAdmin();

require('dotenv').config();

const app = require('./src/app');
const db = require('./src/config/db');

const PORT = process.env.PORT || 62583;

async function startServer() {
    try {
        const connection = await db.getConnection();

        console.log('DATABASE CONNECTION SUCCESS');

        connection.release();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error('DATABASE CONNECTION FAILED');
        console.error('Error Code:', error.code);
        console.error('Error Message:', error.message);

        process.exit(1);
    }
}

startServer();

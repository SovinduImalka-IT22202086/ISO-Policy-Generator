// Load environment variables first
require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./config/database');

const port = process.env.PORT || 5000;

async function start(){
	try{
		await connectDB();
	} catch (err) {
		// connectDB now returns instead of throwing in dev, but keep a guard here
		console.warn('Database connect reported an error; continuing in degraded mode');
	}
	app.listen(port, () => console.log(`Server listening on port ${port}`));
}

start();

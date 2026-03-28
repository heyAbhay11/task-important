import "dotenv/config";
import app from './app.js';
import connectToDb from './src/config/database.js';


const PORT = 3000 || 5000;

connectToDb()


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

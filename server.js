import connectDB from './Utils/Connect.js';
import { app } from './app.js';
const port = 4000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`MongoDB connected Server is running at port ${port}`);
    });
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err);
  });



app.get('/', (req, res) => {
  res.send('Hello World!');
});

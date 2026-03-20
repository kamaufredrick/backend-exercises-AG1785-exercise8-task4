import app from './app.js';
import mongoose from 'mongoose';

// Render provides a dynamic port; locally it defaults to 3000
const PORT = process.env.PORT || 3000;

// THE SECURITY CHANGE: No hardcoded connection string here.
// It pulls it from the environment variables you set in the Render dashboard.
const URI = process.env.MONGODB_URI;

if (!URI) {
  console.error('❌ ERROR: MONGODB_URI is not defined in Environment Variables!');
  console.error('Please add MONGODB_URI to your Render/GitLab environment settings.');
  process.exit(1); 
}

mongoose.connect(URI)
  .then(() => {
    console.log('✅ Connected to MongoDB Production Database');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('❌ Connection Error:', err.message);
    process.exit(1);
  });
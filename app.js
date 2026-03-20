import express from 'express';
import session from 'express-session';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import dns from 'node:dns';

// Models & Routes
import albumRoutes from './routes/albums.js';
import User from './models/User.js';
import { errorHandler } from './middleware/errorHandler.js';

dns.setDefaultResultOrder('ipv4first');

const app = express();

// --- MIDDLEWARE ---
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));

// 1. Session Configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'exercise7_secret', 
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Set to true if using HTTPS/Production with SSL
    httpOnly: true, 
    maxAge: 1000 * 60 * 60 // 1 hour
  }
}));

// 2. Passport Initialization
app.use(passport.initialize());
app.use(passport.session());

// 3. Passport Local Strategy Configuration
passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return done(null, false, { message: 'Incorrect email.' });
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return done(null, false, { message: 'Incorrect password.' });
    
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

// 4. Passport Session Serialization
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// --- AUTH ROUTES ---
app.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, passwordConfirmation, role } = req.body;
    if (password !== passwordConfirmation) throw new Error("Passwords don't match");
    const user = new User({ name, email, password, role: role || 'user' });
    await user.save();
    res.status(201).json({ message: 'Registered successfully' });
  } catch (error) {
    next(error);
  }
});

app.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ error: info.message });
    
    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.json({ 
        message: 'Logged in successfully', 
        user: { name: user.name, role: user.role } 
      });
    });
  })(req, res, next);
});

app.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy();
    res.json({ message: 'Logged out' });
  });
});

// --- ALBUM ROUTES ---
app.use('/albums', albumRoutes);

// --- ERROR HANDLING ---
app.use(errorHandler);

export default app;
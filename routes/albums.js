import express from 'express';
import mongoose from 'mongoose';
import { 
  getAllAlbums, 
  getAlbumById, 
  createAlbum, 
  updateAlbum, 
  deleteAlbum 
} from '../controllers/albums.js';

const router = express.Router();

// Middleware: Logged in check
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: 'Please log in' });
};

// Middleware: Ownership or Admin check
const canModifyAlbum = async (req, res, next) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Please log in' });

  try {
    const Album = mongoose.model('Album');
    const album = await Album.findById(req.params.id);
    if (!album) return res.status(404).json({ error: 'Album not found' });

    // ADMIN or OWNER can modify
    const isAdmin = req.user.role === 'admin';
    const isOwner = album.user && album.user.toString() === req.user._id.toString();

    if (isAdmin || isOwner) return next();

    res.status(403).json({ error: 'Forbidden: You do not own this album' });
  } catch (err) {
    next(err);
  }
};

router.get('/', getAllAlbums);
router.get('/:id', getAlbumById);
router.post('/', ensureAuthenticated, createAlbum);
router.put('/:id', canModifyAlbum, updateAlbum);
router.delete('/:id', canModifyAlbum, deleteAlbum);

export default router;
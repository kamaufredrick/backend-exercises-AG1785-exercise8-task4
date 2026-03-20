import mongoose from 'mongoose';
import { NotFoundError, BadRequestError } from '../middleware/errorClasses.js';

const ACCEPTABLE_GENRES = ['Rock', 'Pop', 'Jazz', 'Hip Hop', 'Classical', 'Electronic', 'Blues', 'Metal', 'Country'];

// --- Updated Schema Definition ---
const albumSchema = new mongoose.Schema({
  artist: { type: String, required: true, minlength: 3, maxlength: 50, trim: true },
  title: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 50,
    trim: true,
    validate: {
      validator: async function(value) {
        const album = await this.constructor.findOne({ artist: this.artist, title: value });
        if (album && (!this._id || album._id.toString() !== this._id.toString())) return false;
        return true;
      },
      message: 'An album with this artist and title already exists.'
    }
  },
  year: { type: Number, required: true, min: 1900 },
  genre: { type: String, required: true, enum: ACCEPTABLE_GENRES },
  tracks: { type: Number, required: true, min: 1, max: 100 },
  // NEW: Reference to the User who created it
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { toJSON: { virtuals: true }, toObject: { virtuals: true } });

albumSchema.virtual('ageInYears').get(function() {
  return new Date().getFullYear() - this.year;
});

albumSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
  }
});

const Album = mongoose.model('Album', albumSchema);

// --- Updated Controller Actions ---

export async function getAllAlbums(req, res, next) {
  try {
    let queryObject = {};
    // ... (filtering logic remains same as your original)
    const albums = await Album.find(queryObject).sort('-year').exec();
    res.json(albums);
  } catch (error) {
    next(error);
  }
}

export async function getAlbumById(req, res, next) {
  try {
    const album = await Album.findById(req.params.id).populate('user', 'name email');
    if (!album) throw new NotFoundError('Album not found');
    res.json(album);
  } catch (error) {
    next(error);
  }
}

export async function createAlbum(req, res, next) {
  try {
    // UPDATED: Automatically attach the logged-in user's ID
    const albumData = { ...req.body, user: req.user._id };
    const newAlbum = await Album.create(albumData);
    res.status(201).json(newAlbum);
  } catch (error) {
    next(new BadRequestError(error.message));
  }
}

export async function updateAlbum(req, res, next) {
  try {
    const album = await Album.findById(req.params.id);
    if (!album) throw new NotFoundError('Album not found');
    Object.assign(album, req.body);
    await album.save();
    res.json(album);
  } catch (error) {
    next(error);
  }
}

export async function deleteAlbum(req, res, next) {
  try {
    const deleted = await Album.findByIdAndDelete(req.params.id);
    if (!deleted) throw new NotFoundError('Album not found');
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
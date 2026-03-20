import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import User from '../models/User.js';
import testData from './data.json';

// Ensure the Album model is registered
import '../controllers/albums.js'; 
const Album = mongoose.model('Album');

describe('Album API Integration Tests', () => {
  let testUser;
  let agent;

  // INCREASED TIMEOUT to 30 seconds for slow connections
  beforeAll(async () => {
    const TEST_URI = 'mongodb+srv://AG1785:Kianganga2024@exercise3.simq9ey.mongodb.net/musicDB_test?retryWrites=true&w=majority';
    await mongoose.connect(TEST_URI);
    
    agent = request.agent(app);

    await User.deleteMany({});
    testUser = await User.create({
      name: 'Test Admin',
      email: 'test@test.com',
      password: 'password123',
      role: 'admin'
    });

    await agent
      .post('/login')
      .send({ email: 'test@test.com', password: 'password123' });
  }, 30000); // 30 second timeout for the initial connection

  afterAll(async () => {
    // Only drop if we actually connected
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Album.deleteMany({});
    const albumsWithUser = testData.map(album => ({ 
      ...album, 
      user: testUser._id 
    }));
    await Album.insertMany(albumsWithUser);
  });

  it('Task 1: should return the exact number of albums', async () => {
    const response = await request(app).get('/albums');
    expect(response.status).toBe(200);
    expect(response.body.length).toBe(testData.length);
  });

  it('Task 2: should add a new album successfully and increase count', async () => {
    const newAlbum = {
      artist: 'Pink Floyd',
      title: 'The Dark Side of the Moon',
      year: 1973,
      genre: 'Rock',
      tracks: 10
    };
    const response = await agent.post('/albums').send(newAlbum);
    expect(response.status).toBe(201);
    const allAlbums = await request(app).get('/albums');
    expect(allAlbums.body.length).toBe(testData.length + 1);
  });

  it('Task 3: should delete an album successfully and decrease count', async () => {
    const albumToDelete = await Album.findOne({ title: 'OK Computer' });
    const id = albumToDelete._id.toString();

    const response = await agent.delete(`/albums/${id}`);
    expect(response.status).toBe(204);

    const checkDeleted = await Album.findById(id);
    expect(checkDeleted).toBeNull();

    const allAlbums = await request(app).get('/albums');
    expect(allAlbums.body.length).toBe(testData.length - 1);
  });

  it('Task 3: should return 404 when attempting to delete a non-existent album', async () => {
    const fakeId = new mongoose.Types.ObjectId(); 
    const response = await agent.delete(`/albums/${fakeId}`);
    expect(response.status).toBe(404);
  });
});
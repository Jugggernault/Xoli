import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGO_URL!

if (!MONGODB_URI) {
  throw new Error('Please define the MONGO_URL environment variable inside .env')
}

console.log('🔗 Connecting to MongoDB:', MONGODB_URI)

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

async function dbConnect() {
  // Force new connection if we're in development
  if (process.env.NODE_ENV === 'development') {
    cached.conn = null
    cached.promise = null
  }

  if (cached.conn) {
    console.log('✅ Using cached MongoDB connection')
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    }

    console.log('🔄 Creating new MongoDB connection...')
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ MongoDB connected successfully to database:', mongoose.connection.db?.databaseName || 'unknown')
      return mongoose
    })
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    console.error('❌ MongoDB connection error:', e)
    throw e
  }

  return cached.conn
}

export default dbConnect 
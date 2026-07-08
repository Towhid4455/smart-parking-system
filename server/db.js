import bcrypt from 'bcryptjs'
import { LowSync } from 'lowdb'
import { JSONFileSync } from 'lowdb/node'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbPath = path.join(__dirname, 'park.json')

const adapter = new JSONFileSync(dbPath)
const db = new LowSync(adapter, { users: [], slots: [], bookings: [], records: [], sessions: [] })
db.read()

db.data.users ||= []
db.data.slots ||= []
db.data.bookings ||= []
db.data.records ||= []
db.data.sessions ||= []

const isHashedPassword = (password) => typeof password === 'string' && /^\$2[aby]\$/.test(password)
let updatedLegacyPassword = false

db.data.users.forEach((user) => {
  if (user.password && !isHashedPassword(user.password)) {
    user.password = bcrypt.hashSync(user.password, 10)
    updatedLegacyPassword = true
  }
  // ensure all users have wallet field for backward compatibility
  if (user.wallet === undefined) {
    user.wallet = user.role === 'admin' ? 1000 : 0
    updatedLegacyPassword = true
  }
})

if (db.data.users.length === 0) {
  const memberSince = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  db.data.users.push({
    id: 1,
    username: 'admin',
    email: 'admin@smartpark.com',
    password: bcrypt.hashSync('admin123', 10),
    memberSince,
    role: 'admin',
    wallet: 1000,
  })
  db.data.users.push({
    id: 2,
    username: 'guest',
    email: 'guest@smartpark.com',
    password: bcrypt.hashSync('guest123', 10),
    memberSince,
    role: 'user',
    wallet: 0,
  })
}

if (db.data.slots.length === 0) {
  db.data.slots.push(
    {
      id: 'A1',
      size: 'Large',
      location: 'Ground Floor',
      status: 'Available',
      image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: 'B2',
      size: 'Medium',
      location: 'Basement',
      status: 'Available',
      image: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: 'C3',
      size: 'Small',
      location: 'Upper Deck',
      status: 'Available',
      image: 'https://images.unsplash.com/photo-1514373941175-70f23247eda5?auto=format&fit=crop&q=80&w=200',
    }
  )
}

db.write()

export default db

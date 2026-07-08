import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import db from './db.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

const safeUser = (row) => {
  if (!row) return null
  const { password, ...user } = row
  // ensure wallet is always included
  if (user.wallet === undefined) user.wallet = 0
  return user
}

const createSession = (userId) => {
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 hour
  db.data.sessions.push({ token, userId: Number(userId), createdAt: new Date().toISOString(), expiresAt })
  db.write()
  return token
}

const getSession = (token) => {
  const session = db.data.sessions.find((sessionItem) => sessionItem.token === token)
  if (!session) return null
  if (new Date(session.expiresAt) <= new Date()) {
    db.data.sessions = db.data.sessions.filter((sessionItem) => sessionItem.token !== token)
    db.write()
    return null
  }
  return session
}

const getUserFromToken = (token) => {
  const session = getSession(token)
  if (!session) return null
  return db.data.users.find((user) => user.id === session.userId)
}

const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  const token = authHeader.replace('Bearer ', '').trim()
  const user = getUserFromToken(token)
  if (!user) {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' })
  }

  req.user = user
  next()
}

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  const token = authHeader.replace('Bearer ', '').trim()
  const user = getUserFromToken(token)
  if (!user) {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }

  req.user = user
  next()
}

const getUserByIdentifier = (identifier) => {
  const normalized = identifier.trim().toLowerCase()
  return db.data.users.find(
    (user) => user.username.toLowerCase() === normalized || user.email.toLowerCase() === normalized
  )
}

app.get('/api/slots', (req, res) => {
  res.json({ slots: db.data.slots })
})

app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body || {}
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email, and password are required.' })
  }

  const normalizedUsername = username.trim().toLowerCase()
  const normalizedEmail = email.trim().toLowerCase()

  if (db.data.users.some((user) => user.username.toLowerCase() === normalizedUsername || user.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ message: 'A user with this username or email already exists.' })
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const memberSince = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  const nextId = db.data.users.length > 0 ? Math.max(...db.data.users.map((user) => user.id)) + 1 : 1

  const newUser = {
    id: nextId,
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    memberSince,
    role: 'user',
    wallet: 0,
  }
  db.data.users.push(newUser)
  db.write()

  const token = createSession(newUser.id)
  res.status(201).json({ user: safeUser(newUser), token })
})

app.post('/api/auth/login', async (req, res) => {
  const { identifier, password } = req.body || {}
  if (!identifier || !password) {
    return res.status(400).json({ message: 'Username/email and password are required.' })
  }

  const user = getUserByIdentifier(identifier)
  if (!user) {
    return res.status(401).json({ message: 'Identifier not found.', code: 'INVALID_IDENTIFIER' })
  }

  let isValid = await bcrypt.compare(password, user.password)
  if (!isValid) {
    if (password === user.password) {
      user.password = await bcrypt.hash(password, 10)
      db.write()
      isValid = true
    }
  }

  if (!isValid) {
    return res.status(401).json({ message: 'Incorrect password.', code: 'INVALID_PASSWORD' })
  }

  // ensure wallet exists for backward compatibility
  if (user.wallet === undefined) {
    user.wallet = 0
    db.write()
  }

  const token = createSession(user.id)
  res.json({ user: safeUser(user), token, expiresAt: db.data.sessions.find((session) => session.token === token)?.expiresAt })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: safeUser(req.user) })
})

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(400).json({ message: 'Authorization header is required.' })
  }
  const token = authHeader.replace('Bearer ', '').trim()
  db.data.sessions = db.data.sessions.filter((session) => session.token !== token)
  db.write()
  res.json({ message: 'Logged out successfully.' })
})

app.post('/api/auth/reset-password', async (req, res) => {
  const { email, password, confirmPassword } = req.body || {}
  if (!email || !password || !confirmPassword) {
    return res.status(400).json({ message: 'Email, new password, and confirm password are required.' })
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match.' })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long.' })
  }

  const user = db.data.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase())
  if (!user) {
    return res.status(404).json({ message: 'No account found for this email.' })
  }

  user.password = await bcrypt.hash(password, 10)
  db.write()
  res.json({ message: 'Password updated successfully.' })
})

app.get('/api/bookings', (req, res) => {
  const userId = Number(req.query.userId)
  if (!userId) {
    return res.status(400).json({ message: 'userId query parameter is required.' })
  }

  const bookings = db.data.bookings
    .filter((booking) => booking.userId === userId)
    .map((booking) => {
      const slot = db.data.slots.find((item) => item.id === booking.slotId)
      return {
        ...booking,
        location: slot?.location || 'Unknown',
        size: slot?.size || 'Unknown',
      }
    })
    .sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt))

  res.json({ bookings })
})

app.post('/api/bookings', (req, res) => {
  const { userId, slotId, duration, payment } = req.body || {}
  if (!userId || !slotId || !duration || !payment) {
    return res.status(400).json({ message: 'userId, slotId, duration, and payment are required.' })
  }

  const user = db.data.users.find((item) => item.id === Number(userId))
  if (!user) {
    return res.status(404).json({ message: 'User not found.' })
  }

  const slot = db.data.slots.find((item) => item.id === slotId)
  if (!slot) {
    return res.status(404).json({ message: 'Parking slot not found.' })
  }
  if (slot.status !== 'Available') {
    return res.status(400).json({ message: 'Selected parking slot is not available.' })
  }

  // Ensure payment is a number and user has sufficient wallet balance
  const paymentAmount = typeof payment === 'number' ? payment : Number(payment)
  if (Number.isNaN(paymentAmount) || paymentAmount < 0) {
    return res.status(400).json({ message: 'Invalid payment amount.' })
  }
  user.wallet ||= 0
  if (user.wallet < paymentAmount) {
    return res.status(400).json({ message: 'Insufficient wallet balance.' })
  }
  user.wallet = Number((user.wallet - paymentAmount).toFixed(2))

  const now = new Date()
  const exitTime = new Date(now.getTime() + Number(duration) * 60 * 60 * 1000)
  const durationText = `${duration} hour${duration === 1 ? '' : 's'}`
  const bookedAt = now.toISOString()
  const status = 'Booked'
  const nextBookingId = db.data.bookings.length > 0 ? Math.max(...db.data.bookings.map((item) => item.id)) + 1 : 1

  const booking = {
    id: nextBookingId,
    userId: Number(userId),
    slotId,
    duration: Number(duration),
    payment,
    status,
    bookedAt,
  }
  db.data.bookings.push(booking)

  slot.status = 'Unavailable'

  const nextRecordId = db.data.records.length > 0 ? Math.max(...db.data.records.map((item) => item.id)) + 1 : 1
  db.data.records.push({
    id: nextRecordId,
    userId: Number(userId),
    slotId,
    entryTime: now.toISOString(),
    exitTime: exitTime.toISOString(),
    duration: durationText,
    payment,
    status,
  })

  db.write()
  res.status(201).json({ booking, user: safeUser(user) })
})

app.get('/api/records', (req, res) => {
  const userId = Number(req.query.userId)
  if (!userId) {
    return res.status(400).json({ message: 'userId query parameter is required.' })
  }

  const records = db.data.records
    .filter((record) => record.userId === userId)
    .sort((a, b) => b.id - a.id)

  res.json({ records })
})

app.put('/api/user/wallet', requireAuth, (req, res) => {
  const { amount } = req.body || {}
  const parsedAmount = typeof amount === 'number' ? amount : Number(amount)
  if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ message: 'A valid amount greater than zero is required.' })
  }

  req.user.wallet ||= 0
  req.user.wallet = Number((req.user.wallet + parsedAmount).toFixed(2))
  db.write()

  res.json({ user: safeUser(req.user) })
})

app.get('/api/admin/users', requireAdmin, (req, res) => {
  const users = db.data.users.map((user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    memberSince: user.memberSince,
  }))
  res.json({ users })
})

app.get('/api/admin/bookings', requireAdmin, (req, res) => {
  const bookings = db.data.bookings.map((booking) => {
    const user = db.data.users.find((item) => item.id === booking.userId)
    return {
      id: booking.id,
      userId: booking.userId,
      username: user?.username || 'Unknown',
      slotId: booking.slotId,
      duration: booking.duration,
      payment: booking.payment,
      status: booking.status,
      bookedAt: booking.bookedAt,
    }
  })
  res.json({ bookings })
})

// Admin: update booking status
app.put('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id)
  const { status } = req.body || {}
  const booking = db.data.bookings.find((b) => b.id === id)
  if (!booking) return res.status(404).json({ message: 'Booking not found.' })
  if (status) booking.status = status
  db.write()
  res.json({ booking })
})

// Admin: delete booking (frees slot)
app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id)
  const idx = db.data.bookings.findIndex((b) => b.id === id)
  if (idx === -1) return res.status(404).json({ message: 'Booking not found.' })
  const [removed] = db.data.bookings.splice(idx, 1)
  // free up slot if exists
  const slot = db.data.slots.find((s) => s.id === removed.slotId)
  if (slot) slot.status = 'Available'
  db.write()
  res.json({ message: 'Booking deleted.' })
})

// Admin: update slot
app.put('/api/admin/slots/:id', requireAdmin, (req, res) => {
  const id = req.params.id
  const { status, size, location, image } = req.body || {}
  const slot = db.data.slots.find((s) => s.id === id)
  if (!slot) return res.status(404).json({ message: 'Slot not found.' })
  if (status) slot.status = status
  if (size) slot.size = size
  if (location) slot.location = location
  if (image) slot.image = image
  db.write()
  res.json({ slot })
})

// Admin: create a new slot
app.post('/api/admin/slots', requireAdmin, (req, res) => {
  const { id, size, location, image, status } = req.body || {}
  if (!id || !size || !location) return res.status(400).json({ message: 'id, size and location are required.' })
  if (db.data.slots.find((s) => s.id === id)) return res.status(409).json({ message: 'Slot with this id already exists.' })
  const newSlot = {
    id: String(id),
    size,
    location,
    status: status || 'Available',
    image: image || '',
  }
  db.data.slots.push(newSlot)
  db.write()
  res.status(201).json({ slot: newSlot })
})

// Admin: update user (role)
app.put('/api/admin/users/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id)
  const { role } = req.body || {}
  const user = db.data.users.find((u) => u.id === id)
  if (!user) return res.status(404).json({ message: 'User not found.' })
  if (role) user.role = role
  db.write()
  res.json({ user })
})

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`)
})

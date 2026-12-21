const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.use('/api/admin', require('./routes/admin'))
app.use('/api', require('./routes/public'))

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }))

app.use((err, req, res, next) => {
  const status = err.status || 500
  if (status === 500) console.error(err)
  res.status(status).json({ success: false, message: status === 500 ? 'Server error' : 'Invalid request' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))

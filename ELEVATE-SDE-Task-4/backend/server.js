const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors()) // lets the Task 2 frontend call this API
app.use(express.json())
app.use('/api', require('./routes'))
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }))
app.use((err, req, res, next) => {
  const status = err.status || 500
  res.status(status).json({ success: false, message: status === 500 ? 'Server error' : 'Invalid request' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`CredVault API running on http://localhost:${PORT}`))

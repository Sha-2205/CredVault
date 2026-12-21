const jwt = require('jsonwebtoken')
const { randomBytes } = require('crypto')

// Without JWT_SECRET, a random secret is used and tokens expire on restart
const SECRET = process.env.JWT_SECRET || randomBytes(32).toString('hex')

const createToken = (username) => jwt.sign({ username }, SECRET, { expiresIn: '2h' })

function requireAdmin(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ')
  try {
    if (type !== 'Bearer') throw new Error('Missing token')
    req.admin = jwt.verify(token, SECRET)
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Unauthorized: admin login required' })
  }
}

module.exports = { createToken, requireAdmin }

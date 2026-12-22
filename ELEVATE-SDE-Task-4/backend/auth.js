const crypto = require('crypto')
const jwt = require('jsonwebtoken')

const SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex')

exports.createToken = (username) => jwt.sign({ username }, SECRET, { expiresIn: '1h' })

exports.requireAdmin = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ')
  try {
    if (type !== 'Bearer') throw new Error()
    req.admin = jwt.verify(token, SECRET)
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Unauthorized' })
  }
}

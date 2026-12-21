// Accepts "app-0001", "#APP-0001" and " APP-0001 "
const cleanId = (id) => id.trim().replace(/^#/, '').toUpperCase()

// Local date as YYYY-MM-DD
const today = () => new Date().toLocaleDateString('en-CA')

module.exports = { cleanId, today }

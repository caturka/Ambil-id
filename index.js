cat > index.js << 'EOF'
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')
const NOMOR_KU = '628816863236'
const KODE_CHANNEL = '0029VbEbaHy0lwgs8JqxS044'
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const { version } = await fetchLatestBaileysVersion()
  const sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }), printQRInTerminal: false })
  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      const code = await sock.requestPairingCode(NOMOR_KU)
      console.log('\nKODE PAIRING:', code)
    }, 3000)
  }
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', async (u) => {
    if (u.connection === 'open') {
      const res = await sock.newsletterMetadata('invite', KODE_CHANNEL)
      console.log('\nID CHANNEL MU:\n' + res.id + '\n')
      console.log(JSON.stringify(res, null, 2))
      process.exit(0)
    }
    if (u.connection === 'close' && u.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start()
  })
}
start()
EOF

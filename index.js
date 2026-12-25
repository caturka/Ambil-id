const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')

const NOMOR_KU = '628816863236'
const KODE_CHANNEL = '0029VbEbaHy0lwgs8JqxS044'

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session')
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false
  })

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      const code = await sock.requestPairingCode(NOMOR_KU)
      console.log('\nKODE PAIRING:', code)
      console.log('Lebokno neng WA > Perangkat Tertaut > Tautkan dengan nomor telepon\n')
    }, 3000)
  }

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update
    if (connection === 'open') {
      console.log('Konek, lagi njupuk ID channel...')
      const res = await sock.newsletterMetadata('invite', KODE_CHANNEL)
      console.log('\nID CHANNEL MU:')
      console.log(res.id)
      console.log(JSON.stringify(res, null, 2))
      process.exit(0)
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      if (code !== DisconnectReason.loggedOut) start()
    }
  })
}

start()

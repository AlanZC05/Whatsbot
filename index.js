const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');

const qrCode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', (qr) => {
    qrCode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('Client is ready!');
});

client.on('message', async message => {
    const chat = await message.getChat();

    // --- Caesar Cipher commands ---
    const parts = message.body.split(' ');
    const command = parts[0]?.toLowerCase();

    if (command === '!cypher' || command === '!decypher') {
        if (parts.length < 3) {
            await message.reply('Usage: !cypher WORD SHIFT  or  !decypher WORD SHIFT');
            return;
        }

        const word = parts[1].toUpperCase();
        const shift = parseInt(parts[2], 10);

        if (isNaN(shift)) {
            await message.reply('The shift must be a valid number.');
            return;
        }

        const direction = command === '!cypher' ? 1 : -1;

        const result = word
            .split('')
            .map(char => {
                if (char >= 'A' && char <= 'Z') {
                    return String.fromCharCode(
                        ((char.charCodeAt(0) - 65 + direction * shift) % 26 + 26) % 26 + 65
                    );
                }
                return char;
            })
            .join('');

        await message.reply(result);
        return;
    }

    if (message.body.toLowerCase() === 'ping') {
        await message.reply('pong');
    }
    const url =
        "https://pbs.twimg.com/media/FHZuo0mVkAI4z0U.jpg"
    try {
        const media = await MessageMedia.fromUrl(url);

        await client.sendMessage(message.from, media, {
            sendMediaAsSticker: true,
            stickerAuthor: 'My bot',
            stickerName: 'Sticker'
        });
    } catch (error) {
        console.error('Error sending sticker:', error);
    }
});

client.initialize();